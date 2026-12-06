// Personal Species v4 — sixteen semantic body plans, five biological systems and sound response.
uniform vec4 uPalette0;
uniform vec4 uPalette1;
uniform vec4 uPalette2;
uniform vec4 uPalette3;
uniform vec4 uPalette4;
uniform vec4 uData;       // brightness, saturation, contrast, edge density
uniform vec4 uControl;    // colour, structure, motion, phase
uniform vec4 uSeed;
uniform vec4 uSpecies0;   // body mass, cavity depth, symmetry, branch count
uniform vec4 uSpecies1;   // branch curvature, sharpness, softness, membrane
uniform vec4 uSpecies2;   // appendage span, transparency, metalness, particles
uniform vec4 uSpecies3;   // emission, motion speed, orbit, pulse
uniform vec4 uSpeciesMeta;// morphology code, dominant weight, topology 0..1, stable artist variant
// Shared bounded 5x5 force field. XY store local displacement; ZW stay
// reserved so earlier saved jobs remain compatible.
uniform vec4 uSculpt0, uSculpt1, uSculpt2, uSculpt3, uSculpt4;
uniform vec4 uSculpt5, uSculpt6, uSculpt7, uSculpt8, uSculpt9;
uniform vec4 uSculpt10, uSculpt11, uSculpt12, uSculpt13, uSculpt14;
uniform vec4 uSculpt15, uSculpt16, uSculpt17, uSculpt18, uSculpt19;
uniform vec4 uSculpt20, uSculpt21, uSculpt22, uSculpt23, uSculpt24;
out vec4 fragColor;

#define MAX_STEPS 128
#define FAR_CLIP 7.0
#define PI 3.14159265359

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdSphere(vec3 p,float r){return length(p)-r;}
float sdEllipsoid(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdCapsule(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xy)-t.x,p.z);return length(q)-t.y;}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}

vec2 sculptField(vec2 uv){
    vec2 g[25]=vec2[25](uSculpt0.xy,uSculpt1.xy,uSculpt2.xy,uSculpt3.xy,uSculpt4.xy,
        uSculpt5.xy,uSculpt6.xy,uSculpt7.xy,uSculpt8.xy,uSculpt9.xy,
        uSculpt10.xy,uSculpt11.xy,uSculpt12.xy,uSculpt13.xy,uSculpt14.xy,
        uSculpt15.xy,uSculpt16.xy,uSculpt17.xy,uSculpt18.xy,uSculpt19.xy,
        uSculpt20.xy,uSculpt21.xy,uSculpt22.xy,uSculpt23.xy,uSculpt24.xy);
    vec2 p=clamp(uv*5.-.5,vec2(0.),vec2(4.));
    ivec2 a=ivec2(floor(p)),b=min(a+ivec2(1),ivec2(4));
    vec2 f=smoothstep(vec2(0.),vec2(1.),fract(p));
    return mix(mix(g[a.y*5+a.x],g[a.y*5+b.x],f.x),
               mix(g[b.y*5+a.x],g[b.y*5+b.x],f.x),f.y);
}

vec3 applyForceTrace(vec3 p){
    vec2 uv=clamp(p.xy*.40+.5,vec2(0.),vec2(1.));
    vec2 displacement=sculptField(uv);
    float bodyFalloff=smoothstep(1.45,.18,length(p.xy))*smoothstep(1.20,.08,abs(p.z));
    p.xy-=displacement*(1.25+.55*uSpecies0.x)*bodyFalloff;
    return p;
}

vec3 palette(float x){
    x=fract(x)*4.999;
    if(x<1.)return mix(uPalette0.rgb,uPalette1.rgb,smoothstep(0.,1.,x));
    if(x<2.)return mix(uPalette1.rgb,uPalette2.rgb,smoothstep(0.,1.,x-1.));
    if(x<3.)return mix(uPalette2.rgb,uPalette3.rgb,smoothstep(0.,1.,x-2.));
    if(x<4.)return mix(uPalette3.rgb,uPalette4.rgb,smoothstep(0.,1.,x-3.));
    return mix(uPalette4.rgb,uPalette0.rgb,smoothstep(0.,1.,x-4.));
}

