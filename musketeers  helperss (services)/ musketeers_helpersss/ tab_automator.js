(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("tab_ctrl", async (param, raw) => {
    const low = raw.toLowerCase();
    if (low.includes("close") && typeof chrome !== "undefined" && chrome.runtime?.id) {
      chrome.runtime.sendMessage({ action: "close_tab" });
      return { speech: "Closing current tab." };
    }
    return { url: "https://duckduckgo.com", speech: "Opened a new DuckDuckGo tab." };
  });
})();
