/*
 * The hillside behind the page. One photo with a cut-out sky; a shader puts the sky, the light of
 * the hour and two depths of drifting mist around it.
 */

const vert = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const frag = `
precision highp float;
uniform sampler2D pic;
uniform vec2 res, sun, box, shift;
uniform float time, mist, lift, low, scale;
uniform vec3 zenith, horizon, light, shade, glow;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0.,a=.5;
  for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}
  return v;
}
/* A far ridge, only there to give the haze something to stand behind. */
float ridge(float x,float k,float h){return h+.07*noise(vec2(x*k,k))+.022*noise(vec2(x*k*3.7,3.));}

void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/scale;
  vec2 uv=(px-shift)/box;
  float d=distance(px,sun)/box.y;

  float up=clamp(uv.y/.42,0.,1.);
  vec3 sky=mix(zenith,horizon,pow(up,1.35));
  sky+=glow*vec3(1.,.8,.75)*(.5*exp(-d*7.)+.26*exp(-d*2.1));
  float wisp=smoothstep(.52,.9,fbm(vec2(uv.x*2.4-time*.004,uv.y*9.)));
  sky=mix(sky,vec3(1.),wisp*.32*(1.-up*.6));

  float r1=smoothstep(0.,.012,uv.y-ridge(uv.x+.3,3.1,.245+.03*(1.-uv.x)));
  sky=mix(sky,mix(horizon,shade,.13)+glow*.12*exp(-d*3.),r1*.5*(1.-smoothstep(.27,.40,uv.y)*.75));
  float r2=smoothstep(0.,.006,uv.y-ridge(uv.x+1.7,4.3,.292));
  sky=mix(sky,mix(horizon,shade,.27),r2*.5*(1.-smoothstep(.31,.44,uv.y)*.8));

  vec4 t=texture2D(pic,vec2(uv.x,clamp(uv.y,.002,.998)));
  if(uv.y<.004)t.a=0.;
  vec3 c=t.rgb;
  float g=dot(c,vec3(.3,.59,.11));
  /* The photo is a sharp yellow green: pull it to the green of wet tea. */
  c=vec3(c.r*.50+.01,c.g*.76,c.b*.7+c.g*.27);
  c=mix(vec3(g*.8),c,.84);
  c=pow(c,vec3(1.12))*1.06;
  float lit=smoothstep(.16,.62,g);
  float side=exp(-d*1.5);
  vec3 hill=c*mix(shade*1.5+.12,light,lit*(.55+.45*low)+.45*(1.-low));
  hill+=glow*c*side*(1.3*low+.2)*smoothstep(.1,.5,g);
  float far=1.-smoothstep(.2,.58,uv.y);
  hill=mix(hill,mix(horizon,shade,.42),far*(.46+.2*mist));
  vec3 col=mix(sky,hill,t.a);

  /* Mist lies in the folds, then thins from below and rises. */
  float roll=fbm(vec2(uv.x*2.3-time*.012,uv.y*5.2+lift*2.+time*.004)+.7*fbm(vec2(uv.x*3.-time*.02,uv.y*4.)));
  float roll2=fbm(vec2(uv.x*3.8+time*.018,uv.y*8.+lift*3.)+3.);
  float y=uv.y+lift*.24;
  float mid=smoothstep(.20,.37,y)*(1.-smoothstep(.43,.62,y));
  float near=smoothstep(.44,.56,y)*(1.-smoothstep(.6,.95,y));
  float m=mid*smoothstep(.40-.16*mist,.62-.06*mist,roll)*1.4+near*smoothstep(.40,.62,roll2)*1.05;
  m*=mist;
  /* A cloud stays caught on the high ridge most of the day. */
  float cap=smoothstep(.02,.15,uv.y)*(1.-smoothstep(.2,.36,uv.y))*(1.-smoothstep(.24,.5,uv.x));
  m=clamp(m+cap*smoothstep(.30,.62,roll)*(.45+.45*mist),0.,.94);
  vec3 fog=mix(mix(horizon,vec3(1.),.66),horizon+glow*.4,side*.6);
  col=mix(col,fog,m);

  col+=(hash(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(col,1.);
}`;

