(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("universal_any", async (param, raw) => {
    const ctx = window.StudyData ? window.StudyData.scrapePage().slice(0, 1200) : document.title;
    return {
      aiPrompt: "Fulfill ANY request the user asks—whether life advice, trivia, planning, math, or step-by-step instructions—clearly and concisely: " + raw,
      aiContext: ctx
    };
  });
})();
