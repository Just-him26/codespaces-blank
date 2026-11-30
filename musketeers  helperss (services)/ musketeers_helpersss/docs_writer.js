(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("doc_draft", async (param, raw, draft) => {
    const docsOk = window.AppsData ? await window.AppsData.isConnected("docs") : false;
    const wordOk = window.AppsData ? await window.AppsData.isConnected("word") : false;
    const notionOk = window.AppsData ? await window.AppsData.isConnected("notion") : false;

    if (!docsOk && !wordOk && !notionOk) {
      return {
        customRender: window.JarvisAppOptimizer?.renderOptimizerCard,
        speech: "Please connect Google Docs, Microsoft Word, or Notion first so I can save your notes."
      };
    }

    let label = "GOOGLE DOCS";
    let url = "https://google.com";
    if (wordOk && !docsOk) {
      label = "MICROSOFT WORD";
      url = "https://office.com";
    } else if (notionOk && !docsOk && !wordOk) {
      label = "NOTION WORKSPACE";
      url = "https://notion.so";
    }

    const content = (draft || param || raw).trim();
    return {
      cardTitle: label + " — DOCUMENT READY",
      cardText: content,
      openUrl: url,
      openLabel: "Open " + label,
      speech: "I drafted that document for " + label + ". Please review."
    };
  });
})();