type Hue = [number, number, number];
type Key = { h: number; zenith: Hue; horizon: Hue; light: Hue; shade: Hue; glow: Hue };
const c = (hex: number): Hue => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const key = (h: number, z: number, o: number, l: Hue, s: number, g: number): Key => ({
  h,
  zenith: c(z),
  horizon: c(o),
  light: l,
  shade: c(s),
  glow: c(g),
});

/** Skies stay light all day, so the dark words on them can always be read. */
const keys: Key[] = [
  key(5.5, 0xcfcadb, 0xefc6b8, [0.72, 0.72, 0.8], 0x24405a, 0x6a3a26),
  key(7, 0xf5dcb8, 0xf8cbae, [1.2, 1.06, 0.84], 0x17434c, 0x6e4224),
  key(9, 0xd3e4e0, 0xf6ead2, [1.24, 1.14, 0.9], 0x1c4a48, 0x5c4a28),
  key(12.5, 0xaed3e6, 0xe4f0ee, [1.26, 1.24, 1.08], 0x1c4d48, 0x34332a),
  key(15.5, 0xc3dbe0, 0xf4ecd4, [1.26, 1.16, 0.92], 0x1f4a42, 0x574526),
  key(17.3, 0xe9d9b8, 0xf8cf9a, [1.24, 1, 0.68], 0x2a4440, 0x8a5420),
  key(18.5, 0xc8bcd2, 0xf0ae90, [0.9, 0.72, 0.66], 0x2b3a56, 0x8c3f22),
];

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export type Scene = {
  hour: number;
  time: number;
  sun: [number, number];
  view: [number, number, number];
  /** How far down the page the picture may start, so the words above it stay on the sky. */
  top: number;
};

export function hillside(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);

  const at = Object.fromEntries(
    "res sun box shift time mist lift low scale zenith horizon light shade glow"
      .split(" ")
      .map((n) => [n, gl.getUniformLocation(program, n)]),
  );
  let w = 1;
  let h = 1;
  let scale = 1;

  return {
    size(width: number, height: number) {
      w = width;
      h = height;
      // The mist is soft and the photo is 1600 wide: more pixels would only cost time.
      scale = Math.min(devicePixelRatio || 1, 1.5, 2000 / Math.max(w, h));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw({ hour, time, sun, view, top }: Scene) {
      const i = Math.max(
        0,
        Math.min(
          keys.length - 2,
          keys.findLastIndex((k) => k.h <= hour),
        ),
      );
      const [a, b] = [keys[i], keys[i + 1]];
      const t = smooth(a.h, b.h, hour);
      for (const n of ["zenith", "horizon", "light", "shade", "glow"] as const)
        gl.uniform3f(at[n], ...(a[n].map((v, k) => v + (b[n][k] - v) * t) as Hue));

      const [vx, vy, zoom] = view;
      const wide = Math.max(w, h * 1.5) * zoom;
      const tall = wide / 1.5;
      gl.uniform2f(at.res, canvas.width, canvas.height);
      gl.uniform2f(at.box, wide, tall);
      gl.uniform2f(
        at.shift,
        (w - wide) * vx,
        Math.max(0, top - tall * 0.16) + Math.min(0, h - tall) * vy * 0.35,
      );
      gl.uniform2f(at.sun, ...sun);
      gl.uniform1f(at.scale, scale);
      gl.uniform1f(at.time, time);
      gl.uniform1f(at.mist, 1 - smooth(6.4, 10, hour) * 0.98 + smooth(16.8, 18.6, hour) * 0.4);
      gl.uniform1f(at.lift, smooth(5.8, 10, hour) * (1 - smooth(16, 17, hour)));
      gl.uniform1f(at.low, 1 - smooth(7, 11, hour) + smooth(14, 17.5, hour));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
