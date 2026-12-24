import { COACH, LETTERS, ROWS, type Sun } from "./journey";

/**
 * The carriage from above. Two drawings are made once: what everything looks like, and how high it
 * is. The shader then follows every pixel towards the sun: through glass it is light, behind a seat
 * back, a pillar or the wall it is shade.
 */

const S = 280;
const TALL = 1.6;
const full = COACH.width + COACH.wall * 2;

export type Palette = Record<"floor" | "aisle" | "seat" | "taken" | "trim" | "wall", string>;
type Ctx = CanvasRenderingContext2D;

function sheet() {
  const c = document.createElement("canvas");
  c.width = Math.round(COACH.length * S);
  c.height = Math.round(full * S);
  const ctx = c.getContext("2d") as Ctx;
  ctx.scale(S, S);
  ctx.translate(0, COACH.wall);
  return ctx;
}

const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

/** Back rest: narrow at the head, wide at the hips. */
const back = (c: Ctx, x: number, y: number, inset = 0) => {
  const [n, w] = [0.175 - inset, 0.24 - inset];
  c.beginPath();
  c.moveTo(x + 0.07 + inset, y - n);
  c.quadraticCurveTo(x + inset, y - n, x + inset, y - n + 0.07);
  c.lineTo(x + inset, y + n - 0.07);
  c.quadraticCurveTo(x + inset, y + n, x + 0.07 + inset, y + n);
  c.lineTo(x + 0.24, y + w);
  c.lineTo(x + 0.43, y + w);
  c.lineTo(x + 0.43, y - w);
  c.lineTo(x + 0.24, y - w);
  c.closePath();
};

/** Starts a row early: the coach goes on past the edge of the picture. */
const eachSeat = (run: (x: number, y: number, name: string) => void) => {
  for (let row = -1; row < ROWS; row++)
    LETTERS.forEach((l, i) => {
      run(COACH.first + row * COACH.pitch, COACH.lanes[i], `${row + 1}${l}`);
    });
};

const eachArm = (run: (x: number, y: number) => void) => {
  for (let row = -1; row < ROWS; row++)
    for (const y of [0.08, 0.62, 1.16, 1.54, 2.08, 2.62])
      run(COACH.first + row * COACH.pitch + 0.3, y);
};

const eachPillar = (run: (x: number, w: number) => void) => {
  for (let k = -1; k < 6; k++)
    run(COACH.shift + k * COACH.bay + COACH.glass, COACH.bay - COACH.glass);
};

