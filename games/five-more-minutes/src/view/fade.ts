import * as THREE from 'three';
/** View-space position of Solomiia, shared by every material that may hide her. */
export const fadeUniforms = { uHero: { value: new THREE.Vector3(0, 0, -8) }, uFade: { value: 1 } };
/** Dissolves the part of a mesh that sits between the camera and Solomiia. Works per pixel, so it also works for instances. */
export function fadeable<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, fadeUniforms);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHero; uniform float uFade;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { vec3 fp = -vViewPosition; float ahead = smoothstep(0.35, 1.0, fp.z - uHero.z);
        float ring = length(fp.xy / -fp.z - uHero.xy / -uHero.z); float k = ahead * (1.0 - smoothstep(0.13, 0.23, ring)) * uFade;
        float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (k * 0.86 > n) discard; }`);
  };
  m.customProgramCacheKey = () => 'fade'; return m;
}
