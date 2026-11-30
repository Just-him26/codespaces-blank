(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("price_check", async (param, raw) => {
    const ctx = window.StudyData ? window.StudyData.scrapePage().slice(0, 1600) : document.title;
    return {
      aiPrompt: "You are an expert consumer hardware and deal analyst. Inspect the product name, specs, and listed price on this page and give a direct Buy or Skip verdict in 2 sentences: " + raw,
      aiContext: ctx
    };
  });
})();
