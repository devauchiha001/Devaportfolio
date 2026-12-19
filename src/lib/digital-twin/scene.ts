import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { TwinState } from './machine';

interface SceneOptions {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  assetUrl: string;
  signal: AbortSignal;
  onContextLost: () => void;
}

export interface CharacterScene {
  update(state: TwinState): void;
  setSpeaking(value: boolean): void;
  replay(): void;
  dispose(): void;
}

const episode: Record<string, { x: number; yaw: number; gesture: string }> = {
  intro: { x: -0.32, yaw: 0.13, gesture: 'waveHello' },
  about: { x: 0.16, yaw: -0.3, gesture: 'explain' },
  'careerforge-ai': { x: 0.3, yaw: -0.43, gesture: 'pointLeft' },
  'smart-study-ai': { x: -0.2, yaw: 0.33, gesture: 'pointRight' },
  agentready: { x: 0.14, yaw: -0.2, gesture: 'present' },
  mistbay: { x: -0.27, yaw: 0.29, gesture: 'thinking' },
  skills: { x: 0.22, yaw: -0.34, gesture: 'pointLeft' },
  experience: { x: -0.14, yaw: 0.14, gesture: 'explain' },
  contact: { x: 0, yaw: 0, gesture: 'waveGoodbye' },
};

const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const aliases: Record<string, string[]> = {
  idle: ['idlebreathing', 'standingidle', 'relaxedstandingpose'],
  walkForward: ['walk', 'walkfwd', 'forwardwalk'],
  walkBackward: ['walkreverse', 'walkback', 'backwardwalk'],
  explain: ['explaingesture', 'talkwithhands', 'explaining'],
  waveHello: ['wave', 'hello'],
  waveGoodbye: ['goodbye', 'wavebye'],
  present: ['presentobject', 'presentation'],
  thinking: ['thinkingpose', 'think'],
  pointLeft: ['leftpoint'],
  pointRight: ['rightpoint'],
};

function disposeModel(root: THREE.Object3D) {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  const skeletons = new Set<THREE.Skeleton>();
  root.traverse(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    geometries.add(obj.geometry as THREE.BufferGeometry);
    for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
    if (obj instanceof THREE.SkinnedMesh) skeletons.add(obj.skeleton);
  });
  for (const texture of textures) { texture.dispose(); if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close(); }
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
  for (const skeleton of skeletons) skeleton.dispose();
}