function look(p: Palette, taken: string[]) {
  const c = sheet();
  const { width, length, wall } = COACH;
  c.fillStyle = p.floor;
  c.fillRect(0, 0, length, width);

  // Floor plates, and the runner in the aisle.
  c.lineWidth = 0.012;
  for (let x = 0.12; x < length; x += COACH.pitch) {
    c.strokeStyle = "rgb(40 36 28 / 0.3)";
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, width);
    c.stroke();
    c.strokeStyle = "rgb(255 255 255 / 0.12)";
    c.beginPath();
    c.moveTo(x + 0.012, 0);
    c.lineTo(x + 0.012, width);
    c.stroke();
  }
  c.fillStyle = p.aisle;
  c.fillRect(0, 1.18, length, 0.34);
  c.fillStyle = "rgb(40 36 28 / 0.28)";
  c.fillRect(0, 1.18, length, 0.01);
  c.fillRect(0, 1.51, length, 0.01);

  // Dark corners along the walls.
  for (const [a, b] of [
    [0, 0.2],
    [width, width - 0.2],
  ]) {
    const g = c.createLinearGradient(0, a, 0, b);
    g.addColorStop(0, "rgb(40 36 28 / 0.42)");
    g.addColorStop(1, "rgb(40 36 28 / 0)");
    c.fillStyle = g;
    c.fillRect(0, Math.min(a, b), length, 0.2);
  }

  // Walls with glass; the daylight outside is a pale strip.
  c.fillStyle = p.wall;
  c.fillRect(0, -wall, length, wall);
  c.fillRect(0, width, length, wall);
  for (const y of [-wall, width]) {
    const outside = y < 0 ? y : y + wall - 0.055;
    c.fillStyle = "#dfe6e4";
    c.fillRect(0, outside, length, 0.055);
    c.fillStyle = "#6f7672";
    c.fillRect(0, y < 0 ? y + 0.055 : y + wall - 0.067, length, 0.012);
    c.fillStyle = "#a9aea8";
    c.fillRect(0, y < 0 ? y + 0.082 : y + wall - 0.09, length, 0.008);
    c.fillStyle = "rgb(40 36 28 / 0.25)";
    c.fillRect(0, y < 0 ? -0.012 : y, length, 0.012);
    eachPillar((x, w) => {
      c.fillStyle = p.wall;
      box(c, x, y, w, wall, 0.02);
      c.fill();
      c.strokeStyle = "rgb(40 36 28 / 0.22)";
      c.lineWidth = 0.008;
      c.stroke();
    });
  }

  // Legs of the shadow every seat keeps, sun or not.
  c.save();
  c.shadowColor = "rgb(28 24 16 / 0.75)";
  c.shadowBlur = 0.13 * S;
  c.shadowOffsetX = 0.015 * S;
  c.shadowOffsetY = 0.02 * S;
  eachSeat((x, y) => {
    c.fillStyle = "#222";
    box(c, x + 0.02, y - 0.21, 0.8, 0.42, 0.08);
    c.fill();
  });
  c.restore();

  eachArm((x, y) => {
    c.fillStyle = p.trim;
    box(c, x - 0.03, y - 0.032, 0.42, 0.064, 0.02);
    c.fill();
    c.strokeStyle = "rgb(30 28 22 / 0.45)";
    c.lineWidth = 0.007;
    c.stroke();
    c.fillStyle = p.seat;
    box(c, x + 0.035, y - 0.021, 0.33, 0.042, 0.02);
    c.fill();
    c.fillStyle = "rgb(255 255 255 / 0.12)";
    box(c, x + 0.05, y - 0.014, 0.3, 0.012, 0.006);
    c.fill();
  });

  eachSeat((x, y, name) => {
    const dark = "rgb(4 18 14 / ";
    const pale = "rgb(222 255 236 / ";
    c.fillStyle = taken.includes(name) ? p.taken : p.seat;
    // Cushion.
    box(c, x + 0.36, y - 0.24, 0.48, 0.48, 0.07);
    c.fill();
    const g = c.createLinearGradient(x + 0.4, 0, x + 0.84, 0);
    g.addColorStop(0, `${dark}0.34)`);
    g.addColorStop(0.25, `${pale}0.05)`);
    g.addColorStop(0.75, `${pale}0.07)`);
    g.addColorStop(1, `${dark}0.38)`);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = `${dark}0.6)`;
    c.lineWidth = 0.012;
    c.stroke();
    for (const [o, tone] of [
      [0, `${dark}0.42)`],
      [0.009, `${pale}0.16)`],
    ] as const) {
      c.strokeStyle = tone;
      c.lineWidth = 0.008;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(x + 0.44, y + side * 0.178 + o);
        c.lineTo(x + 0.8, y + side * 0.178 + o);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x + 0.7 + o, y - 0.178);
      c.lineTo(x + 0.7 + o, y + 0.178);
      c.stroke();
    }

    // Back.
    c.fillStyle = taken.includes(name) ? p.taken : p.seat;
    back(c, x, y);
    c.fill();
    const h = c.createLinearGradient(x, 0, x + 0.43, 0);
    h.addColorStop(0, `${dark}0.3)`);
    h.addColorStop(0.12, `${pale}0.12)`);
    h.addColorStop(0.6, `${pale}0.03)`);
    h.addColorStop(1, `${dark}0.34)`);
    c.fillStyle = h;
    c.fill();
    c.strokeStyle = `${dark}0.62)`;
    c.lineWidth = 0.012;
    c.lineJoin = "round";
    c.stroke();
    back(c, x, y, 0.035);
    c.strokeStyle = `${dark}0.32)`;
    c.lineWidth = 0.008;
    c.stroke();
    for (let i = -3; i <= 3; i++) {
      const v = y + i * 0.047;
      c.strokeStyle = `${dark}0.45)`;
      c.lineWidth = 0.009;
      c.beginPath();
      c.moveTo(x + 0.21, v);
      c.lineTo(x + 0.415, v);
      c.stroke();
      c.strokeStyle = `${pale}0.17)`;
      c.lineWidth = 0.008;
      c.beginPath();
      c.moveTo(x + 0.21, v + 0.011);
      c.lineTo(x + 0.415, v + 0.011);
      c.stroke();
    }

    // Head rest.
    c.save();
    c.shadowColor = `${dark}0.7)`;
    c.shadowBlur = 0.03 * S;
    c.shadowOffsetX = 0.012 * S;
    c.fillStyle = taken.includes(name) ? p.taken : p.seat;
    box(c, x + 0.055, y - 0.135, 0.125, 0.27, 0.035);
    c.fill();
    c.restore();
    c.fillStyle = `${pale}0.14)`;
    box(c, x + 0.055, y - 0.135, 0.125, 0.27, 0.035);
    c.fill();
    c.strokeStyle = `${dark}0.3)`;
    c.lineWidth = 0.007;
    box(c, x + 0.085, y - 0.11, 0.085, 0.22, 0.02);
    c.stroke();
  });

  // The wall at the end of the coach, with the way out in the middle.
  const end = length - 0.13;
  c.save();
  c.shadowColor = "rgb(28 24 16 / 0.5)";
  c.shadowBlur = 0.08 * S;
  c.fillStyle = p.wall;
  c.fillRect(end, -wall, 0.2, 1.24 + wall);
  c.fillRect(end, 1.46, 0.2, 1.24 + wall);
  c.restore();
  return c.canvas;
}

