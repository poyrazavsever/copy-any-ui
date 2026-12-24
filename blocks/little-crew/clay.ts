/**
 * The five characters as distance fields. One body unit is about a third of the tallest one.
 * Every character has its own small program, so a pixel only pays for the shape it can see.
 */

export type Pose = {
  lookX: number;
  lookY: number;
  lean: number;
  squash: number;
  hop: number;
  lid: number;
  hold: number;
  wave: number;
  breath: number;
};

export type Spot = { x: number; floor: number; unit: number };

/** What a character may cover around its feet, in units. */
export const reach = { side: 1.75, up: 3.05, down: 0.42 };

const vertex = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const shapes = [
  // Rusk: a loaf with a postman's cap
  `#define FACE vec4(.27,1.17,.09,.118)
   #define MOUTH .118
   #define ARM vec3(.98,.98,.05)
   #define FOOT .44
   #define TALL 2.1
   float body(vec3 p){return rbox(p-vec3(0,.86,0),vec3(1.04,.7,.74),.61);}
   vec2 extra(vec3 p,float b){vec3 q=p-vec3(.14,1.5,.0);q.xy*=turn(-.13);q.yz*=turn(.1);
    float c=smax(ell(q-vec3(0,.12,0),vec3(.52,.4,.5)),-q.y,.08);
    c=smin(c,ell(q-vec3(0,.33,.02),vec3(.58,.19,.55)),.09);
    vec3 w=q-vec3(0,.03,.38);w.yz*=turn(.42);
    float v=smax(ell(w,vec3(.44,.055,.36)),-(q.z-.2),.04);
    float r=smax(length(vec2(length(q.xz*vec2(.96,1.))-.485,q.y-.1))-.062,-1.,.01);
    vec2 a=vec2(smin(c,v,.03),3.);return r<a.x?vec2(r,4.):a;}`,
  // Dune: tall, with a scarf
  `#define FACE vec4(.19,2.12,.08,.11)
   #define MOUTH .118
   #define ARM vec3(.66,1.3,.05)
   #define FOOT .32
   #define TALL 2.85
   float body(vec3 p){return cone(p-vec3(0,.82,0),.76,.57,1.4);}
   vec2 extra(vec3 p,float b){float y=p.y-1.63+.05*p.x-.05*sin(p.x*3.);
    float s=length(vec2(max(b+.02,0.),y*.86))-.15;
    vec3 q=p-vec3(.34,1.3,.66);q.xy*=turn(.13);q.yz*=turn(.1);
    float t=rbox(q,vec3(.135,.4,.055),.05);
    float f=smin(s,t,.05);
    float m=abs(q.y+.28)<.045&&t<.03?4.:3.;return vec2(f,m);}`,
  // Kobb: a soft cube with a pencil
  `#define FACE vec4(.24,1.2,.088,.116)
   #define MOUTH .118
   #define ARM vec3(.8,1.0,.05)
   #define FOOT .4
   #define TALL 2.65
   float body(vec3 p){p.xy*=turn(.035);return rbox(p-vec3(0,1.,0),vec3(.86,.83,.72),.43);}
   vec2 extra(vec3 p,float b){vec3 q=p-vec3(.5,1.72,.1);q.xy*=turn(-.32);q.y=-q.y;
    float c=max(length(q.xz)-.075,abs(q.y)-.42)-.012;
    float t=max(length(q.xz)-.086*clamp((q.y+.68)/.25,0.,1.),abs(q.y+.55)-.13);
    float e=max(length(q.xz)-.08,abs(q.y-.47)-.06)-.015;
    vec2 a=vec2(c,3.);float m=min(t,e);return m<a.x?vec2(m*.8,q.y<-.585?5.:4.):a;}`,
  // Fern: a ball with a sprout
  `#define FACE vec4(.25,1.12,.09,.12)
   #define MOUTH .118
   #define ARM vec3(.84,.98,.05)
   #define FOOT .37
   #define TALL 2.6
   float body(vec3 p){return ell(p-vec3(0,.98,0),vec3(.93,.89,.84));}
   float leaf(vec3 q,float s){q.x*=s;q-=vec3(.31,.16,0.);q.xy*=turn(-.5);q.y+=.55*q.x*q.x-.03;
    float w=.17*(1.-.5*smoothstep(-.05,.36,q.x));q.z-=.25*q.y;return ell(q,vec3(.36,w,.05))*.62;}
   vec2 extra(vec3 p,float b){float s=cap(p,vec3(0,1.75,0),vec3(.03,2.12,0),.045);
    float l=min(leaf(p-vec3(.03,2.1,0),1.),leaf(p-vec3(.03,2.08,.02),-1.));
    float f=smin(s,l,.05);return vec2(f,3.);}`,
  // Pip: a soft cone with glasses
  `#define FACE vec4(.215,1.36,.07,.094)
   #define MOUTH .235
   #define ARM vec3(.74,.92,.05)
   #define FOOT .38
   #define TALL 2.55
   float body(vec3 p){return cone(p-vec3(0,.88,0),.86,.25,1.36);}
   vec2 extra(vec3 p,float b){if(p.z<0.)return vec2(9.,3.);
    vec2 l=vec2(p.x-look.x*.1,p.y-FACE.y-look.y*.07);vec2 q=vec2(abs(l.x)-FACE.x,l.y);
    float r=abs(length(q)-.185)-.004;
    float g=max(abs(l.x)-.05,abs(l.y-.05)-.004);
    float d=length(vec2(max(min(r,g),0.),b-.03))-.026;return vec2(d,3.);}`,
];