float organism(vec3 p){
    p=applyForceTrace(p);
    float time=uControl.w*(.22+.55*uSpecies3.y);
    float topology=floor(uSpeciesMeta.z*15.+.5);
    float variant=uSpeciesMeta.w;
    // The artist variant, rather than the five-album job seed, controls the
    // base-species viewing axis. This prevents different artists inside one
    // topology from inheriting the same dominant silhouette.
    p.xz*=rot((variant-.5)*1.35+(uSeed.x-.5)*.12+time*.10*uSpecies3.z);
    p.yz*=rot((variant-.5)*.52+(uSeed.y-.5)*.08);
    float pulse=1.+(.025+.075*uSpecies3.w)*sin(time*2.2+variant*PI*2.);
    p/=pulse;
    float symmetry=mix(.12,.92,uSpecies0.z);
    float lobes=3.+floor(uSpecies0.w*6.);
    float ang=atan(p.y,p.x);
    float radial=length(p.xy);
    float ripple=sin(ang*lobes+time*(.45+uSpecies3.y))*mix(.015,.12,uSpecies1.x);
    ripple+=sin(ang*(lobes+2.)-time*.31)*.025*uSpecies1.z;
    vec3 q=p;
    q.xy*=rot(ripple*1.8*(1.-symmetry*.35));
    vec3 radii=vec3(.72+.34*uSpecies0.x,.70+.28*uSpecies0.x,.48+.42*uSpecies1.w);
    float body=sdEllipsoid(q,radii)-ripple;
    float cavity=sdSphere(p-vec3(0.,0.,.02),mix(.08,.48,uSpecies0.y));
    body=max(body,-cavity);

    float branch=8.,organs=8.;
    // Keep the silhouette legible: branch count still follows the album DNA,
    // but no longer overwhelms the topology-specific body plan.
    int count=2+int(floor(mod(uSpecies0.w*.73+variant*.91,1.)*6.));
    for(int i=0;i<8;i++){
        if(i>=count)break;
        float fi=float(i),a=fi/float(count)*PI*2.+variant*PI*2.;
        vec3 root=vec3(cos(a),sin(a),.0)*(.46+.12*uSpecies0.x);
        float curve=(uSpecies1.x-.5)*1.4;
        vec3 tip=vec3(cos(a+curve),sin(a+curve),sin(a*2.+time*.22))*(.62+.62*uSpecies2.x);
        tip.z+=(.08+.24*variant)*sin(a*(2.+floor(variant*4.))+variant*PI*2.);
        float thickness=mix(.040,.135,uSpecies1.z)*(1.-.38*uSpecies1.y);
        branch=min(branch,sdCapsule(p,root,tip,thickness));
        // The appendage owner grows readable sensory organs rather than generic spikes.
        float organRadius=mix(.045,.15,uSpecies2.x)*(1.-.34*uSpecies1.y);
        vec3 organP=p-tip;
        organs=min(organs,sdEllipsoid(organP,vec3(organRadius*(.65+.75*uSpecies1.z),organRadius,organRadius*(.55+.85*uSpecies1.x))));
        if(uSpeciesMeta.x>.78){
            vec3 node=tip+vec3(cos(a*2.),sin(a*2.),cos(a))*(.05+.12*uSpecies2.w);
            branch=min(branch,sdSphere(p-node,thickness*(1.25+.7*uSpecies2.w)));
        }
    }
    float join=mix(.035,.24,uSpecies1.z);
    body=smin(body,branch,join);
    body=smin(body,organs,.035+.12*uSpecies1.z);
    float appendageSystem=smin(branch,organs,.035+.08*uSpecies1.z);

    // Sixteen semantic body plans shared with the website. The stable variant
    // changes detail inside a family; it never swaps one concept into another.
    if(topology<.5){
        // Gateway / portal. The urban threshold is architectural while the
        // mutable-function organism is a recomputing four-variable membrane.
        if(variant>.61&&variant<.72){
            vec3 urbanP=p;urbanP.xy*=rot(-.12+.28*uSpecies0.y);
            float outer=sdBox(urbanP,vec3(.62+.10*uSpecies0.x,.54+.09*uSpecies2.x,.10+.10*uSpecies1.w));
            float inner=sdBox(urbanP,vec3(.40+.06*uSpecies0.x,.31+.05*uSpecies2.x,.22));
            body=max(outer,-inner);
            body=smin(body,sdCapsule(p,vec3(-.58,-.48,.02),vec3(.58,.48,-.02),.030+.035*uSpecies1.z),.025);
        }else if(variant>.72&&variant<.83){
            float functionRadius=.68+.13*sin(ang*4.+time*.34);
            float membrane=abs(length(p.xy)-functionRadius)-(.040+.065*uSpecies1.w);
            membrane=max(membrane,abs(p.z)-(.08+.13*uSpecies2.x));
            body=membrane;
            for(int i=0;i<4;i++){
                float fi=float(i),a=fi*PI*.5+time*.08*(fi-1.5);
                vec3 variable=vec3(cos(a),sin(a),.16*sin(a*2.+time*.2))*(.80+.07*fi);
                body=smin(body,sdSphere(p-variable,.055+.025*fi),.018);
            }
        }else{
            float ring=abs(length(p.xy)-(.77+.09*sin(ang*lobes)))-(.045+.07*uSpecies1.w);
            ring=max(ring,abs(p.z)-(.10+.16*uSpecies2.x));
            body=max(ring,-sdSphere(p,.24+.16*variant));
            body=smin(body,appendageSystem,.045+.05*uSpecies1.z);
        }
    }else if(topology<1.5){
        // Soft magnetic body.
        vec3 dreamP=p;
        dreamP.xy*=rot(.22*sin(time*.31+uSeed.w*PI*2.));
        float dream=sdEllipsoid(dreamP-vec3(.10*(uSpecies0.z-.5),-.08*(uSpecies1.x-.5),.04),
            vec3(.52+.24*uSpecies0.x,.44+.25*uSpecies1.z,.35+.28*uSpecies1.w));
        float halo=sdTorus(p.xzy,vec2(.78+.13*uSpecies2.x,.025+.055*uSpecies1.w));
        body=smin(dream,halo,.035+.055*uSpecies1.z);
        body=smin(body,appendageSystem,.045+.06*uSpecies1.z);
    }else if(topology<2.5){
        // Blade / ascending fins.
        float blade=sdEllipsoid(p,vec3(.20+.10*uSpecies0.x,.82+.20*uSpecies2.x,.20+.09*variant));
        for(int i=0;i<6;i++){
            float fi=float(i),y=-.55+fi*.22,side=mod(fi+floor(variant*3.),2.)<.5?-1.:1.;
            vec3 finP=p-vec3(side*(.27+.08*sin(fi*1.7+variant*5.)),y,.10*sin(fi+variant*6.));
            finP.xy*=rot(side*(.46+.20*variant));
            float fin=sdEllipsoid(finP,vec3(.28+.20*uSpecies2.x,.075+.055*uSpecies1.z,.075+.045*uSpecies1.w));
            blade=smin(blade,fin,.045+.035*uSpecies1.z);
        }
        // The appendage lineage controls fin span and softness here; generic
        // radial rods are omitted so this family stays blade-like.
        body=smin(blade,organs,.025+.025*uSpecies1.z);
    }else if(topology<3.5){
        // Möbius / continuous ribbon.
        vec3 ribbonP=p;ribbonP.xy*=rot(.35*sin(p.z*2.4+variant*6.));
        float ribbon=sdTorus(ribbonP.xzy,vec2(.66+.18*uSpecies2.x,.035+.07*uSpecies1.w));
        vec3 ribbonQ=p.yzx;ribbonQ.xy*=rot(.8+variant*.7);
        float current=sdTorus(ribbonQ,vec2(.43+.18*variant,.03+.065*uSpecies1.z));
        body=smin(min(ribbon,current),appendageSystem,.04+.04*uSpecies1.z);
    }else if(topology<4.5){
        // Cocoon opening into two unequal wings.
        float wing=sdEllipsoid(p,vec3(.28+.15*uSpecies0.x,.69+.18*variant,.28));
        wing=smin(wing,sdCapsule(p,vec3(-.08,.12,0.),vec3(-.96,.58,.18),.08+.08*uSpecies1.z),.09);
        wing=smin(wing,sdCapsule(p,vec3(.08,.12,0.),vec3(.82,.82,-.16),.08+.08*uSpecies1.z),.09);
        body=smin(wing,appendageSystem,.05+.05*uSpecies1.z);
    }else if(topology<5.5){
        // Coordinated colony.
        body=sdSphere(p,.12+.13*uSpecies0.x);
        int colonyCount=3+int(floor(variant*7.));
        for(int i=0;i<10;i++){
            if(i>=colonyCount)break;
            float fi=float(i),a=fi/float(colonyCount)*PI*2.+variant*PI*2.;
            vec3 c=vec3(cos(a),sin(a),sin(a*(1.2+variant*2.4)))*(.32+.34*uSpecies3.z+.10*variant);
            vec3 rr=vec3(.08+.13*uSpecies0.x,.10+.16*uSpecies0.x+.05*sin(fi+variant*9.),.08+.11*uSpecies0.x);
            body=smin(body,sdEllipsoid(p-c,rr),.045+.055*uSpecies1.z);
        }
        body=smin(body,appendageSystem,.035+.04*uSpecies1.z);
    }else if(topology<6.5){
        // Armoured engine.
        vec3 engineP=p;engineP.xy*=rot((variant-.5)*.65);
        float engine=sdBox(engineP,vec3(.43+.22*uSpecies0.x,.48+.17*uSpecies0.x,.32+.20*uSpecies1.w));
        engine=max(engine,-sdSphere(p,.14+.28*uSpecies0.y));
        body=smin(engine,appendageSystem,.025+.035*uSpecies1.z);
    }else if(topology<7.5){
        // Refractive prism.
        vec3 crystalP=abs(p);float crystal=(crystalP.x+crystalP.y+crystalP.z)-(.74+.22*uSpecies0.x);
        crystal+=.05*sin((p.x-p.y+p.z)*(9.+variant*5.));
        body=smin(crystal,appendageSystem,.025+.03*uSpecies1.z);
    }else if(topology<8.5){
        // Celestial body with non-coplanar orbits.
        body=sdSphere(p,.20+.12*uSpecies0.x);
        body=smin(body,sdTorus(p.xzy,vec2(.72+.12*uSpecies3.z,.025+.045*uSpecies1.w)),.035);
        body=smin(body,sdTorus(p.yzx,vec2(.52+.14*variant,.025+.04*uSpecies1.z)),.035);
        int moonCount=1+int(floor(variant*4.));
        for(int i=0;i<4;i++){
            if(i>=moonCount)break;
            float fi=float(i),ma=time*.24+fi*PI*2./float(moonCount)+variant*PI;
            vec3 moon=vec3(cos(ma),sin(ma),sin(ma*(1.2+variant)))*(.62+.28*variant+.08*fi);
            body=smin(body,sdSphere(p-moon,.055+.07*uSpecies2.w+.025*fi),.02);
        }
        body=smin(body,appendageSystem,.025+.03*uSpecies1.z);
    }else if(topology<9.5){
        // Modular lattice.
        vec3 hubP=p;hubP.xy*=rot((variant-.5)*.7);
        body=sdBox(hubP,vec3(.13+.09*uSpecies0.x,.13+.08*uSpecies0.x,.13+.06*variant));
        int cellCount=4+int(floor(variant*5.));
        for(int i=0;i<8;i++){
            if(i>=cellCount)break;
            float fi=float(i),x=mod(fi,3.)-1.,y=floor(fi/3.)-1.;
            vec3 cellP=p-vec3(x*(.27+.16*variant),y*(.38-.13*variant),.08+.23*sin(fi*(1.1+variant)+variant*9.));
            cellP.xy*=rot((fi-3.5)*(.035+.08*variant));
            body=smin(body,sdBox(cellP,vec3(.075+.075*uSpecies0.x,.08+.05*uSpecies1.z,.08+.08*(1.-variant))),.018+.02*uSpecies1.z);
        }
        body=smin(body,appendageSystem,.02+.025*uSpecies1.z);
    }else if(topology<10.5){
        // Crown / tower.
        float crown=sdEllipsoid(p,vec3(.25+.12*uSpecies0.x,.72+.26*uSpecies2.x,.23));
        for(int i=0;i<6;i++){float fi=float(i),x=(fi-2.5)*.16;crown=smin(crown,sdCapsule(p,vec3(x,.30,0.),vec3(x*1.8,.94+.15*sin(fi+variant*5.),.14*sin(fi)),.035+.045*uSpecies1.z),.035);}
        body=smin(crown,appendageSystem,.03+.035*uSpecies1.z);
    }else if(topology<11.5){
        // Travelling resonance wave.
        float wave=8.;for(int i=0;i<8;i++){float fi=float(i),x=-.82+fi*.22,y=.28*sin(fi*(.72+.23*variant)+time*.48);vec3 a=vec3(x,y,.14*sin(fi+variant*7.)),b=vec3(x+.25,.28*sin((fi+1.)*(.72+.23*variant)+time*.48),.14*sin(fi+1.+variant*7.));wave=min(wave,sdCapsule(p,a,b,.045+.05*uSpecies1.w));}
        body=smin(wave,sdSphere(p,.16+.08*uSpecies0.x),.04);
        body=smin(body,appendageSystem,.025+.03*uSpecies1.z);
    }else if(topology<12.5){
        // Hollow shadow mask.
        float mask=sdEllipsoid(p,vec3(.38+.20*uSpecies0.x+.10*variant,.72-.22*variant,.20+.18*uSpecies1.w));
        float eyeGap=.11+.17*variant,eyeY=.06+.16*(1.-variant),eyeW=.08+.08*uSpecies0.y;
        mask=max(mask,-sdEllipsoid(p-vec3(-eyeGap,eyeY,-.20),vec3(eyeW,.055+.065*variant,.18)));
        mask=max(mask,-sdEllipsoid(p-vec3(eyeGap,eyeY,-.20),vec3(eyeW,.055+.065*(1.-variant),.18)));
        if(variant>.45)mask=smin(mask,sdCapsule(p,vec3(0.,.38,0.),vec3((variant-.5)*.85,.92,.14),.035+.04*uSpecies1.z),.025);
        body=smin(mask,appendageSystem,.025+.03*uSpecies1.z);
    }else if(topology<13.5){
        // Temporal mechanism.
        float clock=sdTorus(p,vec2(.62+.12*uSpecies3.z,.05+.045*uSpecies1.w));float hand=time*.32+variant*PI;
        clock=smin(clock,sdCapsule(p,vec3(0.),vec3(cos(hand),sin(hand),.06)*(.55+.16*uSpecies2.x),.03+.03*uSpecies1.z),.025);
        body=smin(clock,sdSphere(p,.13+.07*uSpecies0.x),.025);
        body=smin(body,appendageSystem,.025+.03*uSpecies1.z);
    }else if(topology<14.5){
        // Botanical growth.
        float bloom=sdSphere(p,.20+.13*uSpecies0.x);for(int i=0;i<8;i++){float fi=float(i),a=fi*(.76+.1*variant);vec3 root=vec3(cos(a),sin(a),0.)*.12,tip=vec3(cos(a),sin(a),.26*sin(a*2.+variant*7.))*(.56+.34*uSpecies2.x);bloom=smin(bloom,sdCapsule(p,root,tip,.06+.06*uSpecies1.z),.08);}
        body=smin(bloom,appendageSystem,.045+.04*uSpecies1.z);
    }else{
        // Signal organism: offset core with three data orbits.
        float satellites=8.;
        for(int i=0;i<4;i++){
            float fi=float(i),a=fi*PI*.5+variant*PI*2.+time*.05;
            vec3 c=vec3(cos(a),sin(a),sin(a*1.5))*(.62+.22*uSpecies3.z);
            satellites=min(satellites,sdSphere(p-c,.08+.11*uSpecies2.w));
        }
        body=sdEllipsoid(p-vec3(.10*(variant-.5),0.,0.),vec3(.34+.12*uSpecies0.x,.28+.16*uSpecies1.z,.24+.16*uSpecies1.w));
        body=smin(body,satellites,.025+.055*uSpecies1.z);body=smin(body,sdTorus(p.xzy,vec2(.72,.025+.04*uSpecies1.w)),.03);
        body=smin(body,appendageSystem,.025+.03*uSpecies1.z);
    }
    // Keep one continuous biological surface.  The previous nested SDF shells
    // caused moire-like contour bands at intersections; membrane identity is
    // now expressed by pearlescence, back-light and transparency in shading.
    float skinExpansion=mix(.002,.028,uSpecies1.w)*(.30+.70*uSpecies2.y);
    return body-skinExpansion;
}

