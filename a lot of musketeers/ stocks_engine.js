window.StocksEngine = (() => {
  function fetchQuote(symbol) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: "fetch_stock", symbol }, (r) => resolve(r));
    });
  }

  function openYahooFinance(symbol) {
    chrome.runtime.sendMessage({
      action: "new_tab",
      url: `https://yahoo.com{encodeURIComponent(symbol)}`
    });
  }

  function openDDGFinance(symbol) {
    chrome.runtime.sendMessage({
      action: "new_tab",
      url: `https://duckduckgo.com{encodeURIComponent(symbol + " stock finance")}`
    });
  }

  async function run(raw) {
    const sym = window.StocksData.resolveTicker(raw);
    if (raw.toLowerCase().includes("open")) {
      openYahooFinance(sym);
      return `Opening ${sym} on Yahoo Finance.`;
    }
    const res = await fetchQuote(sym);
    if (res?.data) {
      const { price, pct, isUp } = res.data;
      return `${sym} is at $${price} per share, ${isUp ? "up" : "down"} ${Math.abs(pct)}% today on Yahoo Finance.`;
    }
    openYahooFinance(sym);
    return `Opening ${sym} on Yahoo Finance.`;
  }

  return { fetchQuote, openYahooFinance, openDDGFinance, run };
})();
