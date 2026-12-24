/** The shape and the pose of the animal, shared by skin, hair and face. */
const body = `#version 300 es
precision highp float;
uniform float yaw,sx,sy,lean,time;
uniform vec4 lim0[4]; // where a limb starts, and its length
uniform vec4 lim1[4]; // angle, bend, thickness, reach to the front
uniform vec4 view;    // half width, middle, half height, pixels in a unit

const vec4 EYES[2]=vec4[2](vec4(-.33,.50,.70,.245),vec4(.34,.52,.70,.215));

void whole(inout vec3 p,inout vec3 n){
  float c=cos(yaw),s=sin(yaw);
  p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
  p.x*=sx;p.z*=sx;
  float up=p.y+1.5;
  p.y=up*sy-1.5;
  p.x+=lean*up*up*.4;
}
// part 0: body, 1 and 2: feet, 3 to 6: arms and horns. a: a direction, or (how far along, cos, sin).
void pose(float part,vec3 a,out vec3 p,out vec3 n){
  if(part<.5){
    vec3 r=vec3(1.-.12*a.y,1.27,.88-.08*a.y);
    p=a*r;n=normalize(a/r);
    whole(p,n);
  }else if(part<2.5){
    float s=part<1.5?-1.:1.;
    vec3 r=vec3(.37,.25,.44);
    p=vec3(s*.44,-1.43,.22)+a*r;n=normalize(a/r);
    p.y=max(p.y,-1.6);
  }else{
    int i=int(part)-3;
    vec4 b=lim0[i],q=lim1[i];
    float t=a.x,k=abs(q.y)<.01?.01:q.y,g=q.x+k*t;
    vec2 c=vec2(cos(q.x)-cos(g),-(sin(g)-sin(q.x)))/k*b.w;
    float r=q.z,slope=0.;
    if(i<2){r*=mix(1.,1.16,smoothstep(.45,.85,t));float e=max(0.,(t-.8)/.2);r*=sqrt(max(0.,1.-e*e));slope=e*e*1.5;}
    else{r*=pow(max(0.,1.-t),.72)*(1.+.07*sin(t*30.));slope=.35;}
    vec3 T=vec3(sin(g),-cos(g),0.),S=vec3(cos(g),sin(g),0.);
    vec3 o=S*a.y+vec3(0,0,1)*a.z;
    p=b.xyz+vec3(c,q.w*t)+o*r;
    n=normalize(o+T*slope);
    whole(p,n);
  }
}
vec4 look(vec3 p){
  float s=1.+p.z*.05;
  return vec4(p.x*s/view.x,(p.y*s-view.y)/view.z,-p.z*.3,1.);
}
const vec3 LIGHT=normalize(vec3(-.42,.78,.62));
`;

export const skinV = `${body}
in vec4 spot;
out vec3 col;
void main(){
  vec3 p,n;pose(spot.x,spot.yzw,p,n);
  float l=.5+.5*dot(n,LIGHT);
  if(spot.x>4.5){
    float t=spot.y;
    col=mix(vec3(.93,.74,.55),vec3(1.,.95,.84),t)*(.55+.55*l)*(.9+.1*cos(t*30.));
  }else col=vec3(.42,.07,.20)*(.3+.6*l);
  gl_Position=look(p);
}`;

export const skinF = `#version 300 es
precision highp float;
in vec3 col;out vec4 o;
void main(){o=vec4(col,1.);}`;