export async function createCharacterScene(config: SceneOptions): Promise<CharacterScene | undefined> {
  const { stage, canvas, assetUrl, signal, onContextLost } = config;
  const url = new URL(assetUrl, location.href);
  if (url.origin !== location.origin || !url.pathname.endsWith('.glb')) throw new Error('Expected a same-origin character GLB.');
  const response = await fetch(url, { signal, redirect: 'error' });
  const limit = 24 * 1024 * 1024;
  if (!response.ok || Number(response.headers.get('content-length')) > limit) throw new Error('Character asset unavailable or over budget.');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > limit || bytes.byteLength < 20 || new DataView(bytes).getUint32(0, true) !== 0x46546c67) throw new Error('Invalid GLB header or size.');
  if (signal.aborted) return;
  const manager = new THREE.LoadingManager().setURLModifier(resource => {
    if (resource.startsWith('blob:') || resource.startsWith('data:')) return resource;
    if (new URL(resource, url).origin !== location.origin) throw new Error('External GLB dependencies are not supported.');
    return resource;
  });
  const gltf = await new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes, new URL('.', url).href);
  const model = gltf.scene;
  if (signal.aborted) { disposeModel(model); return; }
  const match = (key: string) => gltf.animations.find(clip =>
    [normalize(key), ...(aliases[key] ?? []).map(normalize)].includes(normalize(clip.name)) && clip.duration > 0 && clip.tracks.length);
  let rigged = false;
  model.traverse(node => { if (node instanceof THREE.SkinnedMesh && node.skeleton.bones.length > 2) rigged = true; });
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  if (!rigged || !['idle', 'walkForward', 'walkBackward'].every(match) || !Number.isFinite(size.y) || size.y < 0.001) {
    disposeModel(model);
    throw new Error('Character is missing the skinned mesh or core animation clips.');
  }
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (error) {
    disposeModel(model);
    throw error;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth >= 1024 ? 1.45 : 1.2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 30);
  const pivot = new THREE.Group();
  scene.add(pivot);
  const center = box.getCenter(new THREE.Vector3());
  const scale = 2.05 / size.y;
  model.scale.multiplyScalar(scale);
  model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z).multiplyScalar(scale));
  pivot.add(model);
  scene.add(new THREE.HemisphereLight(0xf5f7ff, 0x282338, 2.25));
  for (const [color, energy, pos] of [
    [0xe7d5ff, 2.9, [2, 3.5, 4]],
    [0x8b5cf6, 2.1, [-3, 2.7, -1]],
    [0x22d3ee, 1.45, [2, 1, -3]],
  ] as const) {
    const light = new THREE.DirectionalLight(color, energy);
    light.position.set(pos[0], pos[1], pos[2]);
    scene.add(light);
  }
  camera.position.set(0, 1.12, 5);

  const mixer = new THREE.AnimationMixer(model);
  let action: THREE.AnimationAction | undefined;
  let current = '';
  let playedChapter = '';
  let speaking = false;
  let state: TwinState | undefined;
  let visible = false;
  let loss = false;
  let disposed = false;
  let frame = 0;
  let previous = 0;
  let tx = 0;
  let ty = 0;
  let pointerX = 0;
  let pointerY = 0;
  let ox = 0;
  let oy = 0;
  let head: THREE.Bone | undefined;
  type Blink = { values: number[]; index: number; base: number };
  const eyes: THREE.Bone[] = [];
  const blinks: Blink[] = [];
  model.traverse(node => {
    const name = normalize(node.name);
    if (node instanceof THREE.Bone && /^(?:head|mixamorighead|defhead)$/.test(name)) head ??= node;
    if (node instanceof THREE.Bone && /^(?:mixamorig|def)?(?:eyel|eyer|lefteye|righteye)$/.test(name)) eyes.push(node);
    if (node instanceof THREE.Mesh && node.morphTargetDictionary && node.morphTargetInfluences) {
      for (const [target, index] of Object.entries(node.morphTargetDictionary)) {
        if (/^(?:blink|eyeblink)(?:left|right|l|r)?$/.test(normalize(target))) {
          blinks.push({ values: node.morphTargetInfluences, index, base: node.morphTargetInfluences[index] });
        }
      }
    }
  });
  let eyelidCycle = 0;
  let blinkAt = 2.3;
  const cleanup = new AbortController();
  const hooks = cleanup.signal;

  function setClip(key: string, once = false) {
    const clip = match(key);
    if (!clip || current === key) return;
    const next = mixer.clipAction(clip);
    const last = action;
    current = key;
    action = next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
    if (once) {
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = false;
    }
    action.play();
    if (last && last !== action) action.crossFadeFrom(last, 0.22, false);
  }

  function chooseClip() {
    if (!state || state.paused || state.skipped || state.reduced) return;
    if (state.motion === 'forward') { setClip('walkForward'); return; }
    if (state.motion === 'reverse') { setClip('walkBackward'); return; }
    const gesture = episode[state.chapter]?.gesture;
    if (!speaking && gesture && playedChapter !== state.chapter) {
      playedChapter = state.chapter;
      if (match(gesture)) { setClip(gesture, true); return; }
    }
    if (current === gesture && action?.isRunning() && !speaking) return;
    setClip('idle');
  }

  function active() { return !disposed && !loss && visible && !document.hidden && !state?.paused && !state?.skipped && !state?.reduced; }
  function tick(now: number) {
    frame = 0;
    if (!active()) return;
    const dt = previous ? Math.max(0, Math.min(0.05, (now - previous) / 1000)) : 1 / 60;
    previous = now;
    const chapter = state ? episode[state.chapter] ?? episode.intro : episode.intro;
    const moving = state?.motion === 'forward' || state?.motion === 'reverse';
    const x = chapter.x + (moving ? ((state?.progress ?? 0.5) - 0.5) * 0.46 : 0);
    pivot.position.x = THREE.MathUtils.damp(pivot.position.x, x, 5.5, dt);
    pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, chapter.yaw + (moving ? state?.motion === 'reverse' ? -0.34 : 0.34 : 0), 6.5, dt);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, chapter.x * 0.37, 3, dt);
    camera.lookAt(0, 1.08, 0);
    if (head) { head.rotation.x -= ox; head.rotation.y -= oy; }
    for (const eye of eyes) { eye.rotation.x -= ox * 0.48; eye.rotation.y -= oy * 0.48; }
    for (const blink of blinks) blink.values[blink.index] = blink.base;
    mixer.update(dt);
    pointerX = THREE.MathUtils.damp(pointerX, moving || speaking ? 0 : tx, 6, dt);
    pointerY = THREE.MathUtils.damp(pointerY, moving || speaking ? 0 : ty, 6, dt);
    ox = pointerY * 0.095;
    oy = pointerX * 0.14;
    if (head) { head.rotation.x += ox; head.rotation.y += oy; }
    for (const eye of eyes) { eye.rotation.x += ox * 0.48; eye.rotation.y += oy * 0.48; }
    eyelidCycle += dt;
    const blinkTime = (eyelidCycle - blinkAt) / 0.17;
    const close = blinkTime >= 0 && blinkTime <= 1 ? Math.sin(blinkTime * Math.PI) ** 2 : 0;
    if (blinkTime > 1) blinkAt = eyelidCycle + 2.8 + Math.random() * 2.1;
    for (const blink of blinks) {
      blink.base = blink.values[blink.index];
      blink.values[blink.index] = Math.max(blink.base, close);
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }

  function synchronize() {
    if (!active()) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    } else if (!frame) frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (disposed || loss || stage.hidden) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (visible && !document.hidden && !active()) renderer.render(scene, camera);
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    resize();
    synchronize();
  });
  intersection.observe(stage);
  const sizes = new ResizeObserver(resize);
  sizes.observe(stage);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    loss = true;
    synchronize();
    onContextLost();
  }, { signal: hooks });
  document.addEventListener('visibilitychange', synchronize, { signal: hooks });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !active()) return;
    tx = THREE.MathUtils.clamp((e.clientX / innerWidth - 0.5) * 2, -1, 1);
    ty = THREE.MathUtils.clamp((e.clientY / innerHeight - 0.5) * 2, -1, 1);
  }, { passive: true, signal: hooks });
  document.documentElement.addEventListener('pointerleave', () => { tx = 0; ty = 0; }, { signal: hooks });
  mixer.addEventListener('finished', ({ action: ended }) => { if (ended === action) setClip('idle'); });
  setClip('idle');

  return {
    update(value) {
      if (state?.chapter !== value.chapter) playedChapter = '';
      state = value;
      chooseClip();
      synchronize();
    },
    setSpeaking(value) { speaking = value; chooseClip(); },
    replay() { playedChapter = ''; current = ''; chooseClip(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      synchronize();
      cleanup.abort();
      sizes.disconnect();
      intersection.disconnect();
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      scene.clear();
      disposeModel(model);
      renderer.dispose();
    },
  };
}
