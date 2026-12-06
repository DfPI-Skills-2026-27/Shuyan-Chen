uniform vec4 uProfile;
uniform vec4 uShape;
uniform vec4 uIdentity;
uniform vec4 uCharacter;
uniform vec4 uEnvelope0;
uniform vec4 uEnvelope1;
uniform vec4 uEnvelope2;
uniform vec4 uEnvelope3;
uniform vec4 uEnvelope4;
uniform vec4 uEnvelope5;
uniform vec4 uEnvelope6;
uniform vec4 uEnvelope7;
uniform vec4 uEnvelope8;
uniform vec4 uEnvelope9;
uniform vec4 uEnvelope10;
uniform vec4 uEnvelope11;
uniform vec4 uEnvelope12;
uniform vec4 uEnvelope13;
uniform vec4 uEnvelope14;
uniform vec4 uEnvelope15;
uniform vec4 uAttack0;
uniform vec4 uAttack1;
uniform vec4 uAttack2;
uniform vec4 uAttack3;
uniform vec4 uAttack4;
uniform vec4 uAttack5;
uniform vec4 uAttack6;
uniform vec4 uAttack7;
uniform vec4 uAttack8;
uniform vec4 uAttack9;
uniform vec4 uAttack10;
uniform vec4 uAttack11;
uniform vec4 uAttack12;
uniform vec4 uAttack13;
uniform vec4 uAttack14;
uniform vec4 uAttack15;
out vec4 fragColor;
float curve(float values[64], float time) {
    float position=clamp(time,0.,1.)*63.;
    int index=int(floor(position));
    float weight=smoothstep(0.,1.,fract(position));
    return mix(values[index],values[min(index+1,63)],weight);
}
void main() {
    vec3 bg=vec3(.035,.025,.04);
    if(uShape.z<.5) { fragColor=TDOutputSwizzle(vec4(bg,1.)); return; }
    float envelope[64]=float[64](
        uEnvelope0.x,uEnvelope0.y,uEnvelope0.z,uEnvelope0.w,
        uEnvelope1.x,uEnvelope1.y,uEnvelope1.z,uEnvelope1.w,
        uEnvelope2.x,uEnvelope2.y,uEnvelope2.z,uEnvelope2.w,
        uEnvelope3.x,uEnvelope3.y,uEnvelope3.z,uEnvelope3.w,
        uEnvelope4.x,uEnvelope4.y,uEnvelope4.z,uEnvelope4.w,
        uEnvelope5.x,uEnvelope5.y,uEnvelope5.z,uEnvelope5.w,
        uEnvelope6.x,uEnvelope6.y,uEnvelope6.z,uEnvelope6.w,
        uEnvelope7.x,uEnvelope7.y,uEnvelope7.z,uEnvelope7.w,
        uEnvelope8.x,uEnvelope8.y,uEnvelope8.z,uEnvelope8.w,
        uEnvelope9.x,uEnvelope9.y,uEnvelope9.z,uEnvelope9.w,
        uEnvelope10.x,uEnvelope10.y,uEnvelope10.z,uEnvelope10.w,
        uEnvelope11.x,uEnvelope11.y,uEnvelope11.z,uEnvelope11.w,
        uEnvelope12.x,uEnvelope12.y,uEnvelope12.z,uEnvelope12.w,
        uEnvelope13.x,uEnvelope13.y,uEnvelope13.z,uEnvelope13.w,
        uEnvelope14.x,uEnvelope14.y,uEnvelope14.z,uEnvelope14.w,
        uEnvelope15.x,uEnvelope15.y,uEnvelope15.z,uEnvelope15.w);
    float attacks[64]=float[64](
        uAttack0.x,uAttack0.y,uAttack0.z,uAttack0.w,
        uAttack1.x,uAttack1.y,uAttack1.z,uAttack1.w,
        uAttack2.x,uAttack2.y,uAttack2.z,uAttack2.w,
        uAttack3.x,uAttack3.y,uAttack3.z,uAttack3.w,
        uAttack4.x,uAttack4.y,uAttack4.z,uAttack4.w,
        uAttack5.x,uAttack5.y,uAttack5.z,uAttack5.w,
        uAttack6.x,uAttack6.y,uAttack6.z,uAttack6.w,
        uAttack7.x,uAttack7.y,uAttack7.z,uAttack7.w,
        uAttack8.x,uAttack8.y,uAttack8.z,uAttack8.w,
        uAttack9.x,uAttack9.y,uAttack9.z,uAttack9.w,
        uAttack10.x,uAttack10.y,uAttack10.z,uAttack10.w,
        uAttack11.x,uAttack11.y,uAttack11.z,uAttack11.w,
        uAttack12.x,uAttack12.y,uAttack12.z,uAttack12.w,
        uAttack13.x,uAttack13.y,uAttack13.z,uAttack13.w,
        uAttack14.x,uAttack14.y,uAttack14.z,uAttack14.w,
        uAttack15.x,uAttack15.y,uAttack15.z,uAttack15.w);
    float time=(vUV.x-.035)/.93;
    float withinTime=step(0.,time)*step(time,1.);
    float energy=uIdentity.x, bass=uIdentity.z, bright=uIdentity.w;
    float measured=curve(envelope,time);
    float attack=curve(attacks,time);
    float height=(.045+.33*energy)*pow(measured,1.6)*(.72+.28*attack);
    height*=1.+.012*sin(uShape.w*.65);
    float y=abs(vUV.y-.5);
    float pixel=uTDOutputInfo.res.y;
    float thickness=pixel*(1.1+1.6*bass);
    float edge=1.-smoothstep(thickness,thickness+pixel*1.5,abs(y-height));
    float inside=(1.-smoothstep(height-pixel,height+pixel,y));
    // Vertical traces keep each short interval readable as a waveform.
    float column=abs(fract(clamp(time,0.,1.)*128.)-.5);
    float ribs=(1.-smoothstep(.075,.14,column))*inside;
    float baseline=1.-smoothstep(pixel*.5,pixel*1.5,y);
    float glow=exp(-abs(y-height)*95.)*.10;
    vec3 tint=mix(vec3(.96,.22,.50),mix(vec3(.65,.43,.95),vec3(.25,.78,.94),bright),bright*.7+measured*.2);
    float weight=edge*.9+inside*.065+ribs*(.17+.12*bass)+glow+baseline*.13;
    fragColor=TDOutputSwizzle(vec4(bg+tint*weight*withinTime,1.));
}