// A broader normal sample suppresses tiny SDF-union seams so the specimen
// reads as one continuous skin rather than many contour lines.
vec3 normalAt(vec3 p){vec2 e=vec2(.006,0.);return normalize(vec3(
    organism(p+e.xyy)-organism(p-e.xyy),
    organism(p+e.yxy)-organism(p-e.yxy),
    organism(p+e.yyx)-organism(p-e.yyx)));
}

void main(){
    vec2 uv=vUV.st*2.-1.;uv.x*=uTDOutputInfo.res.z/uTDOutputInfo.res.w;
    float time=uControl.w*(.10+.25*uSpecies3.y);
    // A slightly wider camera keeps long appendages inside the album frame.
    vec3 ro=vec3(0.,0.,4.40),rd=normalize(vec3(uv,-2.28));
    ro.xz*=rot((uSeed.x-.5)*.28+time*.07*uSpecies3.z);
    rd.xz*=rot((uSeed.x-.5)*.28+time*.07*uSpecies3.z);
    float travel=0.,glow=0.;bool hit=false;vec3 p=ro;
    for(int i=0;i<MAX_STEPS;i++){
        p=ro+rd*travel;float d=organism(p);glow+=exp(-12.*abs(d))*.006*(.25+uSpecies3.x);
        // The combined semantic body plans are conservative distance fields,
        // not perfect analytic SDFs. A small forward-only step prevents the ray
        // from jumping through the skin and producing false contour holes.
        if(d<.0025){hit=true;break;}travel+=max(.003,d*.34);if(travel>FAR_CLIP)break;
    }
    vec3 bg=mix(vec3(.008,.005,.012),palette(.72+uSeed.y)*.055,1.-length(uv)*.35);
    // The listening profile becomes a visible acoustic field: rhythmic density
    // changes ring spacing/speed, bass changes amplitude and brightness drives glow.
    float acousticPhase=time*(2.2+5.8*uSpecies3.y);
    float acousticWave=pow(.5+.5*sin(length(uv)*(16.+10.*uSpecies3.z)-acousticPhase),10.);
    float acousticMask=smoothstep(1.55,.24,length(uv));
    float acousticPulse=.38+.62*(.5+.5*sin(time*(1.5+3.6*uSpecies3.y)+uSeed.w*PI*2.));
    bg+=acousticWave*acousticMask*palette(uSeed.y+.34)*(.018+.20*uSpecies3.w)*acousticPulse;
    float star=step(.9965-mix(0.,.0025,uSpecies2.w),hash21(floor((uv+2.)*190.)));
    bg+=star*palette(hash21(uv*97.))*(.22+.65*uSpecies2.w);
    // The light owner produces a sparse rising field instead of only recolouring the body.
    vec2 lightCell=floor((uv+2.)*vec2(23.,29.));
    vec2 lightLocal=fract((uv+2.)*vec2(23.,29.))-.5;
    float lightSeed=hash21(lightCell+uSeed.xy*31.);
    float rising=fract(lightSeed+time*(.018+.09*uSpecies3.y));
    lightLocal.y+=rising-.5;
    float mote=smoothstep(.13,.0,length(lightLocal))*step(.91-.07*uSpecies2.w,lightSeed);
    bg+=mote*palette(lightSeed+uSpecies3.x)*(.18+1.15*uSpecies3.x);
    // Volumetric light gathered during ray marching makes the organism read as
    // internally alive. Bass/pulse changes its brightness without flashing.
    float livingGlow=(.55+.45*acousticPulse)*(.35+.90*uSpecies3.x);
    vec3 col=bg+glow*palette(uSeed.z+.17)*(1.15+livingGlow);
    if(hit){
        vec3 n=normalAt(p),lightDir=normalize(vec3(-.45,.72,.60)),viewDir=-rd;
        float diff=max(dot(n,lightDir),0.),back=max(dot(-n,lightDir),0.);
        float rim=pow(1.-max(dot(n,viewDir),0.),2.35);
        float surfaceCoord=clamp(.5+p.y*.16+p.x*.07+p.z*.09,0.,1.);
        float materialCoord=uSeed.z*.24+surfaceCoord*.34+uControl.x*.14;
        vec3 base=palette(materialCoord);
        float gray=dot(base,vec3(.2126,.7152,.0722));
        base=mix(vec3(gray),base,.42+uData.y*.92);
        float fresnel=pow(1.-max(dot(n,viewDir),0.),3.0);
        float iridescence=.5+.5*sin(atan(p.y,p.x)*2.0+p.z*1.6+time*.08+uSeed.x*PI*2.);
        vec3 pearl=mix(base,palette(materialCoord+.08+iridescence*.08),.14+.20*uSpecies2.z);
        float spec=pow(max(dot(reflect(-lightDir,n),viewDir),0.),mix(24.,64.,uSpecies2.z));
        float softSpec=pow(max(dot(normalize(lightDir+viewDir),n),0.),6.)*(.08+.20*uSpecies1.z);
        col=pearl*(.24+.72*diff)+spec*.38*mix(vec3(1.),pearl,uSpecies2.z*.18)+softSpec*palette(materialCoord+.10);
        // Back-light and a restrained internal pulse replace the former dense
        // zebra pattern with a slower biological membrane signal.
        col+=back*palette(materialCoord+.18)*(.05+.18*uSpecies1.w);
        col+=rim*palette(materialCoord+.14)*(.16+.62*uSpecies3.x)*(1.+.22*acousticPulse);
        col+=fresnel*palette(iridescence+.11)*(.08+.24*uSpecies2.y);
        col=mix(col,bg+.32*pearl,uSpecies2.y*.24);
        float vein=.5+.5*sin(p.y*3.2+p.x*2.1-p.z*1.8+time*(.16+.24*uSpecies3.y));
        vein=smoothstep(.88,.99,vein);
        col+=vein*uSpecies1.w*pearl*(.018+.045*acousticPulse);
        float organLight=pow(max(0.,1.-length(p)*.68),2.)*(.10+.38*uSpecies3.x)*acousticPulse;
        col+=organLight*palette(uSeed.w+.40);
    }
    float vignette=smoothstep(1.55,.28,length(uv));col*=.45+.55*vignette;
    col=pow(max(col,0.),vec3(.90));
    fragColor=TDOutputSwizzle(vec4(clamp(col,0.,1.),1.));
}
