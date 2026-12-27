import { T } from './art'
import { save } from './progression'

// Reproject the visible surface into the previous camera, then integrate
// along the resulting screen-space velocity. Cut between shots without smearing.
function createPass() {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
    samples: 2,
  })
  const uniforms = {
    colorMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    previous: { value: new T.Matrix4() },
    inverseVP: { value: new T.Matrix4() },
    shutter: { value: 0 },
    focus: { value: new T.Vector2(0.5, 0.5) },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    varying vec2 coords;
    void main(){
     coords=uv;
     gl_Position=vec4(position.xy,0.,1.);
    }`,
    fragmentShader: `
   uniform sampler2D colorMap,depthMap;
   uniform mat4 previous,inverseVP;
   uniform float shutter;
   uniform vec2 focus;
   varying vec2 coords;
   void main(){
    float depth=texture2D(depthMap,coords).x;
    vec4 pos=inverseVP*vec4(coords*2.-1.,depth*2.-1.,1.);
    vec4 prev=previous*pos;
    vec2 delta=(coords-.5-.5*prev.xy/max(.001,prev.w))*shutter;
    delta*=smoothstep(.10,.48,length(coords-focus));
    delta/=max(1.,length(delta)/.034);
    vec3 pixels=texture2D(colorMap,coords).rgb*2.;
    for(int i=1;i<=8;i++){
     pixels+=texture2D(colorMap,coords+delta*(float(i)/8.-.37)).rgb;
    }
    gl_FragColor=vec4(pixels*.1,1.);
    #include <colorspace_fragment>
   }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  const screen = new T.Scene()
  screen.add(quad)
  return { target, uniforms, screen, cam: new T.Camera(), size: new T.Vector2(), vp: new T.Matrix4() }
}
let pass
export function renderWorld(g, dt) {
  const { renderer, camera, scene } = g
  const shot = g.film?.shot ?? (g.phase === 'drive' ? 'driving' : null)
  if (!shot || !save.motionBlur || g.reduced) {
    if (pass) pass.last = null
    renderer.render(scene, camera)
    return
  }
  const p = (pass ??= createPass())
  const u = p.uniforms
  renderer.getDrawingBufferSize(p.size)
  p.target.setSize(p.size.x, p.size.y)
  camera.updateMatrixWorld()
  p.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  u.inverseVP.value.copy(p.vp).invert()
  u.shutter.value = p.last === shot && dt > 0 ? Math.min(2.1, 0.028 / dt) : 0
  u.focus.value.set(0.5, shot === 'driving' ? 0.42 : 0.5)
  renderer.setRenderTarget(p.target)
  renderer.render(scene, camera)
  renderer.setRenderTarget(null)
  renderer.render(p.screen, p.cam)
  u.previous.value.copy(p.vp)
  p.last = shot
}
