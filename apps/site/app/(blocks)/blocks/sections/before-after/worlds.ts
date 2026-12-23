/** Two planets on one floor, drawn in a single fragment shader: bumpy, lit, and really rolling. */

const VS = `#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uView; uniform float uDpr, uSeam, uR, uCy, uXw, uXc, uAw, uAc, uFlare, uTime;
uniform vec3 uWarm, uCool, uSpark, uBase;

float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float hash2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
// Peel: dents, then finer and finer pores. Turning each octave hides the noise grid.
const mat3 TURN = mat3(0., .8, .6, -.8, .36, -.48, -.6, -.48, .64);
float peel(vec3 p){
  const float FREQ[5] = float[5](2.2, 7., 17., 34., 71.);
  const float AMP[5] = float[5](.40, .115, .056, .027, .010);
  float h = 0.;
  for (int i = 0; i < 5; i++) {
    h += noise(p*FREQ[i] + float(i)*1.7)*AMP[i];
    p = TURN*p;
  }
  return h;
}
vec3 spin(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z); }

// dir: -1 for the left planet, 1 for the right one
vec4 planet(vec2 f, float x, float roll, float seed, float dir, vec3 tint, vec3 other){
  vec2 p = (f - vec2(x, uCy))/uR; p.y = -p.y;
  float r2 = dot(p, p);
  float edge = 1.5/uR;
  float r = sqrt(r2);
  if (r > 1.+edge) return vec4(0.);
  vec3 n = vec3(p, sqrt(max(0., 1.-r2)));
  vec3 q = spin(n, roll) + seed;
  float e = .006;
  float h = peel(q);
  vec3 g = vec3(0.);
  for (int i = 0; i < 3; i++) {
    vec3 s = vec3(0.);
    s[i] = 1.;
    g += s*(peel(q + s*e) - h);
  }
  g = spin(g/e, -roll);
  vec3 m = normalize(n - (g - n*dot(g, n))*.27);
  vec3 v = vec3(0., 0., 1.);

  vec3 key = normalize(vec3(dir*.5, .82, .5));
  float kd = clamp(dot(m, key)*.86+.1, 0., 1.);
  float ks = pow(clamp(dot(m, normalize(key+v)), 0., 1.), 26.);
  float broad = pow(clamp(dot(m, normalize(key+v)), 0., 1.), 5.);
  // light spilling over from the other world, through the gap
  vec3 gap = normalize(vec3(-dir, .12, .12));
  float gd = pow(clamp(dot(m, gap), 0., 1.), 1.6);
  float gs = pow(clamp(dot(m, normalize(gap+v)), 0., 1.), 14.);
  float fres = pow(1.-clamp(dot(n, v), 0., 1.), 3.);

  float blotch = noise(q*1.7+11.);
  vec3 deep = tint*tint*.55;
  vec3 skin = mix(deep, tint, .45+.55*blotch);
  skin = mix(skin, tint*1.25+.05, smoothstep(.34, .5, h)*.35);
  vec3 c = skin*(.035 + 1.18*kd);
  c += mix(tint, vec3(1.), .62)*(ks*.5 + broad*.12);
  c += other*(gd*.34 + gs*.2 + fres*gd*.8);
  c += uSpark*(gd*.5 + gs*.5)*uFlare;
  c += tint*fres*clamp(dot(n, key)+.25, 0., 1.)*.38;
  // floor: dark contact, faint bounce above it
  float low = smoothstep(-.2, -1., n.y);
  c *= 1. - low*.72;
  c += tint*.05*low*(1.-smoothstep(-.7, -1., n.y));
  c *= .72 + .28*smoothstep(0., .5, n.z);
  return vec4(c, 1.-smoothstep(1.-edge, 1.+edge, r));
}

float shadow(vec2 f, float x, float ground){
  vec2 d = (f - vec2(x, ground - uR*.005))/vec2(uR*1.02, uR*.13);
  float tight = exp(-dot(d, d)*2.4);
  vec2 w = (f - vec2(x, ground + uR*.05))/vec2(uR*1.5, uR*.3);
  return clamp(tight*.92 + exp(-dot(w, w)*1.8)*.5, 0., 1.);
}

void main(){
  vec2 f = vec2(gl_FragCoord.x, uView.y*uDpr - gl_FragCoord.y)/uDpr;
  float W = max(uView.x, 760.);
  float s = (f.x - uSeam)/W;
  float ground = uCy + uR;
  vec3 tint = mix(uWarm, uCool, smoothstep(-.09, .09, s));
  float away = smoothstep(.0, .56, abs(s));

  // back wall: each world glows behind its own planet and dies towards the seam
  float vy = (f.y - uCy + uR*.45)/(uR*1.9);
  float wall = exp(-vy*vy)*(.05 + .8*away*away) + .035;
  vec3 c = mix(uBase, tint, wall*.92);
  c += tint*tint*wall*.25*away;

  // floor
  float fl = smoothstep(-uR*.2, uR*.12, f.y - ground + uR*.16);
  float depth = max(0., f.y - ground + uR*.2)/uR;
  float rough = noise(vec3(f.x*.16, f.y*.5, 1.))*.5 + noise(vec3(f.x*.6, f.y*1.3, 4.))*.5;
  float pool = exp(-depth*1.15)*(.16 + .5*away);
  vec3 floorC = mix(uBase, tint, pool*(.62+.42*rough));
  c = mix(c, floorC, fl);
  float sh = max(shadow(f, uXw, ground), shadow(f, uXc, ground))*fl;
  c *= 1. - sh*.9;

  // The planets never cross the seam, so each pixel only has to look at one of them.
  bool left = f.x < uSeam;
  vec4 a = left ? vec4(uXw, uAw, 0., -1.) : vec4(uXc, uAc, 5.3, 1.);
  vec4 body = planet(f, a.x, a.y, a.z, a.w, left ? uWarm : uCool, left ? uCool : uWarm);
  c = mix(c, body.rgb, body.a);

  // the seam: a thin crooked spark, hottest between the planets
  float y = (f.y - uCy)/uR;
  float t = floor(uTime*9.);
  float bend = (noise(vec3(y*2.2, t*.37, 2.))-.5)*14. + (noise(vec3(y*9., t*.61, 8.))-.5)*7.;
  float reach = exp(-y*y*1.5);
  float dx = abs(f.x - uSeam - bend*reach*(.55+uFlare));
  float flick = .8+.2*noise(vec3(uTime*7., 0., 0.));
  float hot = reach*(.32 + uFlare)*flick;
  c += uSpark*exp(-dx*1.1)*hot*1.1;
  c += uSpark*exp(-dx*.12)*hot*.28;
  vec2 gd = vec2((f.x - uSeam)/(uR*.7), y*.75);
  c += uSpark*exp(-dot(gd, gd)*3.)*(.05 + uFlare*.55);

  c += (hash2(gl_FragCoord.xy)-.5)*.022;
  o = vec4(max(c, 0.), 1.);
}`;

