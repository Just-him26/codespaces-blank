window.JarvisDeals = (() => {
  function searchWizard(query) {
    const q = encodeURIComponent(query || "best deals");
    chrome.runtime.sendMessage({
      action: "new_tab",
      url: `https://thedealwizard.com{q}`
    });
  }

  function searchDDG(query) {
    const q = encodeURIComponent(`${query || "tech"} best deals discount`);
    chrome.runtime.sendMessage({
      action: "new_tab",
      url: `https://duckduckgo.com{q}`
    });
  }

  function run(raw) {
    const item = raw.replace(/.*(deals?|discounts?|wizard|find|search)\s*(for|on)?/i, "").trim() || "electronics";
    if (raw.toLowerCase().includes("duckduckgo") || raw.toLowerCase().includes("ddg")) {
      searchDDG(item);
      return `Searching DuckDuckGo for ${item} deals.`;
    }
    searchWizard(item);
    return `Searching The Deal Wizard for ${item} deals.`;
  }

  function render(box) {
    box.innerHTML = `
      <div class="j-title">THE DEAL WIZARD & DUCKDUCKGO DEAL ENGINE</div>
      <div style="display:flex;gap:6px;">
        <input id="j-dl-in" class="j-input" placeholder="Product (e.g. AirPods, Laptop, GPU)..." />
        <button class="j-btn on" id="j-dl-wiz">Deal Wizard</button>
        <button class="j-btn" id="j-dl-ddg">DDG Deals</button>
      </div>
      <div style="font-size:11.5px;color:#94d8e6;">Searches live discounts on The Deal Wizard or DuckDuckGo.</div>
    `;
    document.getElementById("j-dl-wiz").onclick = () => searchWizard(document.getElementById("j-dl-in").value.trim());
    document.getElementById("j-dl-ddg").onclick = () => searchDDG(document.getElementById("j-dl-in").value.trim());
  }

  return { searchWizard, searchDDG, run, render };
})();
