window.FocusData = (() => {
  let secondsLeft = 1500;
  let isRunning = false;

  async function incrementSessions() {
    const d = await chrome.storage.local.get(["j_sessions"]);
    const count = (d.j_sessions || 0) + 1;
    await chrome.storage.local.set({ j_sessions: count });
    return count;
  }

  async function getSessions() {
    const d = await chrome.storage.local.get(["j_sessions"]);
    return d.j_sessions || 0;
  }

  return {
    getSeconds: () => secondsLeft,
    setSeconds: (s) => { secondsLeft = s; },
    isRunning: () => isRunning,
    setRunning: (v) => { isRunning = v; },
    incrementSessions: incrementSessions,
    getSessions: getSessions
  };
})();
