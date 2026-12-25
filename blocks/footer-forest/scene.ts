import { GROUND, LAMP, sheets, TALL, WIDE } from "./draw";

/* Day, dusk, night. Sky at the top, sky at the horizon, fog, then the layers from far to near. */
const PALETTE = [
  "f8eedd f3d6b0 efcfae c9957f b0705c a5533a 84402d 2b1518 5b2a22 28141a",
  "453a6e f4916b dd7c6c 855f8c 6b4577 5f345f 47264c 1b0f22 301838 1a0e20",
  "0e102b 33306a 3d3873 27265a 1f1d49 1a173d 141130 080614 0e0b22 0a0718",
];
/** How strong the lamp and the stars are at each time of day. */
const LAMPS = [0.12, 0.8, 1];

const colours = PALETTE.map((row) =>
  row
    .split(" ")
    .map((hex) => [0, 2, 4].map((i) => (Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)),
);

const VERTEX = `#version 300 es
in vec2 aAt;
void main() { gl_Position = vec4(aAt, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uSheet[8];
uniform vec3 uTint[10];
uniform vec3 uTime;      /* shares of day, dusk and night */
uniform vec2 uSize;      /* pixels */
uniform vec2 uCam;       /* scene x in the middle of the screen, pixels per unit */
uniform float uBase;     /* where the ground begins, in pixels from the top */
uniform float uClock;
uniform vec2 uLean;
uniform vec2 uLamp, uSpot;
uniform float uGlow, uDpr;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float mist(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }

vec2 scene;
float sheet(int i, float depth) {
  vec2 q = vec2(scene.x + uLean.x * depth, scene.y + uLean.y * depth * .35);
  vec2 uv = vec2(q.x / ${WIDE}., 1. - q.y / ${TALL}.);
  if (uv.y < 0.) return 0.;
  if (uv.y > 1.) return i == 4 || i == 7 ? 0. : 1.;
  if ((i == 4 || i == 7) && (uv.x < 0. || uv.x > 1.)) return 0.;
  if (i == 0) return texture(uSheet[0], uv).r;
  if (i == 1) return texture(uSheet[1], uv).r;
  if (i == 2) return texture(uSheet[2], uv).r;
  if (i == 3) return texture(uSheet[3], uv).r;
  if (i == 4) return texture(uSheet[4], uv).r;
  if (i == 5) return texture(uSheet[5], uv).r;
  if (i == 6) return texture(uSheet[6], uv).r;
  return texture(uSheet[7], uv).r;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  scene = vec2(uCam.x + (px.x - uSize.x * .5) / uCam.y, ${GROUND}. + (uBase - px.y) / uCam.y);
  float up = clamp((scene.y - ${GROUND}. - 180.) / max(120., uBase / uCam.y - 180.), 0., 1.);

  vec3 c = mix(uTint[1], uTint[0], smoothstep(0., .6, up));
  /* Dusk: the last sun behind the big mountain. Night: stars and a low moon. */
  vec2 sun = scene - vec2(860., ${GROUND + 250}.);
  c += uTime.y * vec3(.3, .1, .02) * exp(-dot(sun, sun) / 42000.);
  vec2 cell = floor(px / (uDpr * 26.)), in_ = fract(px / (uDpr * 26.)) - .5;
  float h = hash(cell);
  vec2 star = in_ - (vec2(hash(cell + 3.), hash(cell + 9.)) - .5) * .7;
  float shine = step(.62, h) * smoothstep(.06 * h, .0, length(star)) * (.55 + .45 * sin(uClock * (.4 + h) + h * 40.));
  c += uTime.z * up * shine * vec3(.7, .8, .9);
  vec2 m = scene - vec2(1030., ${GROUND + 372}.);
  float moon = smoothstep(17., 16., length(m)) * smoothstep(15., 17., length(m - vec2(8., 5.)));
  c += uTime.z * (moon * vec3(.75, .8, .78) + vec3(.015, .035, .05) * exp(-dot(m, m) / 9000.));

  /* The lamp: a cone from the hut to the spot, and a pool of light where it lands. */
  vec2 way = uSpot - uLamp, off = px - uLamp;
  float far = max(1., length(way));
  vec2 dir = way / far;
  float along = dot(off, dir), side = dot(off, vec2(-dir.y, dir.x));
  float wide = uDpr * 3. + max(along, 0.) * (28. * uDpr / max(far, 160. * uDpr) + .035);
  float cone = exp(-side * side / (wide * wide) * 1.6) * smoothstep(-2., 6., along / uDpr);
  cone *= smoothstep(far + 90. * uDpr, far - 60. * uDpr, along) / (1. + along / uDpr * .0035);
  vec2 q = (px - uSpot) / uDpr / vec2(128., 40.);
  float pool = exp(-dot(q, q) * 1.5);
  float smoke = mist(px / uDpr * .006 + vec2(uClock * .06, uClock * .015));
  vec3 warm = vec3(1., .74, .36);

  float depth[7] = float[7](6., 14., 28., 46., 58., 76., 112.);
  for (int i = 0; i < 7; i++) {
    vec3 tint = uTint[3 + i];
    float a = sheet(i, depth[i]);
    if (i < 2) {
      /* Slopes catch a little of the sky. */
      float rock = noise(vec2(scene.x * .035 + scene.y * .03, scene.y * .012 - scene.x * .008) + float(i) * 9.);
      tint *= .96 + .08 * rock;
    }
    float height = (scene.y - ${GROUND}.) / 300.;
    vec3 body = tint;
    if (i >= 5) body += warm * uGlow * (pool * .16 + cone * .07);
    else if (i >= 2 && i != 4) body += warm * uGlow * cone * .1;
    c = mix(c, body, a);
    if (i == 4) {
      float glass = sheet(7, depth[4]);
      c = mix(c, mix(c, vec3(1., .66, .28) * 1.05, uGlow), glass);
    }
    /* Fog lies in the valleys, behind the next row of trees. */
    float lie = i == 0 ? .62 : i == 1 ? .46 : i == 2 ? .27 : i == 3 ? .1 : 0.;
    float low = 1. - smoothstep(.05 + lie * .35, .42 + lie * .85, height);
    float roll = smoothstep(.22, .8, mist(vec2(scene.x * .0042 + uClock * (.018 + .008 * float(i)), scene.y * .011 + float(i) * 5.)));
    if (i < 4) c = mix(c, uTint[2], low * lie * (.35 + 1.1 * roll));
    if (i == 4) c += warm * uGlow * cone * (.1 + .42 * smoke);
  }
  c += warm * uGlow * cone * (.02 + .07 * smoke);
  float near = length(px - uLamp) / uDpr;
  c += warm * uGlow * (exp(-near * near / 26.) * 1.6 + .32 * exp(-near / 26.));
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  color = vec4(c + (hash(px) - .5) / 200., 1.);
}`;

export type View = {
  /** Width and height in CSS pixels, start of the ground, and how sharp to draw. */
  size: (w: number, h: number, base: number, sharp: number) => void;
  draw: (o: {
    clock: number;
    time: number[];
    lean: [number, number];
    spot: [number, number];
  }) => void;
  lamp: () => [number, number];
};

export function forestView(canvas: HTMLCanvasElement): View | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "aAt");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "aAt"), 2, gl.FLOAT, false, 0, 0);

  const cache = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name) ?? null;
  };
  gl.uniform1iv(u("uSheet"), [0, 1, 2, 3, 4, 5, 6, 7]);

  const paper = document.createElement("canvas");
  const textures = sheets.map(() => gl.createTexture());
  let printed = 0;
  /** Draws every layer once at the needed size and hands it to the graphics card. */
  const print = (width: number) => {
    printed = width;
    paper.width = width;
    paper.height = Math.round((width * TALL) / WIDE);
    const c = paper.getContext("2d");
    if (!c) return;
    const k = width / WIDE;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    sheets.forEach((draw, i) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = "#000";
      c.fillRect(0, 0, paper.width, paper.height);
      c.setTransform(k, 0, 0, -k, 0, paper.height);
      c.fillStyle = "#fff";
      c.strokeStyle = "#fff";
      draw(c);
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, paper);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    });
    paper.width = 1;
  };

  const now = { w: 1, h: 1, base: 1, sharp: 1, cam: WIDE / 2, unit: 1, lean: [0, 0] };
  const lamp = (): [number, number] => [
    now.w / 2 + (LAMP.x - now.lean[0] * 58 - now.cam) * now.unit,
    now.base - (LAMP.y - now.lean[1] * 58 * 0.35 - GROUND) * now.unit,
  ];

  return {
    size(w, h, base, sharp) {
      const unit = Math.min(Math.max(w / 1600, 0.56), Math.max(0.5, base / 520));
      // On a narrow screen the view closes in on the tower.
      const cam = WIDE / 2 - 350 * Math.min(1, Math.max(0, (1000 - w) / 500));
      Object.assign(now, { w, h, base, sharp, unit, cam });
      canvas.width = Math.round(w * sharp);
      canvas.height = Math.round(h * sharp);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const need = Math.min(3000, Math.max(1200, Math.round((WIDE * unit * sharp) / 200) * 200));
      if (need > printed || need < printed * 0.6) print(need);
      gl.uniform2f(u("uSize"), canvas.width, canvas.height);
      gl.uniform2f(u("uCam"), cam, unit * sharp);
      gl.uniform1f(u("uBase"), base * sharp);
      gl.uniform1f(u("uDpr"), sharp);
    },
    lamp,
    draw({ clock, time, lean, spot }) {
      now.lean = lean;
      const [x, y] = lamp();
      const mix = (f: (k: number) => number) => time.reduce((n, t, k) => n + t * f(k), 0);
      for (let i = 0; i < 10; i++) {
        const [r, g, b] = [0, 1, 2].map((j) => mix((k) => colours[k][i][j]));
        gl.uniform3f(u(`uTint[${i}]`), r, g, b);
      }
      gl.uniform3f(u("uTime"), time[0], time[1], time[2]);
      gl.uniform1f(
        u("uGlow"),
        mix((k) => LAMPS[k]),
      );
      gl.uniform1f(u("uClock"), clock);
      gl.uniform2f(u("uLean"), lean[0], lean[1]);
      gl.uniform2f(u("uLamp"), x * now.sharp, y * now.sharp);
      gl.uniform2f(u("uSpot"), spot[0] * now.sharp, spot[1] * now.sharp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