const helpers = `#version 300 es
precision highp float;out vec4 paper;
/* Always 0. Loops that start here stay loops, which keeps compiling quick. */
uniform int zero;
uniform vec2 origin;uniform float unit;uniform vec4 look;uniform vec4 move;uniform vec2 arms;
uniform vec3 c1,c2,c3,ink;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,.001);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone(vec3 p,float r1,float r2,float h){float b=(r1-r2)/h,a=sqrt(1.-b*b);vec2 q=vec2(length(p.xz),p.y);
 float k=dot(q,vec2(-b,a));if(k<0.)return length(q)-r1;if(k>a*h)return length(q-vec2(0.,h))-r2;return dot(q,vec2(a,b))-r1;}
`;

const scene = `
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float grain(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);}
/* Bends the space around the body: hop, squash, breath, lean, and a turn that grows upwards. */
vec3 pose(vec3 p){p.y-=move.z;float s=move.y;p.y/=s;p.xz*=sqrt(s);
 float up=max(p.y,0.);p.x-=move.x*(up*.05+up*up*.05);p.z+=look.y*.03*up*up;
 p.xz*=turn(look.x*.42*smoothstep(-.2,1.4,p.y));p.xz/=1.+move.w*smoothstep(.1,.8,p.y)*.018;return p;}
vec2 eyeAt(vec3 p){return vec2(abs(p.x-look.x*.1)-FACE.x,p.y-FACE.y-look.y*.07);}
vec2 map(vec3 w){
 vec3 p=pose(w);
 float b=body(p);
 float d=b;
 vec3 g=w;g.y-=move.z;g.x=abs(g.x);
 d=smin(d,ell(g-vec3(FOOT,.13,.16),vec3(.27,.15,.36)),.05);
 float side=sign(p.x);vec3 q=vec3(abs(p.x),p.yz);
 vec3 hand=ARM+vec3(.13,-.42,.14);
 hand=mix(hand,vec3(.6,.47,.88),arms.x);
 hand=mix(hand,ARM+vec3(.42,.42,.25),side>0.?arms.y:arms.y*.35);
 vec3 elbow=mix(ARM,hand,.5)+vec3(.07+.16*arms.x,0.,.05);
 float arm=smin(cap(q,ARM,elbow,.16),cap(q,elbow,hand,.175),.12);
 d=smin(d,arm,.045);
 vec2 r=vec2(d,1.);
 if(p.z>0.){vec2 e=eyeAt(p);e.y/=max(look.z,.12);
  float k=(length(e/FACE.zw)-1.)*FACE.z;k=max(k,(abs(e.y)-FACE.w)*look.z);
  float eye=smax(k*.8,abs(b)-.034,.035);if(eye<r.x)r=vec2(eye,2.);}
 vec2 x=extra(p,b);if(x.x<r.x)r=x;
 return r;}
vec3 bend(vec3 p){vec3 n=vec3(0.);
 for(int i=zero;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*map(p+.0024*e).x;}
 return normalize(n);}
vec3 paint(vec3 p,float id,vec3 rd){
 vec3 n=bend(p);vec3 q=pose(p);
 vec3 base=id<1.5?c1:id<2.5?ink:id<3.5?c2:id<4.5?c3:ink;
 float eye=id>1.5&&id<2.5?1.:0.;
 if(eye<.5){vec3 s=q*46.;float g=grain(s);
  n=normalize(n+(vec3(g,fract(g*7.3),fract(g*3.1+.4))-.5)*.05);
  base*=.985+.05*(grain(q*7.)-.5)+.05*(g-.5);}
 if(id<1.5&&q.z>0.){vec2 m=vec2(q.x-look.x*.1,q.y-FACE.y-look.y*.07+MOUTH);
  float a=abs(length(m-vec2(0.,.045))-.062)-.0105;a=max(a,m.y+.0-.022);
  base=mix(base,base*.32,smoothstep(.009,-.004,a));
  vec2 h=vec2(abs(q.x-look.x*.1)-FACE.x-.13,m.y-.03);
  base=mix(base,mix(base,vec3(.93,.34,.26),.3),exp(-dot(h,h)*90.)*.6);}
 vec3 l=normalize(vec3(-.52,.86,.62));
 float sh=1.;float t=.07;
 for(int i=zero;i<9;i++){float d=map(p+l*t).x;sh=min(sh,.5+.5*d/(.17*t));if(sh<0.)break;t+=clamp(d,.06,.24);}
 sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);
 float ao=0.;for(int i=zero+1;i<4;i++){float h=.085*float(i);ao+=(h-map(p+n*h).x)/float(i);}
 ao=clamp(1.-ao*2.1,0.,1.);
 float wrap=clamp((dot(n,l)+.42)/1.42,0.,1.);
 float key=wrap*wrap*mix(.42,1.,sh);
 float sky=.5+.5*n.y;
 float floorLight=clamp(.55-.55*n.y,0.,1.)*exp(-max(p.y,0.)*.85);
 vec3 lit=vec3(1.05,1.02,.97)*key*.92+vec3(.86,.92,1.)*(.24+.2*sky)*mix(.45,1.,ao)+vec3(1.,.98,.95)*floorLight*.3*ao;
 vec3 c=base*lit;
 /* light that travels through the clay: shade keeps its colour */
 c+=base*base*(1.-key)*.2*mix(.6,1.,ao);
 float rim=pow(1.-max(dot(n,-rd),0.),3.);
 c+=mix(base,vec3(1.),.45)*rim*.2*sky;
 if(eye>.5){c=ink*(.6+.8*sky);
  vec2 e=vec2(q.x-look.x*.1,q.y-FACE.y-look.y*.07);e.x-=e.x>0.?FACE.x:-FACE.x;
  float open=smoothstep(.4,.9,look.z);
  c+=open*smoothstep(.026,.014,length(e-FACE.zw*vec2(-.3,.38)));
  c+=open*.35*smoothstep(.016,.006,length(e-FACE.zw*vec2(.32,-.4)));}
 return c;}
void main(){
 vec2 uv=(gl_FragCoord.xy-origin)/unit;
 float a=.105;vec3 mid=vec3(0.,1.2,0.);
 mat2 tilt=turn(-a);
 vec3 o=vec3(0.,0.,12.),e=vec3(uv.x,uv.y-1.2,0.);
 o.yz=vec2(o.y*cos(a)+o.z*sin(a),o.z*cos(a)-o.y*sin(a));
 e.yz=vec2(e.y*cos(a)+e.z*sin(a),e.z*cos(a)-e.y*sin(a));
 vec3 ro=mid+o,rd=normalize(mid+e-ro);
 vec4 col=vec4(0.);
 /* floor: a soft shadow, a little of the body's colour in it */
 float tf=-ro.y/rd.y;vec3 f=ro+rd*tf;
 if(f.z>-2.6&&f.z<3.){float d=max(map(f+vec3(-.1,.03,.06)).x,0.);
  float s=.42*exp(-d*7.)+.12*exp(-d*2.8);
  s*=smoothstep(1.5,.85,abs(uv.x));s*=smoothstep(-.42,-.1,uv.y)/(1.+move.z*3.5);
  vec3 tint=mix(vec3(.2,.19,.22),c1*.55,.4);col=vec4(tint*s,s);}
 /* body */
 vec3 half3=vec3(1.75,(TALL*max(move.y,1.)+.06)*.5,1.3);vec3 c0=vec3(0.,half3.y+move.z,0.);
 vec3 inv=1./rd,n0=inv*(ro-c0),k=abs(inv)*half3;vec3 t1=-n0-k,t2=-n0+k;
 float tn=max(max(t1.x,t1.y),t1.z),tx=min(min(t2.x,t2.y),t2.z);
 if(tn<tx){float t=tn,near=9.,at=tn;vec2 h=vec2(1.);bool hit=false;
  for(int i=zero;i<60;i++){h=map(ro+rd*t);if(h.x<near){near=h.x;at=t;}
   if(h.x<.0016){hit=true;break;}t+=h.x*.86;if(t>tx)break;}
  float cover=hit?1.:clamp(1.-near*unit*.9,0.,1.);
  if(cover>.01){vec3 p=ro+rd*(hit?t:at);vec3 c=paint(p,map(p).y,rd);
   c=c/(1.+max(c-.8,0.)*.55);c=pow(clamp(c,0.,1.),vec3(.4545));
   col=vec4(c*cover,cover)+col*(1.-cover);}}
 paper=col;}`;

