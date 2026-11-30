window.JarvisServices = (() => {
  const registry = {};
  const history = [];

  function register(name, handler) {
    registry[name] = handler;
  }

  async function execute(intent, param, raw, draft) {
    if (!registry[intent]) return null;
    history.unshift({
      intent: intent,
      query: raw,
      at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    if (history.length > 30) history.pop();
    return await registry[intent](param, raw, draft);
  }

  return {
    register: register,
    execute: execute,
    getHistory: () => history.slice(),
    list: () => Object.keys(registry)
  };
})();
