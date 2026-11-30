(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("timezone_check", async (param, raw) => {
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return {
      aiPrompt: "Local time is " + now + ". Answer this time zone or scheduling question in 1 crisp sentence: " + raw,
      aiContext: ""
    };
  });
})();
