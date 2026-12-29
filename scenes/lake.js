import * as T from "three";

// One pass renders the moving geometry. The second samples that same image
// above and below each waterline, so reflections do not double the crew cost.
export function backwater(renderer, image) {
  const target = new T.WebGLRenderTarget(1, 1, { samples: Math.min(4, renderer.capabilities.maxSamples) });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  // Local file origins cannot upload images to WebGL. Leave the existing HTML
  // landscape visible beneath the transparent water in that case.
  const local = location.protocol === "file:";
  const landscape = local ? null : new T.Texture(image);
  if (landscape) landscape.needsUpdate = true;
  const uniforms = {
    picture: { value: landscape },
    actors: { value: target.texture },
    time: { value: 0 },
    aspect: { value: 1 },
    ripples: { value: 1 },
    lines: { value: new T.Vector2() },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    defines: { WITH_PHOTO: local ? 0 : 1 },
    vertexShader: `varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
  varying vec2 vUv;
  uniform sampler2D actors,picture;
  uniform vec2 lines;
  uniform float time,aspect,ripples;
  vec4 crew(vec2 uv){
    vec4 sampleColor=texture2D(actors,uv);
    return vec4(sRGBTransferOETF(vec4(sampleColor.rgb/max(.01,sampleColor.a),1.)).rgb*sampleColor.a,sampleColor.a);
  }
  void main(){
    vec2 p=vec2(vUv.x,1.-vUv.y);
    vec2 photo=vec2((p.x-.354)/aspect+.354,vUv.y);
    float water=smoothstep(.349,.365,p.y);
    float a=0.,b=0.,foam=0.;
    if(water>0.){
      float y=log(1.+(p.y-.345)*7.)*104.;
      float x=p.x*37.;
      float wave=sin(x*.35+y*.22+time*1.1);
      a=sin(y*1.88+wave*1.4+x*.67+time*2.8);
      b=sin(y*3.4+x*1.4+wave-time*3.7);
      foam=smoothstep(.71,.99,a*.56+b*.44);
      photo+=vec2(.003*a,.0023*b)*water*ripples;
    }
    #if WITH_PHOTO
      vec3 ink=texture2D(picture,photo).rgb;
      float luminance=dot(ink,vec3(.299,.587,.114));
      vec4 color=vec4(mix(ink,vec3(luminance),.16)*.96+.025,1.);
    #else
      vec4 color=vec4(0.);
    #endif
    if(water>0.){
      float sheen=exp(-17.*abs(photo.x-.281));
      vec3 gleam=mix(vec3(.78,.95,.96),vec3(1.,.87,.52),sheen);
      float light=foam*(.11+.57*sheen)*water;
      color= mix(color,vec4(gleam,1.),light);
      float center=lines.y>0.&&p.y<lines.x-.04?lines.y:lines.x;
      float depth=p.y-center;
      if(depth>-.007&&depth<.155){
        float falloff=1.-smoothstep(0.,.145,depth);
        vec2 mirror=vec2(p.x+a*.008,1.-center+depth*1.25+.006*b);
        vec4 reflection=crew(mirror);
        float strength=.52*falloff*(.78+.22*a);
        color=reflection*strength+color*(1.-reflection.a*strength);
      }
    }
    vec4 boat=crew(vUv);
    gl_FragColor=boat+color*(1.-boat.a);
  }`,
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  return {
    resize(w, h, quality) {
      target.samples = quality < 1 ? 0 : Math.min(4, renderer.capabilities.maxSamples);
      const size = renderer.getDrawingBufferSize(new T.Vector2());
      target.setSize(size.x, size.y);
      uniforms.aspect.value = Math.max(1, (h * 1.36) / w);
    },
    draw(models, eye, time, red, blue, quiet) {
      uniforms.lines.value.set(red, blue);
      uniforms.time.value = time;
      uniforms.ripples.value = quiet ? 0 : 1;
      renderer.setRenderTarget(target);
      renderer.render(models, eye);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    },
  };
}
