(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("clipboard_edit", async (param, raw) => {
    let clip = "";
    try { clip = await navigator.clipboard.readText(); } catch { clip = ""; }
    return {
      aiPrompt: "Rewrite, polish, or summarize this text per user instruction (" + raw + "): " + (clip || param),
      aiContext: document.title
    };
  });
})();
