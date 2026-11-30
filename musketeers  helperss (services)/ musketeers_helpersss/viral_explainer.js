(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("viral_explain", async (param, raw) => {
    const ctx = window.StudyData ? window.StudyData.scrapePage().slice(0, 1600) : document.title;
    return {
      aiPrompt: "Explain what is happening on this page, why it is trending or going viral, and the key context in 3 crisp sentences: " + raw,
      aiContext: ctx
    };
  });
})();
