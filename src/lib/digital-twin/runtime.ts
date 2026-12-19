import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initialState, pickChapter, transition, type TwinAction } from './machine';
import { createNarrator } from './narration';
import type { CharacterScene } from './scene';

gsap.registerPlugin(ScrollTrigger);

export function mountDigitalTwin(host: HTMLElement) {
  const query = <T extends HTMLElement>(selector: string) => host.querySelector<T>(selector);
  const caption = query<HTMLElement>('[data-twin-caption]');
  const controls = query<HTMLElement>('.twin-controls');
  const status = query<HTMLElement>('[data-twin-status]');
  const stage = query<HTMLElement>('[data-twin-stage]');
  const canvas = query<HTMLCanvasElement>('[data-twin-canvas]');
  const enable = query<HTMLButtonElement>('[data-twin-enable]');
  const pause = query<HTMLButtonElement>('[data-twin-pause]');
  const mute = query<HTMLButtonElement>('[data-twin-mute]');
  const replay = query<HTMLButtonElement>('[data-twin-replay]');
  const skip = query<HTMLButtonElement>('[data-twin-skip]');
  if (!caption || !controls || !status || !stage || !canvas || !enable || !pause || !mute || !replay) return;
  const entries = [...document.querySelectorAll<HTMLElement>('[data-twin-chapter]')]
    .map(el => ({ el, name: el.dataset.twinChapter?.trim() || el.id, script:
      el.dataset.twinNarration?.trim() || el.querySelector('[data-twin-script]')?.textContent?.trim() || '' }))
    .filter(entry => entry.name);
  if (!entries.length) return;
  const first = entries.find(entry => entry.name === 'intro') ?? entries[0];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 767px)');
  const assetUrl = host.dataset.assetUrl?.trim();
  let state = initialState(first.name, reduced.matches);
  let scene: CharacterScene | undefined;
  let sceneLoad: AbortController | undefined;
  let graphicsFailed = false;
  let disposed = false;
  let speaking = false;
  let dockVisible = true;
  let spokenChapter = '';
  let settled: ReturnType<typeof setTimeout> | undefined;
  let queuedNarration: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let oldY = window.scrollY;
  const events = new AbortController();
  const signal = events.signal;
  const quiet = () => !state.narration || state.muted || state.paused || document.hidden;
  const narrator = createNarrator(caption, value => {
    speaking = value;
    host.dataset.narrating = String(value);
    scene?.setSpeaking(value);
  });

  function configure(button: HTMLButtonElement, text: string, pressed: boolean) {
    if (button.textContent !== text) button.textContent = text;
    if (button.getAttribute('aria-pressed') !== String(pressed)) button.setAttribute('aria-pressed', String(pressed));
  }

  function apply(action: TwinAction) {
    state = transition(state, action);
    host.dataset.chapter = state.chapter;
    host.dataset.motion = state.motion;
    host.dataset.paused = String(state.paused);
    host.dataset.skipped = String(state.skipped);
    host.dataset.reduced = String(state.reduced);
    host.dataset.narrationEnabled = String(state.narration);
    controls!.toggleAttribute('data-floating', state.narration && !dockVisible);
    configure(enable!, state.narration ? 'Stop narration' : narrator.available ? 'Enable narration' : 'Narration unavailable', state.narration);
    configure(pause!, state.paused ? 'Resume guide' : 'Pause guide', state.paused);
    configure(mute!, state.muted ? 'Unmute narration' : 'Mute narration', state.muted);
    if (skip) configure(skip, state.skipped ? 'Restore character' : 'Skip character', state.skipped);
    pause!.disabled = !state.narration && !scene;
    mute!.disabled = !state.narration;
    scene?.update(state);
  }

  function stopSpeech() {
    clearTimeout(queuedNarration);
    narrator.stop();
    spokenChapter = '';
  }

  function startSpeech(name = state.chapter) {
    clearTimeout(queuedNarration);
    if (quiet()) return;
    const script = entries.find(entry => entry.name === name)?.script;
    if (!script) return;
    spokenChapter = name;
    narrator.play(script);
  }

  function scan() {
    frame = 0;
    const last = state.chapter;
    const y = scrollY;
    const difference = y - oldY;
    oldY = y;
    const direction = difference > 1 ? 1 : difference < -1 ? -1 : 0;
    const at = pickChapter(entries.map(({ el, name }) => {
      const { top, bottom } = el.getBoundingClientRect();
      return { name, top, bottom };
    }), innerHeight);
    apply({ type: 'scroll', chapter: at.name, progress: at.progress, direction });
    clearTimeout(settled);
    if (direction) settled = setTimeout(() => apply({ type: 'settle' }), 145);
    if (last !== at.name) {
      stopSpeech();
      if (!quiet()) queuedNarration = setTimeout(() => startSpeech(), 240);
    }
  }

  function requestScan() { if (!frame && !disposed) frame = requestAnimationFrame(scan); }

  function statusText(stateName: string, message: string) {
    host.dataset.assetState = stateName;
    status!.textContent = message;
  }

  function characterPermitted() {
    return !!assetUrl && !graphicsFailed && !state.reduced && !compact.matches && !state.skipped && !disposed;
  }

  async function reconcileScene() {
    if (!characterPermitted()) {
      sceneLoad?.abort();
      sceneLoad = undefined;
      scene?.dispose();
      scene = undefined;
      stage!.hidden = true;
      if (graphicsFailed || disposed) return;
      if (state.skipped) {
        statusText(assetUrl ? 'skipped' : 'missing', 'Character skipped. You can still read and listen.');
      } else if (!assetUrl) {
        statusText('missing', 'Character preview unavailable. Read the chapters or enable narration.');
      } else {
        statusText('simplified', 'Simplified guide. Read the chapters or enable narration.');
      }
      return;
    }
    if (scene || sceneLoad) return;
    const loading = new AbortController();
    sceneLoad = loading;
    statusText('loading', 'Loading character… The chapters are ready to read.');
    try {
      const { createCharacterScene } = await import('./scene');
      if (loading.signal.aborted || !characterPermitted()) return;
      const next = await createCharacterScene({
        stage: stage!, canvas: canvas!, assetUrl: assetUrl!, signal: loading.signal,
        onContextLost: () => {
          graphicsFailed = true;
          scene?.dispose();
          scene = undefined;
          stage!.hidden = true;
          statusText('fallback', '3D graphics stopped. All chapters and narration are still available.');
          pause!.disabled = !state.narration;
        },
      });
      if (!next) return;
      if (loading.signal.aborted || !characterPermitted()) { next.dispose(); return; }
      scene = next;
      stage!.hidden = false;
      scene.update(state);
      scene.setSpeaking(speaking);
      pause!.disabled = false;
      statusText('ready', 'Character guide ready. Narration is optional.');
    } catch {
      if (!loading.signal.aborted) {
        graphicsFailed = true;
        stage!.hidden = true;
        statusText('fallback', '3D preview unavailable. All chapters and narration are still available.');
      }
    } finally {
      if (sceneLoad === loading) sceneLoad = undefined;
    }
  }

  controls.hidden = false;
  const dockVisibility = new IntersectionObserver(([entry]) => {
    dockVisible = !!entry?.isIntersecting;
    controls.toggleAttribute('data-floating', state.narration && !dockVisible);
  }, { threshold: 0.15 });
  dockVisibility.observe(host);
  enable.disabled = !narrator.available;
  if (!narrator.available) enable.textContent = 'Narration unavailable';
  replay.disabled = false;
  host.dataset.narrating = 'false';
  // No pin or scroll interception: native landmarks and scrolling remain usable.
  const scrollDirector = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: requestScan, onRefresh: requestScan });
  addEventListener('scroll', requestScan, { passive: true, signal });
  addEventListener('resize', requestScan, { passive: true, signal });
  const simplify = () => {
    apply({ type: 'reduced', value: reduced.matches });
    void reconcileScene();
  };
  compact.addEventListener('change', simplify, { signal });
  reduced.addEventListener('change', simplify, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(queuedNarration);
      if (state.narration && !state.paused) apply({ type: 'pause' });
      narrator.pause();
      caption.hidden = true;
    }
    // The Resume guide control leaves the decision to the visitor on return.
  }, { signal });
  enable.addEventListener('click', () => {
    if (!narrator.available) return;
    apply({ type: 'narration' });
    if (!state.narration) stopSpeech();
    else {
      if (state.paused) apply({ type: 'pause' });
      startSpeech();
    }
  }, { signal });
  pause.addEventListener('click', () => {
    apply({ type: 'pause' });
    clearTimeout(queuedNarration);
    if (state.paused) narrator.pause();
    else if (!quiet() && spokenChapter === state.chapter) narrator.resume();
    else startSpeech();
  }, { signal });
  mute.addEventListener('click', () => {
    apply({ type: 'mute' });
    if (state.muted) stopSpeech();
    else startSpeech();
  }, { signal });
  replay.addEventListener('click', () => {
    first.el.scrollIntoView({ behavior: 'instant', block: 'start' });
    scan();
    if (state.paused) apply({ type: 'pause' });
    stopSpeech();
    if (state.narration && !state.muted) startSpeech(first.name);
    scene?.replay();
  }, { signal });
  skip?.addEventListener('click', () => {
    apply({ type: 'skip' });
    void reconcileScene();
  }, { signal });
  addEventListener('pagehide', event => {
    if (event.persisted) {
      if (state.narration && !state.paused) apply({ type: 'pause' });
      narrator.pause();
      caption.hidden = true;
      return;
    }
    stopSpeech();
    disposed = true;
    events.abort();
    scrollDirector.kill();
    dockVisibility.disconnect();
    sceneLoad?.abort();
    scene?.dispose();
    clearTimeout(settled);
    cancelAnimationFrame(frame);
  }, { signal });
  scan();
  void reconcileScene();
}
