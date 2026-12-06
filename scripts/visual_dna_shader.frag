// Personal Species Habitat v2. Shared by the website preview and TouchDesigner GLSL.
uniform vec4 uPalette0;
uniform vec4 uPalette1;
uniform vec4 uPalette2;
uniform vec4 uPalette3;
uniform vec4 uPalette4;
uniform vec4 uData; // brightness, saturation, contrast, edge density
uniform vec4 uControl; // colour, structure, motion, phase
uniform vec4 uSeed;
// Five sources have five non-interchangeable functions in the entity.
uniform vec4 uCore;   // radius, lobe count, cavity, artist spike
uniform vec4 uSkin;   // softness, ripple, layer density, porosity
uniform vec4 uLight;  // brightness, saturation, contrast, influence
uniform vec4 uMotion; // speed, density, orbit, drift
uniform vec4 uVoice;  // bass, acoustic brightness, density, dynamics
// The habitat preview receives the same fused species genome as TouchDesigner.
uniform vec4 uSpecies0;   // body mass, cavity depth, symmetry, branch count
uniform vec4 uSpecies1;   // branch curvature, sharpness, softness, membrane
uniform vec4 uSpecies2;   // appendage span, transparency, metalness, particles
uniform vec4 uSpecies3;   // emission, motion speed, orbit, pulse
uniform vec4 uSpeciesMeta;// morphology, dominant weight, topology 0..1, variant
// Local displacement lattice. XY are UV offsets; all-zero keeps v11 pixels.
uniform vec4 uSculpt0, uSculpt1, uSculpt2, uSculpt3, uSculpt4;
uniform vec4 uSculpt5, uSculpt6, uSculpt7, uSculpt8, uSculpt9;
uniform vec4 uSculpt10, uSculpt11, uSculpt12, uSculpt13, uSculpt14;
uniform vec4 uSculpt15, uSculpt16, uSculpt17, uSculpt18, uSculpt19;
uniform vec4 uSculpt20, uSculpt21, uSculpt22, uSculpt23, uSculpt24;
out vec4 fragColor;
vec2 sculptDisplacement(vec2 uv){
    vec2 g[25]=vec2[25](uSculpt0.xy,uSculpt1.xy,uSculpt2.xy,uSculpt3.xy,uSculpt4.xy,
        uSculpt5.xy,uSculpt6.xy,uSculpt7.xy,uSculpt8.xy,uSculpt9.xy,
        uSculpt10.xy,uSculpt11.xy,uSculpt12.xy,uSculpt13.xy,uSculpt14.xy,
        uSculpt15.xy,uSculpt16.xy,uSculpt17.xy,uSculpt18.xy,uSculpt19.xy,
        uSculpt20.xy,uSculpt21.xy,uSculpt22.xy,uSculpt23.xy,uSculpt24.xy);
    vec2 p=clamp(uv*5.-.5,vec2(0.),vec2(4.));
    ivec2 a=ivec2(floor(p)),b=min(a+ivec2(1),ivec2(4));
    vec2 f=smoothstep(vec2(0.),vec2(1.),fract(p));
    vec2 displacement=mix(mix(g[a.y*5+a.x],g[a.y*5+b.x],f.x),
                          mix(g[b.y*5+a.x],g[b.y*5+b.x],f.x),f.y);
    float pin=smoothstep(.26,.34,uv.y)*smoothstep(.02,.09,uv.x)*smoothstep(.02,.09,1.-uv.x)*smoothstep(.02,.09,1.-uv.y);
    return displacement*pin;
}
vec3 palette(float x){
    x=fract(x)*4.999;
    if(x<1.) return mix(uPalette0.rgb,uPalette1.rgb,smoothstep(0.,1.,x));
    if(x<2.) return mix(uPalette1.rgb,uPalette2.rgb,smoothstep(0.,1.,x-1.));
    if(x<3.) return mix(uPalette2.rgb,uPalette3.rgb,smoothstep(0.,1.,x-2.));
    if(x<4.) return mix(uPalette3.rgb,uPalette4.rgb,smoothstep(0.,1.,x-3.));
    return mix(uPalette4.rgb,uPalette0.rgb,smoothstep(0.,1.,x-4.));
}
mat2 rotate(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float topologyRadius(float topology,float theta,float time){
    float sharp=.04+uSpecies1.y*.12,soft=.04+uSpecies1.z*.08;
    if(topology<.5)return 1.+cos(theta*2.)*(.16+sharp);                       // gateway
    if(topology<1.5)return 1.+sin(theta*5.+time)*(.08+soft);                 // magnetic body
    if(topology<2.5)return 1.+max(0.,cos(theta*6.+time))*(.16+sharp)+sin(theta*3.)*.07;
    if(topology<3.5)return 1.+sin(theta*2.+time*2.)*(.13+soft)+cos(theta*4.-time)*.05;
    if(topology<4.5)return 1.+max(0.,-cos(theta*2.))*(.22+uSpecies2.x*.16);   // wings
    if(topology<5.5)return 1.+sin(theta*(6.+floor(uSpecies0.w*4.))+time)*(.12+soft);
    if(topology<6.5)return 1.+max(0.,cos(theta*8.))*(.13+sharp);              // armour
    if(topology<7.5)return 1.+pow(abs(cos(theta*4.)),3.)*(.18+sharp);         // prism
    if(topology<8.5)return 1.+sin(theta*3.+time)*.09;                         // celestial
    if(topology<9.5)return 1.+sign(cos(theta*4.))*sharp*.42;                  // modular
    if(topology<10.5)return 1.+max(0.,sin(theta*5.-1.5708))*(.20+sharp);      // crown
    if(topology<11.5)return 1.+sin(theta*3.+time*3.)*(.17+uSpecies3.w*.08);  // wave
    if(topology<12.5)return 1.+cos(theta*2.)*.10+max(0.,sin(theta*4.))*.10;  // mask
    if(topology<13.5)return 1.+sin(theta*12.+time)*(.045+sharp*.35);          // clock
    if(topology<14.5)return 1.+max(0.,cos(theta*(6.+floor(uSpecies0.w*3.))+time))*(.16+soft);
    return 1.+sin(theta*3.+time)*(.08+soft)+cos(theta*2.-time)*.06;           // signal
}
void main(){
    vec2 uv=vUV.st;
    float colour=uControl.x,structure=uControl.y,motion=uControl.z,t=uControl.w;
    float light=uData.x,sat=uData.y,contrast=uData.z,edges=clamp(uData.w*7.,0.,1.);
    vec2 designUV=uv-sculptDisplacement(uv);
    vec2 q=designUV-vec2(.5,.55);
    float topology=floor(uSpeciesMeta.z*15.+.5);
    vec2 topologyScale=vec2(1.);
    if(topology<.5)topologyScale=vec2(.86,1.18);
    else if(topology<2.5&&topology>1.5)topologyScale=vec2(1.34,.74);
    else if(topology<3.5&&topology>2.5)topologyScale=vec2(.80,1.24);
    else if(topology<4.5&&topology>3.5)topologyScale=vec2(.88,1.12);
    else if(topology<7.5&&topology>6.5)topologyScale=vec2(1.12,.88);
    else if(topology<10.5&&topology>9.5)topologyScale=vec2(1.34,.72);
    else if(topology<11.5&&topology>10.5)topologyScale=vec2(.76,1.30);
    else if(topology<12.5&&topology>11.5)topologyScale=vec2(.80,1.22);
    q*=vec2(mix(1.13,.88,uCore.x),mix(.88,1.13,uCore.x))*topologyScale;
    float angle=uSeed.x*6.283 + (.04+.16*uMotion.z)*sin(t*(.35+uMotion.x))*motion;
    q=rotate(angle)*q;
    vec2 drift=(.008+.032*uMotion.w)*motion*vec2(sin(t*(.3+uMotion.x)+uSeed.y*6.),cos(t*(.26+uMotion.x)+uSeed.z*6.));
    q+=drift;
    float theta=atan(q.y,q.x);
    float lobes=3.+floor(uCore.y*7.);
    float warp=(.012+.044*uCore.w)*sin(theta*lobes + uSeed.z*6. + t*(.12+uMotion.x*.55))*(.35+structure)
              +.018*cos(q.x*15.+q.y*9.+t)*motion;
    warp+=(.008+.038*uSkin.y)*sin(theta*(lobes+2.)-t*(.10+uMotion.y*.35));
    warp+=.016*(uVoice.x-.5)*sin(theta*2.-t*.4);
    float r=(length(q*vec2(1.,1.08+uSeed.w*.3))+warp)/max(.58,topologyRadius(topology,theta,t));
    r*=.92+.16*uCore.x;
    float count=14.+edges*48.+structure*36.;
    count+=uSkin.z*24.+uVoice.z*10.;
    float contour=r*count + .28*sin(theta*2.+t*.35);
    float line=1.-smoothstep(.035,.10,abs(fract(contour)-.5));
    float band=fract(r*3.3 + .11*sin(theta*3.)+colour*.75+uSeed.w);
    band=fract(band+uLight.y*.22+uLight.w*.08);
    vec3 ink=palette(band);
    float gray=dot(ink,vec3(.2126,.7152,.0722));
    ink=mix(vec3(gray),ink,clamp(.5+sat*.9+(colour-.5)*.8,.1,1.5));
    vec3 dark=vec3(.025,.021,.032)*(1.+light*1.7);
    ink*=.76+.38*uLight.x;
    float silhouette=1.-smoothstep(.31+.035*uCore.x,.385+.045*uCore.x,r);
    float topologyCavity=topology<.5?.78:(topology>12.5&&topology<13.5?.58:uCore.z);
    float inner=smoothstep(.055+.055*topologyCavity,.12+.075*topologyCavity,r);
    float ribbon=silhouette*inner;
    vec3 col=mix(dark,ink*(.63+light*.5),ribbon);
    col=mix(col,ink*.19,line*(.45+contrast)*ribbon);
    col+=line*ribbon*palette(band+.27)*(.08+structure*.13+uLight.z*.15);
    // Orbital contour echoes carry edge-driven density outside the colour body.
    float fine=1.-smoothstep(.015,.045,abs(fract((r+.013)*count*.53)-.5));
    col+=fine*(1.-silhouette)*(.08+edges*.12)*palette(colour+theta/6.283);
    // Seeded registration marks: same set -> same geometry, new set -> new angle.
    vec2 grid=fract((designUV+.03*uSeed.xy)*(8.+floor(edges*16.+structure*14.)))-.5;
    float dotmark=1.-smoothstep(.012,.026,length(grid));
    col=mix(col,col+vec3(.15,.1,.13),dotmark*.38*(1.-ribbon));
    float border=step(.045,uv.x)*step(uv.x,.955)*step(.045,uv.y)*step(uv.y,.955);
    col*=.72+.28*border;
    // Quiet editorial band reserves space for user typography.
    float footer=1.-smoothstep(.20,.29,uv.y);
    col=mix(col,dark,footer*.96);
    if(uv.y>.105 && uv.y<.235){vec4 label=texture(sTD2DInputs[0],vec2(uv.x,(uv.y-.105)/.13));col=mix(col,vec3(.97,.93,.95),label.a);}
    if(uv.y>.058 && uv.y<.105){vec4 label=texture(sTD2DInputs[1],vec2(uv.x,(uv.y-.058)/.047));col=mix(col,palette(colour+.2)*.55+vec3(.4),label.a);}
    fragColor=TDOutputSwizzle(vec4(clamp(col,0.,1.),1.));
}