export const hairV = `${body}
uniform sampler2D comb;
uniform float wide,wind;
uniform vec3 gust;
in vec4 spot;  // part and place
in vec4 kind;  // length, two dice, how pale
out vec3 col;

vec3 tuft(vec3 p){
  return vec3(sin(p.x*9.+p.y*4.3+sin(p.y*7.)*1.3),sin(p.y*8.1+p.x*5.7+1.7),sin(p.x*7.3-p.y*6.1+4.))*.5
    +vec3(sin(p.x*21.+p.y*13.),sin(p.y*19.-p.x*11.),0.)*.28;
}

void main(){
  vec3 p,n,q,m;
  pose(spot.x,spot.yzw,p,n);
  int row=gl_VertexID/2;
  float side=float(gl_VertexID&1)*2.-1.,steps=5.;
  float end=float(row)/steps;

  vec3 rest=spot.x<.5?spot.yzw*vec3(1.-.12*spot.z,1.27,.88):p;
  vec2 c=texture(comb,vec2((p.x+1.7)/3.4,(p.y+1.8)/3.5)).xy;
  vec3 lay=vec3(0.,-.62,.10)+tuft(rest)*.34+vec3(c,0.)*1.9+gust;
  lay.x+=sin(time*1.1+rest.x*2.+rest.y*1.4)*wind;
  lay+=(vec3(kind.y,kind.z,kind.y*kind.z)-.5)*.34;
  if(spot.x<.5)for(int i=0;i<2;i++){
    vec2 d=rest.xy-EYES[i].xy;float f=length(d);
    lay.xy+=d/max(f,.01)*1.5*(1.-smoothstep(EYES[i].w,EYES[i].w+.2,f));
  }
  // Hair lies on the skin, it does not grow into it.
  lay-=n*min(0.,dot(lay,n)-.12)*1.;

  vec3 at=p-n*.02,d=n;
  float leg=kind.x/steps;
  for(int i=0;i<row;i++){
    float k=(float(i)+.6)/steps;
    d=normalize(mix(n*.9,lay,k*.95)+n*.18);
    at+=d*leg;
  }
  vec3 across=normalize(cross(d,vec3(0,0,1))+vec3(1e-4,0,0));
  at+=across*side*wide*(1.-end*end*.92)*(.75+.5*kind.z);

  float T=dot(d,LIGHT);
  float shade=.34+.72*pow(.5+.5*dot(n,LIGHT),1.35);
  float gloss=pow(max(0.,1.-T*T),7.)*smoothstep(.25,.8,end)*max(0.,dot(n,LIGHT)+.25);
  float rim=pow(1.-clamp(n.z,0.,1.),2.2)*end*.3;
  vec3 low=mix(vec3(.50,.06,.23),vec3(.80,.50,.40),kind.w);
  vec3 mid=mix(vec3(.95,.28,.42),vec3(1.,.86,.72),kind.w);
  vec3 tip=mix(vec3(1.,.60,.58),vec3(1.,.98,.92),kind.w);
  vec3 h=mix(mix(low,mid,smoothstep(0.,.55,end)),tip,smoothstep(.45,1.,end)*(.55+.45*kind.y));
  h*=(.86+.28*kind.z)*(shade+kind.w*.16);
  h+=vec3(1.,.86,.80)*gloss*.16+vec3(.66,.82,1.)*rim*.55;
  h*=.70+.30*smoothstep(-1.75,-.7,at.y);
  col=h;
  if(n.z<-.45||kind.x<.001)gl_Position=vec4(2.,2.,2.,1.);
  else gl_Position=look(at);
}`;

/** Eyes, nose and mouth. */
export const faceV = `${body}
uniform vec4 ball;   // middle and size, or for the mouth: middle and half width
uniform vec3 stretch;
uniform float mouth;
in vec3 spot;
out vec3 v;out vec3 nn;
void main(){
  vec3 p,n;
  if(mouth>.5&&mouth<1.5){
    v=vec3(spot.xy,0.);
    vec2 xy=ball.xy+spot.xy*ball.w*vec2(1.,.95);
    float r=1.-.12*xy.y/1.27;
    float z=.88*sqrt(max(0.,1.-pow(xy.x/r,2.)-pow(xy.y/1.27,2.)));
    p=vec3(xy,z+ball.z);n=vec3(0,0,1);
  }else{v=spot;p=ball.xyz+spot*ball.w*stretch;n=normalize(spot/stretch);}
  whole(p,n);nn=n;
  gl_Position=look(p);
}`;

