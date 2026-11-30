window.StocksUI = (() => {
  async function render(box) {
    const list = await window.StocksData.getWatchlist();
    box.innerHTML = `
      <div class="j-title">YAHOO & DUCKDUCKGO FINANCE WATCHLIST</div>
      <div style="display:flex;gap:6px;">
        <input id="j-st-in" class="j-input" placeholder="Ticker (e.g. NVDA)..." />
        <button class="j-btn on" id="j-st-add">Add</button>
      </div>
      <div id="j-st-list" class="j-stack">Loading live Yahoo Finance quotes...</div>
    `;

    document.getElementById("j-st-add").onclick = async () => {
      const v = document.getElementById("j-st-in").value.trim().toUpperCase();
      if (v && !list.includes(v)) {
        list.push(v);
        await window.StocksData.saveWatchlist(list);
        render(box);
      }
    };

    const el = document.getElementById("j-st-list");
    el.innerHTML = "";
    for (const sym of list) {
      const res = await window.StocksEngine.fetchQuote(sym);
      const row = document.createElement("div");
      row.className = "j-row";
      const info = res?.data
        ? `<span style="color:${res.data.isUp ? "#4ade80" : "#f87171"}">$${res.data.price} (${res.data.isUp ? "+" : ""}${res.data.pct}%)</span>`
        : `<span>Quote N/A</span>`;
      row.innerHTML = `
        <strong>${sym}</strong> ${info}
        <div style="display:flex;gap:4px;">
          <button class="j-btn" data-yf="${sym}">Yahoo</button>
          <button class="j-btn" data-ddg="${sym}">DDG</button>
          <button class="j-btn" data-del="${sym}">✕</button>
        </div>
      `;
      el.appendChild(row);
    }

    el.querySelectorAll("[data-yf]").forEach((b) => b.onclick = () => window.StocksEngine.openYahooFinance(b.dataset.yf));
    el.querySelectorAll("[data-ddg]").forEach((b) => b.onclick = () => window.StocksEngine.openDDGFinance(b.dataset.ddg));
    el.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
      await window.StocksData.saveWatchlist(list.filter((s) => s !== b.dataset.del));
      render(box);
    });
  }
  return { render };
})();
