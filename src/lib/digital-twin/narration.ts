/** Browser-native, opt-in narration. One utterance per caption; no guessed phoneme timing. */
export function createNarrator(caption: HTMLElement, onState: (speaking: boolean) => void) {
  const synth = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
    ? window.speechSynthesis : undefined;
  let queue: string[] = [];
  let cursor = 0;
  let generation = 0;
  let ownsSpeech = false;
  let completed = false;
  let current: SpeechSynthesisUtterance | undefined;

  function halt(clear = true) {
    generation++;
    current = undefined;
    if (ownsSpeech) synth?.cancel();
    ownsSpeech = false;
    onState(false);
    if (clear) {
      caption.textContent = '';
      caption.hidden = true;
    }
  }

  function next() {
    const text = queue[cursor];
    if (!synth || !text) {
      completed = true;
      halt();
      return;
    }
    const token = generation;
    current = new SpeechSynthesisUtterance(text);
    current.lang = 'en';
    current.rate = 0.92;
    current.onstart = () => {
      if (token !== generation) return;
      caption.textContent = text;
      caption.hidden = false;
      onState(true);
    };
    current.onend = () => {
      if (token !== generation) return;
      ownsSpeech = false;
      cursor++;
      next();
    };
    current.onerror = () => {
      if (token !== generation) return;
      ownsSpeech = false;
      completed = true;
      halt();
    };
    ownsSpeech = true;
    synth.speak(current);
  }

  return {
    available: !!synth,
    play(script: string) {
      halt();
      const sentences = typeof Intl.Segmenter === 'function'
        ? Array.from(new Intl.Segmenter('en', { granularity: 'sentence' }).segment(script), item => item.segment)
        : script.split(/(?<=[.!?])\s+/u);
      queue = sentences.map(part => part.trim()).filter(Boolean);
      cursor = 0;
      completed = false;
      next();
    },
    pause() {
      // Cancel the current cue so paused speech cannot bleed into another chapter.
      // Resume repeats only the interrupted cue, avoiding unreliable native pause across devices.
      halt(false);
    },
    resume() {
      if (!completed && !current && queue[cursor]) next();
    },
    stop() {
      halt();
      completed = true;
      queue = [];
      cursor = 0;
    },
  };
}
