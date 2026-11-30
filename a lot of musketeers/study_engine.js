window.StudyEngine = (() => {
  function askAI(prompt, system) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { action: "ask_ai", prompt, context: window.StudyData.scrapePage(), system },
        (r) => resolve(r?.reply || r?.error || "Analysis unavailable.")
      );
    });
  }

  async function run(raw) {
    const low = raw.toLowerCase();
    if (low.includes("resume")) {
      return await askAI(
        "Critique this resume and list 2 specific metrics or numbers I should add.",
        "You are J.A.R.V.I.S., a career strategist. Be direct and practical."
      );
    }
    if (low.includes("quiz") || low.includes("memorize")) {
      const reply = await askAI(
        "Create 2 short practice questions with answers based on this page.",
        "You are J.A.R.V.I.S., an academic tutor. Format as Q1, Q2, and Answers."
      );
      await window.StudyData.saveCard(document.title.slice(0, 40), reply);
      return reply;
    }
    return await askAI(
      "Summarize the key takeaways of this page in 3 crisp sentences.",
      "You are J.A.R.V.I.S. Summarize the provided page clearly."
    );
  }

  return { askAI, run };
})();
