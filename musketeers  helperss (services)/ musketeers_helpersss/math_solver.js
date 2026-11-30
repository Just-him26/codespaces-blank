(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("math_solve", async (param, raw) => {
    const ctx = window.StudyData ? window.StudyData.scrapePage().slice(0, 1600) : document.title;
    return {
      aiPrompt: "You are an elite mathematics and science tutor. Explain how to solve the calculus, algebra, or physics problem shown on this page or asked by the user. State the key trick or substitution first, then give the clean step-by-step solution in 3 concise sentences: " + raw,
      aiContext: ctx
    };
  });
})();