type Look = [number, number, number];
export type Colors = { body: Look; prop: Look; trim: Look }[];

/** CSS colour to linear light. */
export function linear(value: string): Look {
  const c = value.trim().replace("#", "");
  const part = (i: number) => (Number.parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2;
  return [part(0), part(2), part(4)];
}

type Draw = (spots: Spot[], poses: Pose[], ratio: number) => void;

/**
 * Compiles the five programs without holding up the page, then calls back with a function that
 * draws the whole row. Without WebGL 2 it never calls back and the pictures stay.
 */
export function createClay(
  canvas: HTMLCanvasElement,
  colors: Colors,
  ink: Look,
  done: (draw: Draw) => void,
) {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  if (!gl) return () => {};
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const programs = shapes.map((shape) => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, helpers + shape + scene],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) continue;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    return program;
  });

  const finish = () => {
    if (programs.some((program) => !gl.getProgramParameter(program, gl.LINK_STATUS))) return;
    const ready = programs.map((program, i) => {
      // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
      gl.useProgram(program);
      const at = (name: string) => gl.getUniformLocation(program, name);
      gl.uniform1i(at("zero"), 0);
      gl.uniform3fv(at("c1"), colors[i].body);
      gl.uniform3fv(at("c2"), colors[i].prop);
      gl.uniform3fv(at("c3"), colors[i].trim);
      gl.uniform3fv(at("ink"), ink);
      return {
        program,
        origin: at("origin"),
        unit: at("unit"),
        look: at("look"),
        move: at("move"),
        arms: at("arms"),
      };
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    done((spots, poses, ratio) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.scissor(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      ready.forEach((u, i) => {
        const spot = spots[i];
        const pose = poses[i];
        if (!spot || !pose) return;
        const unit = spot.unit * ratio;
        const x = spot.x * ratio;
        const y = canvas.height - spot.floor * ratio;
        gl.scissor(
          Math.floor(x - reach.side * unit),
          Math.floor(y - reach.down * unit),
          Math.ceil(reach.side * 2 * unit),
          Math.ceil((reach.up + reach.down + Math.max(0, pose.hop) + 0.2) * unit),
        );
        // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
        gl.useProgram(u.program);
        gl.uniform2f(u.origin, x, y);
        gl.uniform1f(u.unit, unit);
        gl.uniform4f(u.look, pose.lookX, pose.lookY, pose.lid, 0);
        gl.uniform4f(u.move, pose.lean, pose.squash, pose.hop, pose.breath);
        gl.uniform2f(u.arms, pose.hold, pose.wave);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    });
  };

  let timer: ReturnType<typeof setTimeout>;
  const poll = () => {
    const waiting =
      parallel &&
      programs.some((program) => !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
    if (waiting) timer = setTimeout(poll, 60);
    else finish();
  };
  timer = setTimeout(poll, 60);
  return () => clearTimeout(timer);
}
