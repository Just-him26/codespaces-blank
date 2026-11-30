window.FocusEngine = (() => {
  let interval = null;

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return m + ":" + s;
  }

  function start(onTick) {
    if (window.FocusData.isRunning()) return;
    window.FocusData.setRunning(true);
    interval = setInterval(async () => {
      const next = window.FocusData.getSeconds() - 1;
      if (next <= 0) {
        stop();
        window.FocusData.setSeconds(1500);
        const total = await window.FocusData.incrementSessions();
        window.JarvisSpeak("Focus session complete! Total sessions completed: " + total + ".");
      } else {
        window.FocusData.setSeconds(next);
      }
      if (onTick) onTick(formatTime(window.FocusData.getSeconds()));
    }, 1000);
  }

  function stop() {
    window.FocusData.setRunning(false);
    clearInterval(interval);
  }

  function reset(mins) {
    stop();
    window.FocusData.setSeconds((mins || 25) * 60);
  }

  function run(raw) {
    const m = raw.match(/(\d+)\s*min/i);
    if (raw.toLowerCase().includes("stop") || raw.toLowerCase().includes("pause")) {
      stop();
      return "Focus timer paused.";
    }
    const mins = m && m.at(1) ? parseInt(m.at(1), 10) : 25;
    reset(mins);
    start();
    return "Started a " + mins + "-minute deep focus timer.";
  }

  return { formatTime: formatTime, start: start, stop: stop, reset: reset, run: run };
})();
