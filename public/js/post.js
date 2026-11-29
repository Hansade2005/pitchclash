// Post-processing for every frame (races, split-screen, garage and talk scenes).
// scene drawn to the screen as usual -> copied into a texture -> grade pass (bloom add, highlight roll-off, contrast, saturation, vignette) -> three.js FXAA pass -> screen.
// Tiers: low = grade + FXAA only; medium = + quarter-resolution bloom; high = stronger bloom.
import * as THREE from 'three';
import { FXAAShader } from '../vendor/jsm/shaders/FXAAShader.js';

const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BRIGHT = `uniform sampler2D tSrc; uniform float threshold; varying vec2 vUv;
  void main() { vec3 c = texture2D(tSrc, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(threshold, threshold + 0.35, l), 1.0); }`;
const BLUR = `uniform sampler2D tSrc; uniform vec2 dir; varying vec2 vUv;
  void main() { vec3 s = texture2D(tSrc, vUv).rgb * 0.227;
    s += (texture2D(tSrc, vUv + dir * 1.385).rgb + texture2D(tSrc, vUv - dir * 1.385).rgb) * 0.316;
    s += (texture2D(tSrc, vUv + dir * 3.231).rgb + texture2D(tSrc, vUv - dir * 3.231).rgb) * 0.070;
    gl_FragColor = vec4(s, 1.0); }`;
const GRADE = `uniform sampler2D tScene; uniform sampler2D tBloom; uniform float bloom, exposure, contrast, saturation, vignette, lift; uniform vec3 tint; varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tScene, vUv).rgb * exposure;
    c += texture2D(tBloom, vUv).rgb * bloom;
    c = c / (1.0 + max(c - 0.85, 0.0) * 0.6);                // soft highlight roll-off instead of hard clipping
    c = clamp(c, 0.0, 1.0) * tint;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, saturation);
    c = (c - 0.5) * contrast + 0.5 + lift;
    vec2 q = vUv - 0.5; c *= 1.0 - vignette * dot(q, q) * 1.6;
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  }`;

export class Post {
  constructor(renderer, tier = 'medium') {
    this.r = renderer; this.tier = tier; this.enabled = true; this.w = 0; this.h = 0;
    this.fb = null;   // FramebufferTexture: the finished frame, copied from the screen (keeps the game's own blending and colour exactly)
    this.rtGrade = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, type: THREE.UnsignedByteType });
    this.bloomOn = tier !== 'low';
    if (this.bloomOn) { const b = { depthBuffer: false, type: THREE.UnsignedByteType }; this.rtA = new THREE.WebGLRenderTarget(1, 1, b); this.rtB = new THREE.WebGLRenderTarget(1, 1, b); }
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
    this.mBright = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BRIGHT, uniforms: { tSrc: { value: null }, threshold: { value: 0.72 } }, depthTest: false, depthWrite: false });
    this.mBlur = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BLUR, uniforms: { tSrc: { value: null }, dir: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
    this.mGrade = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GRADE, depthTest: false, depthWrite: false, uniforms: {
      tScene: { value: null }, tBloom: { value: black }, bloom: { value: 0 }, exposure: { value: 1.0 }, contrast: { value: 1.06 }, saturation: { value: 1.1 }, vignette: { value: 0.55 }, lift: { value: -0.012 }, tint: { value: new THREE.Vector3(1, 1, 1) } } });
    this.mFXAA = new THREE.ShaderMaterial({ ...FXAAShader, uniforms: THREE.UniformsUtils.clone(FXAAShader.uniforms), depthTest: false, depthWrite: false });
    this.mFXAA.uniforms.tDiffuse.value = this.rtGrade.texture;
    this.look();
  }
  // per-scene look: night scenes get more glow, day scenes a touch more contrast
  look(o = {}) {
    const u = this.mGrade.uniforms, hi = this.tier === 'high';
    u.bloom.value = this.bloomOn ? (o.night ? (hi ? 0.6 : 0.45) : (hi ? 0.32 : 0.24)) : 0;
    this.mBright.uniforms.threshold.value = o.night ? 0.8 : 0.86;
    u.contrast.value = o.night ? 1.08 : 1.06; u.saturation.value = o.saturation ?? (o.night ? 1.14 : 1.1);
    u.vignette.value = o.vignette ?? 0.55; u.exposure.value = o.exposure ?? 1.0; const t = o.tint || [1, 1, 1]; u.tint.value.set(t[0], t[1], t[2]);
  }
  setSize() {
    const v = this.r.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(1, v.x), h = Math.max(1, v.y);
    if (w === this.w && h === this.h) return; this.w = w; this.h = h;
    if (this.fb) this.fb.dispose(); this.fb = new THREE.FramebufferTexture(w, h); this.mGrade.uniforms.tScene.value = this.fb; this.rtGrade.setSize(w, h); this.mFXAA.uniforms.resolution.value.set(1 / w, 1 / h);
    if (this.bloomOn) { const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2); this.rtA.setSize(bw, bh); this.rtB.setSize(bw, bh); this.bw = bw; this.bh = bh; }
  }
  begin() { if (this.enabled) this.setSize(); }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.setScissorTest(false); if (target) this.r.setViewport(0, 0, target.width / this.r.getPixelRatio(), target.height / this.r.getPixelRatio()); else this.r.setViewport(0, 0, this.w / this.r.getPixelRatio(), this.h / this.r.getPixelRatio()); this.r.render(this.scene, this.cam); }
  end() {
    if (!this.enabled) return; const r = this.r, auto = r.autoClear; r.autoClear = true;
    r.setRenderTarget(null); r.copyFramebufferToTexture(this.fb, new THREE.Vector2(0, 0));
    if (this.bloomOn && this.mGrade.uniforms.bloom.value > 0) {
      this.mBright.uniforms.tSrc.value = this.fb; this.pass(this.mBright, this.rtA);
      this.mBlur.uniforms.tSrc.value = this.rtA.texture; this.mBlur.uniforms.dir.value.set(1 / this.bw, 0); this.pass(this.mBlur, this.rtB);
      this.mBlur.uniforms.tSrc.value = this.rtB.texture; this.mBlur.uniforms.dir.value.set(0, 1 / this.bh); this.pass(this.mBlur, this.rtA);
      this.mGrade.uniforms.tBloom.value = this.rtA.texture;
    }
    this.pass(this.mGrade, this.rtGrade);
    this.pass(this.mFXAA, null);
    r.autoClear = auto;
  }
}
