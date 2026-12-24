/** One body on the line between day and night: a sun above it, a moon below it. */
const vertex = `attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`;

const fragment = `precision highp float;
varying vec2 v;
uniform float r,level,time,px,wide;
uniform vec3 glow,paper;

float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
float ground(vec3 p){
  return fbm(p*1.7+3.)*1.1+fbm(p*6.)*.2;
}

void main(){
  vec2 q=v*wide;
  float d=length(q),up=smoothstep(-px,px,q.y);
  float disc=1.-smoothstep(r-px,r+px,d);
  float z=sqrt(max(0.,r*r-d*d))/r;
  vec3 n=vec3(q/r,z);
  float grain=hash(vec3(gl_FragCoord.xy,floor(time*12.)))-.5;

  // Day: thin light, warm at the crown and the colour of the sky where it meets the line.
  float high=clamp(n.y,0.,1.);
  vec3 warm=mix(vec3(.80,.77,.93),vec3(.98,.80,.72),smoothstep(.0,.55,high));
  warm=mix(warm,vec3(1.,.93,.82),smoothstep(.4,1.,high+(1.-z)*.18));
  warm=mix(warm,vec3(1.),pow(1.-z,3.)*.55+level*.10);
  float off=d-r;
  float halo=exp(-max(off,0.)*3.4)*(.45+.4*level);
  float rings=0.;
  for(int i=0;i<3;i++){
    float o=r+(.13+float(i)*.15)*(.55+.75*level);
    rings+=(1.-smoothstep(0.,px*1.6,abs(d-o)))*(.75-float(i)*.2);
  }
  float fade=smoothstep(wide,wide*.72,d);
  float dayA=max(disc,(max(halo,rings*.8))*fade);
  vec3 day=mix(paper,warm,disc);

  // Night: stone, lit from below by the colour of the breath.
  float turn=time*.02;
  vec3 m=vec3(n.x*cos(turn)+n.z*sin(turn),n.y,n.z*cos(turn)-n.x*sin(turn));
  float h=ground(m),e=.02;
  vec3 bump=vec3(ground(m+vec3(e,0,0))-h,ground(m+vec3(0,e,0))-h,ground(m+vec3(0,0,e))-h)/e;
  vec3 b=normalize(n-bump*.16);
  float lamp=max(0.,dot(b,normalize(vec3(-.42,-.86,.12))));
  float edge=pow(1.-z,2.6);
  vec3 stone=vec3(.045,.045,.055)+mix(glow,vec3(1.),.12)*pow(lamp,1.4)*(.34+.66*level)*(.3+h*.85);
  stone+=mix(glow,vec3(1.),.5)*edge*(.25+.6*level)*smoothstep(.1,-.8,n.y);
  float aura=exp(-max(off,0.)*(4.6-1.6*level))*(.16+.42*level)*smoothstep(.25,-.7,q.y/max(d,.001));
  float nightA=max(disc,0.);
  vec3 night=min(stone,vec3(1.))*disc+glow*aura*(1.-disc)*fade+glow*rings*.22*fade*(1.-disc)*(.4+level);
  float nA=clamp(max(nightA,max(aura,rings*.2)*fade),0.,1.);

  vec4 a=vec4((day+grain*.022)*dayA,dayA);
  vec4 c=vec4(night+grain*.02*nA,nA);
  gl_FragColor=mix(c,a,up);
}`;

export type Orb = {
  size: () => void;
  draw: (r: number, level: number, time: number, glow: number[]) => void;
};

/** `wide` is the half width of the canvas, counted in resting radii. */
export function orb(canvas: HTMLCanvasElement, wide: number): Orb | null {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { r: at("r"), level: at("level"), time: at("time"), px: at("px"), glow: at("glow") };
  gl.uniform1f(at("wide"), wide);
  gl.uniform3f(at("paper"), 1, 1, 1);

  return {
    size() {
      const n = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 1.75));
      if (n === canvas.width) return;
      canvas.width = n;
      canvas.height = n;
      gl.viewport(0, 0, n, n);
      gl.uniform1f(u.px, (wide * 2) / n);
    },
    draw(r, level, time, glow) {
      gl.uniform1f(u.r, r);
      gl.uniform1f(u.level, level);
      gl.uniform1f(u.time, time);
      gl.uniform3f(u.glow, glow[0], glow[1], glow[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