function height() {
  const c = sheet();
  const grey = (m: number) => {
    const v = Math.round((m / TALL) * 255);
    return `rgb(${v} ${v} ${v})`;
  };
  c.fillStyle = "#000";
  c.fillRect(0, -1, COACH.length, 6);
  eachArm((x, y) => {
    c.fillStyle = grey(0.62);
    box(c, x - 0.03, y - 0.032, 0.42, 0.064, 0.02);
    c.fill();
  });
  eachSeat((x, y) => {
    c.fillStyle = grey(0.46);
    box(c, x + 0.36, y - 0.24, 0.48, 0.48, 0.07);
    c.fill();
    const g = c.createLinearGradient(x, 0, x + 0.43, 0);
    g.addColorStop(0, grey(1.1));
    g.addColorStop(0.4, grey(1.02));
    g.addColorStop(1, grey(0.5));
    c.fillStyle = g;
    back(c, x, y);
    c.fill();
    c.fillStyle = grey(1.18);
    box(c, x + 0.055, y - 0.135, 0.125, 0.27, 0.035);
    c.fill();
  });
  return c.canvas;
}

const n = (v: number) => v.toFixed(4);
const vertex = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const fragment = `precision highp float;
varying vec2 v;
uniform sampler2D look,tall;
uniform vec3 sun; // ahead, right, tan of the height
uniform float power,upright;
uniform vec3 warm;
const vec2 size=vec2(${n(COACH.length)},${n(full)});
float high(vec2 q){return texture2D(tall,vec2(q.x,q.y+${n(COACH.wall)})/size).r*${n(TALL)};}
float hash(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
void main(){
  // Metres from the back of the coach and from its left wall.
  vec2 u=upright>.5?vec2(v.y,v.x):vec2(v.x,1.-v.y);
  vec2 q=u*size-vec2(0.,${n(COACH.wall)});
  vec3 base=texture2D(look,u).rgb;
  float h=high(q);
  float inside=step(0.,q.y)*step(q.y,${n(COACH.width)});
  float side=sun.y>0.?1.:0.;
  float far=((side*${n(COACH.width)})-q.y)/(abs(sun.y)<.0001?.0001:sun.y);
  float light=0.;
  if(inside>.5&&power>.001){
    float z=h+far*sun.z;
    float along=q.x+far*sun.x;
    float soft=.012+far*.011;
    float bay=mod(along-${n(COACH.shift)},${n(COACH.bay)});
    light=smoothstep(${n(COACH.sill)}-soft,${n(COACH.sill)}+soft,z)
      *(1.-smoothstep(${n(COACH.top)}-soft,${n(COACH.top)}+soft,z))
      *smoothstep(-soft,soft,bay)*(1.-smoothstep(${n(COACH.glass)}-soft,${n(COACH.glass)}+soft,bay))
      *(1.-step(${n(COACH.length - 0.13)},along));
    // A thin rail across the glass gives the light its cross bar.
    light*=1.-.8*(1.-smoothstep(.016,.016+soft,abs(z-1.5)));
    float reach=min(far,max(0.,(1.2-h)/max(sun.z,.001)));
    float jump=reach/96.;
    float shade=1.;
    float t=jump*(.5+.5*hash(gl_FragCoord.xy));
    for(int i=0;i<96;i++){
      vec2 w=q+t*sun.xy;
      float above=high(w)-(h+t*sun.z);
      shade=min(shade,1.-smoothstep(.015,.05+t*.03,above));
      t+=jump;
    }
    light*=shade;
  }
  // The window wall itself catches the sun from outside.
  float edge=(1.-inside)*(side>.5?step(${n(COACH.width)},q.y):step(q.y,0.));
  light=max(light,edge*.08)*(1.-step(${n(COACH.length - 0.13)},q.x));
  float e=.02;
  vec2 slope=vec2(high(q+vec2(e,0.))-high(q-vec2(e,0.)),high(q+vec2(0.,e))-high(q-vec2(0.,e)))/(2.*e);
  slope=clamp(slope,-2.,2.)*.22;
  vec3 normal=normalize(vec3(-slope,1.));
  vec3 to=normalize(vec3(sun.xy,max(sun.z,.55)));
  float facing=.55+.6*max(0.,dot(normal,to));
  vec3 day=vec3(.86,.89,.93)*(.94+.06*power);
  vec3 colour=base*day+(base*1.2+vec3(.09,.06,.05))*warm*light*facing*power;
  gl_FragColor=vec4(colour,1.);
}`;

