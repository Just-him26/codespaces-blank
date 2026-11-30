window.StudyData = (() => {
  function scrapePage() {
    const title = document.title || "Active Tab";
    const text = (document.body?.innerText || "").replace(/\s+/g, " ").slice(0, 3500);
    return `Title: ${title} | Text: ${text}`;
  }

  async function saveCard(question, answer) {
    const d = await chrome.storage.local.get(["j_cards"]);
    const cards = d.j_cards || [];
    cards.unshift({ q: question, a: answer, page: document.title.slice(0, 30) });
    await chrome.storage.local.set({ j_cards: cards.slice(0, 20) });
  }

  async function getCards() {
    const d = await chrome.storage.local.get(["j_cards"]);
    return d.j_cards || [];
  }

  return { scrapePage, saveCard, getCards };
})();