export interface Pose {
  seam: number;
  radius: number;
  cy: number;
  warmX: number;
  coolX: number;
  warmTurn: number;
  coolTurn: number;
  flare: number;
  time: number;
}

function rgb(css: string): [number, number, number] {
  const g = document.createElement("canvas").getContext("2d");
  if (!g) return [0, 0, 0];
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  const [r = 0, gg = 0, b = 0] = g.getImageData(0, 0, 1, 1).data;
  return [r / 255, gg / 255, b / 255];
}

export function createWorlds(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, FS],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh));
      return null;
    }
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const run = gl.useProgram.bind(gl);
  run(p);
  const at = (n: string) => gl.getUniformLocation(p, n);
  const names = ["uSeam", "uR", "uCy", "uXw", "uXc", "uAw", "uAc", "uFlare", "uTime"] as const;
  const loc = Object.fromEntries(names.map((n) => [n, at(n)]));

  const css = getComputedStyle(canvas);
  for (const [name, token] of [
    ["uWarm", "--sec-warm"],
    ["uCool", "--sec-cool"],
    ["uSpark", "--sec-spark"],
    ["uBase", "--sec-bg"],
  ] as const) {
    gl.uniform3f(at(name), ...rgb(css.getPropertyValue(token).trim()));
  }

  return {
    resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at("uView"), w, h);
      gl.uniform1f(at("uDpr"), dpr);
    },
    draw(s: Pose) {
      const values = [
        s.seam,
        s.radius,
        s.cy,
        s.warmX,
        s.coolX,
        s.warmTurn,
        s.coolTurn,
        s.flare,
        s.time,
      ];
      names.forEach((n, i) => {
        gl.uniform1f(loc[n] ?? null, values[i] ?? 0);
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
