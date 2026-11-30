window.StudyUI = (() => {
  async function render(box) {
    const cards = await window.StudyData.getCards();
    box.innerHTML = `
      <div class="j-title">STUDY SUITE & PAGE INTELLIGENCE</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="j-btn on" id="j-st-sum">Summarize Page</button>
        <button class="j-btn on" id="j-st-qz">Quiz Me</button>
        <button class="j-btn on" id="j-st-res">Resume Check</button>
      </div>
      <div class="j-stack">
        ${cards.map((c) => `<div class="j-row"><span><strong>${c.q}:</strong> ${c.a.slice(0, 75)}...</span></div>`).join("") || "<span style='font-size:12px;opacity:0.6;'>No saved study quizzes yet.</span>"}
      </div>
    `;

    document.getElementById("j-st-sum").onclick = async () => {
      window.JarvisSpeak("Scanning page...", 0);
      window.JarvisSpeak(await window.StudyEngine.run("summarize"), 10000);
    };
    document.getElementById("j-st-qz").onclick = async () => {
      window.JarvisSpeak("Building practice questions...", 0);
      window.JarvisSpeak(await window.StudyEngine.run("quiz"), 12000);
    };
    document.getElementById("j-st-res").onclick = async () => {
      window.JarvisSpeak("Reviewing resume metrics...", 0);
      window.JarvisSpeak(await window.StudyEngine.run("resume"), 10000);
    };
  }
  return { render };
})();
