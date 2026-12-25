import { COLS, cellOf, lampOf, type Painted, SPAN, TALL } from "./paint";
import { GROUND, HOUSE, lanterns, place, seats, type Who } from "./plan";
import { drawn, linked } from "./ready";

/*
 * Lights the painted house. Every lamp is a pass of its own: from each point of the floor a ray
 * walks to the bulb and is stopped by whatever stands higher, so tables, shelves and walls throw
 * real shadows. The passes add up in one picture, which is only made again when a lamp changes.
 * The sun does the same for the whole garden, at the angle of the hour.
 */

export type View = {
  /** World to page, in CSS pixels: x' = a x + c y + e, y' = b x + d y + f. */
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
};
export type Chair = { here: number; who: Who | null };
export type Scene = {
  hour: number;
  view: View;
  /** 0 dark to 1 lit, one for each seat. */
  lamps: number[];
  /** One list for each seat, one entry for each chair. */
  chairs: Chair[][];
};

/** The part of the world the lamps can reach. */
const LIT = { x: -6, y: -1.5, w: 28, h: 16 };
const DENSE = 52;
const SUNRISE = 6.7;
const SUNSET = 18.75;

export function sunAt(hour: number) {
  const t = (hour - SUNRISE) / (SUNSET - SUNRISE);
  const rise = Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
  const a = Math.PI * Math.max(0.02, Math.min(0.98, t));
  const len = Math.hypot(Math.cos(a), 0.62 * Math.sin(a) + 0.1);
  return {
    x: Math.cos(a) / len,
    y: (0.62 * Math.sin(a) + 0.1) / len,
    slope: 0.1 + 1.15 * rise,
    /** How much of the day is in the air, from the first grey light to the last. */
    day:
      smooth(SUNRISE - 0.9, SUNRISE + 1.6, hour) * (1 - smooth(SUNSET - 1.4, SUNSET + 0.95, hour)),
    power: smooth(0, 0.42, rise),
    low: 1 - smooth(0.12, 0.7, rise),
  };
}
function smooth(from: number, to: number, v: number) {
  const t = Math.max(0, Math.min(1, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
export const duskAt = (hour: number) => 1 - smooth(0.25, 0.8, sunAt(hour).day);

const HEAD = `#version 300 es
precision highp float;
uniform vec4 uGround;
uniform sampler2D uHigh;
float high(vec2 p) { return texture(uHigh, (p - uGround.xy) / uGround.zw).r * ${TALL}.; }
float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;

/** One corner list for everything; the shaders decide what it covers. */
const LAMP_V = `#version 300 es
in vec2 aAt;
uniform vec4 uLamp;
uniform vec4 uLit;
out vec2 vAt;
void main() {
  vAt = uLamp.xy + aAt * 5.4;
  gl_Position = vec4((vAt - uLit.xy) / uLit.zw * 2. - 1., 0., 1.);
}`;
const LAMP_F = `${HEAD}
in vec2 vAt;
uniform vec4 uLamp;
uniform vec3 uTint;
out vec4 color;
void main() {
  vec2 way = uLamp.xy - vAt;
  float far = length(way);
  float h0 = high(vAt);
  float up = uLamp.z - h0;
  float open = 1.;
  float j = dither(gl_FragCoord.xy);
  for (int i = 0; i < 20; i++) {
    float t = (float(i) + j) / 20.;
    if (t > .93) break;
    float ray = h0 + up * t;
    open = min(open, 1. - smoothstep(.02, .06 + .22 * t, high(vAt + way * t) - ray));
  }
  float d2 = far * far + up * up;
  float facing = max(.0, up / sqrt(d2));
  /* The caps of the walls catch a little of what bounces around the room. */
  float cap = smoothstep(1.4, 2.3, h0);
  float glow = uLamp.w * mix(open * (facing * .8 + .2) * step(0., up + .02), .16, cap);
  glow *= 1. / (.8 + d2 * .56) * (1. - smoothstep(3.4, 5.4, far));
  color = vec4(uTint * glow, 1.);
}`;

const ROOM_V = `#version 300 es
in vec2 aAt;
uniform mat3 uBack;
out vec2 vAt;
void main() {
  vAt = (uBack * vec3(aAt, 1.)).xy;
  gl_Position = vec4(aAt, 0., 1.);
}`;
const SKY = `
uniform sampler2D uLight;
uniform vec4 uLit;
uniform vec4 uSun;
uniform vec4 uDay;
vec3 lamps(vec2 p) {
  vec2 q = (p - uLit.xy) / uLit.zw;
  vec2 rim = smoothstep(vec2(0.), vec2(.03), q) * smoothstep(vec2(0.), vec2(.03), 1. - q);
  return texture(uLight, q).rgb * rim.x * rim.y;
}
float shade(vec2 p, float h0, float j) {
  float reach = min(${TALL - 1}. / uSun.z, 10.);
  float open = 1.;
  for (int i = 0; i < 52; i++) {
    float d = (float(i) + j) / 52. * reach;
    float over = high(p + uSun.xy * d) - (h0 + .03 + d * uSun.z);
    open = min(open, 1. - smoothstep(0., .1 + d * .09, over));
    if (open <= 0.) break;
  }
  return open;
}
vec3 daylight(float open, float around) {
  vec3 sun = mix(vec3(1.5, 1.36, 1.12), vec3(1.5, .82, .42), uDay.z) * uDay.y;
  vec3 air = mix(vec3(.05, .105, .152), vec3(.3, .37, .4), uDay.x);
  return sun * open + air * around;
}
vec3 print(vec3 light, float grain) {
  vec3 c = 1. - exp(-light * 1.55);
  return pow(c, vec3(1. / 2.2)) + (grain - .5) / 160.;
}`;
const ROOM_F = `${HEAD}${SKY}
in vec2 vAt;
uniform sampler2D uTop;
out vec4 color;
void main() {
  vec2 uv = (vAt - uGround.xy) / uGround.zw;
  vec3 paint = texture(uTop, uv).rgb;
  paint *= paint;
  float h0 = high(vAt);
  float j = dither(gl_FragCoord.xy);
  /* Corners and the foot of every wall get less of the sky. */
  float wide = textureLod(uHigh, uv, 4.6).r * ${TALL}.;
  float near = textureLod(uHigh, uv, 3.).r * ${TALL}.;
  float around = 1. - .5 * clamp((wide - h0) * .55, 0., 1.) - .32 * clamp((near - h0) * .7, 0., 1.);
  /* A light edge where something stands up. */
  float e = .035;
  vec2 fall = vec2(high(vAt + vec2(e, 0.)) - high(vAt - vec2(e, 0.)), high(vAt + vec2(0., e)) - high(vAt - vec2(0., e)));
  float rim = clamp(-dot(fall, normalize(vec2(-.6, -.8))) * .35, -.35, .5);
  float open = uDay.y > .001 ? shade(vAt, h0, j) : 0.;
  /* The garden stays in the background, whatever the hour. */
  vec2 out2 = max(vec2(-.45) - vAt, vAt - vec2(20.45, 13.05));
  float yard = 1. - .55 * smoothstep(-.05, .05, max(out2.x, out2.y));
  vec3 light = daylight(open, around * (1. + rim * .8)) * mix(1., yard, uDay.x) + lamps(vAt);
  color = vec4(print(paint * light, j), 1.);
}`;

const CAST_V = `#version 300 es
in vec2 aAt;
uniform mat3 uTo;
uniform vec4 uAt;
uniform vec2 uCell;
out vec2 vCell;
out vec2 vMid;
out vec2 vIn;
void main() {
  float c = cos(uAt.z), s = sin(uAt.z);
  vec2 q = aAt * ${SPAN / 2} * uAt.w;
  vec2 p = uAt.xy + vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  vIn = aAt;
  vMid = uAt.xy;
  vCell = (uCell + aAt * .492 + .5) / ${COLS}.;
  gl_Position = vec4((uTo * vec3(p, 1.)).xy, 0., 1.);
}`;
const CAST_F = `${HEAD}${SKY}
in vec2 vCell;
in vec2 vMid;
in vec2 vIn;
uniform sampler2D uCast;
uniform vec4 uGlow;
uniform float uAlpha;
out vec4 color;
void main() {
  if (uGlow.w > 0.) {
    float r = length(vIn);
    float g = exp(-r * r * 14.) * .55 + smoothstep(.17, .13, r) * .9;
    color = vec4(uGlow.rgb * g * uGlow.w * (1. - smoothstep(.8, 1., r)), 0.);
    return;
  }
  vec4 t = texture(uCast, vCell);
  if (t.a < .004) discard;
  vec3 paint = t.rgb / t.a;
  float open = uDay.y > .001 ? shade(vMid, 1.15, .5) : 0.;
  vec3 light = daylight(open, 1.) + lamps(vMid) * .85;
  float a = t.a * uAlpha;
  color = vec4(print(paint * paint * light, .5) * a, a);
}`;

type Stamp = (
  name: string,
  x: number,
  y: number,
  face: number,
  size?: number,
  alpha?: number,
) => void;

/** Sets out everything that moves: chairs, people, laptops and the lamps themselves. */
export function stampAll({ chairs }: Pick<Scene, "chairs">, stamp: Stamp) {
  seats.forEach((seat, n) => {
    seat.spots.forEach((spot, i) => {
      const { here, who } = chairs[n][i];
      const out = place(spot, 0, seat.round ? here * 0.08 - 0.03 : here * 0.14 - 0.12);
      stamp("shade", out.x, out.y, spot.face, 1, 0.7 + 0.3 * here);
      stamp("chair", out.x, out.y, spot.face);
      if (!who || here < 0.01) return;
      if (!seat.round) {
        const lap = place(seat, 0.02, -0.02);
        stamp("laptop", lap.x, lap.y, seat.face, 0.7 + 0.3 * here, here);
      }
      const body = place(spot, 0, (1 - here) * 0.55 + 0.02);
      stamp(who, body.x, body.y, spot.face, 0.9 + 0.1 * here, Math.min(1, here * 1.6));
    });
    const bulb = lampOf(seat);
    stamp(seat.round ? "pendant" : "lamp", bulb.x, bulb.y, seat.face);
  });
}

export type House = {
  /** Resolves when the last picture is really there. */
  drawn?: () => Promise<boolean>;
  draw: (scene: Scene) => void;
  size: (w: number, h: number, sharp: number) => void;
};

export async function lightHouse(
  canvas: HTMLCanvasElement,
  painted: Painted,
): Promise<House | null> {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;
  const take = gl.useProgram.bind(gl);
  const build = (v: string, f: string) => {
    const program = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "aAt");
    gl.linkProgram(program);
    const known = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      u: (name: string) => {
        if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
        return known.get(name) ?? null;
      },
    };
  };
  const lampPass = build(LAMP_V, LAMP_F);
  const roomPass = build(ROOM_V, ROOM_F);
  const castPass = build(CAST_V, CAST_F);
  if (!lampPass || !roomPass || !castPass) return null;
  if (!(await linked(gl, [lampPass.program, roomPass.program, castPass.program]))) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const picture = (unit: number, source: HTMLCanvasElement, mips: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  picture(0, painted.top, true);
  picture(1, painted.high, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  picture(2, painted.cast, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

  // The sheet all lamps are added up on.
  const deep =
    gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const lit = [Math.round(LIT.w * DENSE), Math.round(LIT.h * DENSE)];
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  if (deep)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, lit[0], lit[1], 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lit[0], lit[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    gl.getParameter(gl.TEXTURE_BINDING_2D),
    0,
  );
  gl.activeTexture(gl.TEXTURE4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  for (const pass of [lampPass, roomPass, castPass]) {
    take(pass.program);
    gl.uniform4f(pass.u("uGround"), GROUND.x, GROUND.y, GROUND.w, GROUND.h);
    gl.uniform4f(pass.u("uLit"), LIT.x, LIT.y, LIT.w, LIT.h);
    gl.uniform1i(pass.u("uTop"), 0);
    gl.uniform1i(pass.u("uHigh"), 1);
    gl.uniform1i(pass.u("uCast"), 2);
    gl.uniform1i(pass.u("uLight"), 3);
  }

  const bulbs = [...seats.map((q) => ({ ...lampOf(q), power: q.round ? 1.25 : 1 })), ...lanterns];
  let before = "";
  let page = [1, 1];

  const addUp = (levels: number[]) => {
    const key = levels.map((v) => v.toFixed(3)).join();
    if (key === before) return;
    before = key;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, lit[0], lit[1]);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    take(lampPass.program);
    levels.forEach((level, i) => {
      if (level < 0.004) return;
      const b = bulbs[i];
      // A filament is redder while it warms up.
      gl.uniform3f(
        lampPass.u("uTint"),
        1.75,
        1.75 * (0.52 + 0.17 * level),
        1.75 * (0.18 + 0.2 * level),
      );
      gl.uniform4f(lampPass.u("uLamp"), b.x, b.y, b.z, level * b.power);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  return {
    drawn: () => drawn(gl),
    size(w, h, sharp) {
      canvas.width = Math.round(w * sharp);
      canvas.height = Math.round(h * sharp);
      page = [w, h];
    },
    draw({ hour, view, lamps, chairs }) {
      const dusk = duskAt(hour);
      const levels = [...lamps, ...lanterns.map(() => dusk)];
      addUp(levels);

      const sun = sunAt(hour);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const { a, b, c, d, e, f } = view;
      const [w, h] = page;
      // World to clip space and back.
      const to = [
        (2 * a) / w,
        (-2 * b) / h,
        0,
        (2 * c) / w,
        (-2 * d) / h,
        0,
        (2 * e) / w - 1,
        1 - (2 * f) / h,
        1,
      ];
      const det = to[0] * to[4] - to[3] * to[1];
      const back = [
        to[4] / det,
        -to[1] / det,
        0,
        -to[3] / det,
        to[0] / det,
        0,
        (to[3] * to[7] - to[4] * to[6]) / det,
        (to[1] * to[6] - to[0] * to[7]) / det,
        1,
      ];
      const sky = (pass: typeof roomPass) => {
        take(pass.program);
        gl.uniform4f(pass.u("uSun"), sun.x, sun.y, sun.slope, 0);
        gl.uniform4f(pass.u("uDay"), sun.day, sun.power, sun.low, 0);
      };
      sky(roomPass);
      gl.disable(gl.BLEND);
      gl.uniformMatrix3fv(roomPass.u("uBack"), false, back);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      sky(castPass);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix3fv(castPass.u("uTo"), false, to);
      const stamp = (name: string, x: number, y: number, face: number, size = 1, alpha = 1) => {
        const i = cellOf(name);
        gl.uniform4f(castPass.u("uAt"), x, y, (face * Math.PI) / 180, size);
        gl.uniform2f(castPass.u("uCell"), i % COLS, Math.floor(i / COLS));
        gl.uniform1f(castPass.u("uAlpha"), alpha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      gl.uniform4f(castPass.u("uGlow"), 0, 0, 0, 0);
      stampAll({ chairs }, stamp);
      bulbs.forEach((bulb, i) => {
        if (levels[i] < 0.01) return;
        if (i >= seats.length) stamp("shade", bulb.x, bulb.y, 0, 0.3);
        gl.uniform4f(castPass.u("uGlow"), 1, 0.8, 0.5, levels[i] * (1 - 0.55 * sun.day));
        stamp("lamp", bulb.x, bulb.y, 0, i < seats.length && seats[i].round ? 1.7 : 1.05);
        gl.uniform4f(castPass.u("uGlow"), 0, 0, 0, 0);
      });
    },
  };
}

/** Fits the house into a box on the page. Tall boxes get it turned by a quarter. */
export function fitHouse(box: {
  x: number;
  y: number;
  w: number;
  h: number;
}): View & { scale: number; turned: boolean } {
  const turned = box.h > box.w * 1.1;
  const [w, h] = turned ? [HOUSE.h, HOUSE.w] : [HOUSE.w, HOUSE.h];
  const scale = Math.min(box.w / (w + 0.8), box.h / (h + 0.8));
  const x = box.x + (box.w - w * scale) / 2;
  const y = box.y + (box.h - h * scale) / 2;
  return turned
    ? { a: 0, b: scale, c: -scale, d: 0, e: x + w * scale, f: y, scale, turned }
    : { a: scale, b: 0, c: 0, d: scale, e: x, f: y, scale, turned };
}
