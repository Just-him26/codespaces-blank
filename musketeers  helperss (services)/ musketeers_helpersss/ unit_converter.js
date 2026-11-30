(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("unit_convert", async (param, raw) => {
    return {
      aiPrompt: "Calculate this exact unit, measurement, or currency conversion in 1 crisp sentence: " + raw,
      aiContext: ""
    };
  });
})();
