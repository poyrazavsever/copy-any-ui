/*
 * The blurred room: four colours of the record that is on, drifting into each other. Painted at half size
 * in WebGL with a grain that hides the steps between dark tones. Without WebGL the CSS ground stays.
 */

const vert = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const frag = `precision highp float;
uniform vec2 size;uniform vec2 at;uniform float t;uniform vec3 a,b,c,d;
float blob(vec2 p,vec2 m,float r){vec2 q=p-m;return exp(-dot(q,q)/(r*r));}
float grain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=gl_FragCoord.xy/size;p.y=1.-p.y;
  float wide=size.x/size.y;
  vec2 q=vec2((p.x-at.x)*wide,p.y-at.y);
  q+=.07*vec2(sin(q.y*3.1+t*.31),cos(q.x*2.7-t*.27));
  vec3 k=a;
  k=mix(k,b,.95*blob(q,vec2(.16+.09*sin(t*.23),-.1+.07*cos(t*.19)),.8));
  k=mix(k,c,.85*blob(q,vec2(.42+.1*cos(t*.17),-.3+.1*sin(t*.29)),.42));
  k=mix(k,d,.6*blob(q,vec2(.52+.08*sin(t*.21),.38+.08*cos(t*.25)),.32));
  k=mix(k,a,.7*blob(q,vec2(-.02,.12),.34));
  // Darker along the top edge, where white words stand on the glow.
  k*=wide<1.?mix(.38,1.,smoothstep(.12,.42,p.y)):mix(.56,1.,smoothstep(-.02,.26,p.y));
  gl_FragColor=vec4(k+(grain(gl_FragCoord.xy)-.5)*.011,1.);
}`;

type Rgb = [number, number, number];
const parse = (hex: string): Rgb =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

export function paintRoom(canvas: HTMLCanvasElement, first: string[]) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const seat = [at("a"), at("b"), at("c"), at("d")];
  const [size, middle, time] = [at("size"), at("at"), at("t")];

  const now = first.map(parse);
  let goal = first.map(parse);
  let t = 4;
  return {
    size(w: number, h: number, x: number, y: number) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(size, w, h);
      gl.uniform2f(middle, x, y);
    },
    turn(colours: string[]) {
      goal = colours.map(parse);
    },
    /** Moves on by `dt` seconds and paints. True while the colours are still on their way. */
    draw(dt: number, drift: boolean) {
      if (drift) t += dt;
      let far = 0;
      now.forEach((k, i) => {
        // The glow changes first, the ground last: it spreads from the record into the room.
        const by = 1 - Math.exp(-dt * [1.5, 2.1, 3.2, 2.6][i]);
        for (let j = 0; j < 3; j++) {
          const gap = goal[i][j] - k[j];
          k[j] += gap * by;
          far = Math.max(far, Math.abs(gap));
        }
        gl.uniform3f(seat[i], k[0], k[1], k[2]);
      });
      gl.uniform1f(time, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return far > 0.003;
    },
  };
}
