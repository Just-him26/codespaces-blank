window.StocksData = (() => {
  const MAP = {
    nvidia: "NVDA", apple: "AAPL", tesla: "TSLA",
    microsoft: "MSFT", google: "GOOGL", amazon: "AMZN",
    meta: "META", amd: "AMD", bitcoin: "BTC-USD"
  };

  async function getWatchlist() {
    const d = await chrome.storage.local.get(["j_watchlist"]);
    return d.j_watchlist || ["NVDA", "AAPL", "TSLA"];
  }

  async function saveWatchlist(list) {
    await chrome.storage.local.set({ j_watchlist: list });
  }

  function resolveTicker(text) {
    const low = text.toLowerCase();
    for (const [k, v] of Object.entries(MAP)) {
      if (low.includes(k)) return v;
    }
    const skip = new Set(["WHAT", "IS", "THE", "STOCK", "PRICE", "AT", "CHECK", "YAHOO", "FINANCE"]);
    const words = text.toUpperCase().match(/\b[A-Z]{1,5}\b/g) || [];
    return words.find((w) => !skip.has(w)) || "NVDA";
  }

  return { getWatchlist, saveWatchlist, resolveTicker };
})();