export const faceF = `#version 300 es
precision highp float;
uniform float mouth,lidTop,lidLow,open,smile,sad;
uniform vec3 gaze;
in vec3 v;in vec3 nn;
out vec4 o;
const vec3 LIGHT=normalize(vec3(-.42,.78,.62));
void main(){
  if(mouth>1.5){ // nose
    float l=.5+.5*dot(nn,LIGHT);
    vec3 c=mix(vec3(.20,.05,.17),vec3(.45,.13,.32),l*l);
    c+=vec3(1.)*pow(max(0.,dot(reflect(-LIGHT,nn),vec3(0,0,1))),14.)*.7;c+=vec3(.25,.12,.2)*pow(max(0.,nn.y),2.);
    o=vec4(c,1.);return;
  }
  if(mouth>.5){
    float x=v.x,y=v.y,arch=max(0.,1.-x*x);
    float line=smile*(x*x-.45)*.62;
    float top=line+.05*sqrt(arch)+open*.18*arch;
    float low=line-.05*sqrt(arch)-open*.95*pow(arch,.62);
    float e=fwidth(y)+fwidth(x)*.6;
    float in1=smoothstep(-e,e,top-y)*smoothstep(-e,e,y-low)*step(abs(x),1.);
    float lip=smoothstep(-e,e,top+.07-y)*smoothstep(-e,e,y-low+.08)*smoothstep(1.,1.-e*2.,abs(x));
    vec3 c=mix(vec3(.30,.03,.13),vec3(.16,.02,.09),smoothstep(-.6,.2,y));
    float tongue=smoothstep(e*2.,-e*2.,length((v.xy-vec2(.08,low+.02))/vec2(.55,.34))-1.);
    c=mix(c,vec3(.96,.42,.47)*(.75+.5*smoothstep(low,low+.4,y)),tongue*smoothstep(.12,.3,open));
    // One small tooth on each side, not quite the same.
    float t1=smoothstep(e,-e,max(abs(x+.36)-.115,top-.24-y+abs(x+.36)*.4));
    float t2=smoothstep(e,-e,max(abs(x-.30)-.09,top-.17-y+abs(x-.30)*.4));
    c=mix(c,vec3(1.,.97,.90)*(.86+.14*smoothstep(top-.3,top,y)),max(t1,t2)*smoothstep(.04,.2,open));
    o=vec4(mix(vec3(.55,.09,.25),c,in1),1.)*lip;
    return;
  }
  // eye
  vec3 n=normalize(nn);
  float a=acos(clamp(dot(n,normalize(gaze)),-1.,1.)),e=fwidth(a)*1.2;
  vec3 c=vec3(1.,.985,.96)*(.70+.34*smoothstep(-.6,.8,dot(n,LIGHT)));
  c=mix(c,vec3(.13,.33,.42),smoothstep(.62+e,.62-e,a));
  c=mix(c,vec3(.32,.62,.66),smoothstep(.57+e,.40,a)*smoothstep(.2,.6,.55-n.y*.5));
  c=mix(c,vec3(.05,.03,.08),smoothstep(.41+e,.41-e,a));
  c+=vec3(1.)*smoothstep(.17,.13,length(n.xy-vec2(-.26,.36)));
  c+=vec3(.6)*smoothstep(.08,.05,length(n.xy-vec2(.24,-.22)));
  // Lids: skin that slides over the ball. The lower one makes the laughing eye.
  float up=mix(1.15,-.32,lidTop)+n.x*n.x*.25*(1.-lidTop)+sad*n.x*.3;
  float dn=mix(-1.15,.66,lidLow)-n.x*n.x*mix(-.3,.75,lidLow);
  float w=fwidth(n.y)*1.4;
  float lid=max(smoothstep(up-w,up+w,n.y),smoothstep(dn+w,dn-w,n.y));
  float edge=min(abs(n.y-up),abs(n.y-dn));
  vec3 skin=vec3(.86,.25,.40)*(.55+.55*(.5+.5*dot(n,LIGHT)))*mix(.55,1.,smoothstep(0.,.10,edge));
  c=mix(c*mix(.62,1.,smoothstep(0.,.35,up-n.y)),skin,lid);
  o=vec4(c,1.);
}`;
