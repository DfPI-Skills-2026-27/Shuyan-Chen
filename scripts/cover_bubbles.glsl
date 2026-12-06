uniform vec4 uBubbles;
uniform vec4 uBubble0, uBubble1, uBubble2, uBubble3, uBubble4;

vec3 coverBubbles(vec3 colour, vec2 uv, float phase, float motion) {
    vec4 centers[5] = vec4[5](uBubble0,uBubble1,uBubble2,uBubble3,uBubble4);
    float radii[5] = float[5](.076,.067,.080,.064,.059);
    for (int i=0; i<5; i++) {
        float index = float(i);
        float opacity = centers[i].z;
        if (opacity <= 0.) continue;
        vec2 drift = motion * vec2(.012*sin(phase*.48+index*1.8), .015*cos(phase*.37+index*2.1));
        vec2 p = (uv-centers[i].xy-drift)/radii[i];
        float radius = length(p);
        float disc = 1.-smoothstep(.96,1.,radius);
        // A magnified source detail occupies each lens, covering 28% of its source.
        vec2 lens = p * (.14 - .018 * (1.-min(radius,1.)));
        vec2 sourceUV = clamp(vec2(.5)+lens, .002,.998);
        vec3 detail = texture(sTD2DInputs[2], vec2((index+sourceUV.x)/5.,sourceUV.y)).rgb;
        float rim = exp(-pow((radius-.94)/.025,2.));
        float highlight = exp(-length((p-vec2(-.30,.40))*vec2(1.4,2.2))*7.);
        float halo = exp(-pow((radius-1.)/.12,2.));
        vec3 tint = mix(uPalette1.rgb,uPalette3.rgb,index/4.);
        colour = mix(colour, mix(detail,tint,.10),disc*.78*opacity);
        colour += opacity * (rim*(tint*.25+vec3(.30))*.65 + highlight*disc*vec3(.65,.74,.85) + halo*tint*.055);
    }
    return colour;
}