export function createScene(canvas: HTMLCanvasElement, palette: Palette) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type) as WebGLShader;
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
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    sun: uniform("sun"),
    power: uniform("power"),
    warm: uniform("warm"),
    upright: uniform("upright"),
  };
  const load = (unit: number, source: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  load(1, height());
  gl.uniform1i(uniform("look"), 0);
  gl.uniform1i(uniform("tall"), 1);

  return {
    paint(taken: string[]) {
      load(0, look(palette, taken));
    },
    draw(sun: Pick<Sun, "ahead" | "right" | "high">) {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const [w, h] = [canvas.clientWidth, canvas.clientHeight].map((v) => Math.round(v * dpr));
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const high = Math.max(0, sun.high);
      // Low sun is orange and weak, high sun nearly white.
      const up = Math.min(1, high / 0.7);
      const flat = Math.hypot(sun.ahead, sun.right) || 1;
      gl.uniform3f(at.sun, sun.ahead / flat, sun.right / flat, Math.tan(Math.max(0.01, high)));
      gl.uniform1f(at.power, Math.min(1, high / 0.12));
      gl.uniform3f(at.warm, 1.0, 0.62 + 0.17 * up, 0.26 + 0.26 * up);
      gl.uniform1f(at.upright, h > w ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    stop() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
