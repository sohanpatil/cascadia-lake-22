// Filter the light in world space across branches, clothing and the understory.
T.ShaderChunk.fog_pars_vertex+='\nvarying vec3 filteredPoint26;\n'
T.ShaderChunk.fog_vertex+=`
 vec4 p26=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 p26=instanceMatrix*p26;
 #endif
 filteredPoint26=(modelMatrix*p26).xyz;
`
T.ShaderChunk.fog_pars_fragment+='\nvarying vec3 filteredPoint26;\n'
T.ShaderChunk.fog_fragment=`
 #ifdef USE_FOG
 vec3 f26=filteredPoint26;
 float haze26=fogDensity*fogDensity*vFogDepth*vFogDepth;
 float layer26=clamp(.5+.5*sin(.102*f26.x+.165*f26.z+.22*f26.y),0.,1.);
 float pocket26=.93+.12*sin(f26.x*.74+f26.z*.74)*sin(f26.z*1.12-f26.y*.55)+.07*layer26;
 vec3 shade26=mix(vec3(.78,.86,.94),vec3(1.12,1.085,1.02),smoothstep(.80,1.20,pocket26));
 float fall26=smoothstep(.012,.036,fogDensity);
 gl_FragColor.rgb*=mix(vec3(1.),shade26,fall26);
 vec3 air26=fogColor*vec3(.955,.997,.992);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,air26,1.-exp(-haze26*(.70+.46*layer26)));
 #endif
`
