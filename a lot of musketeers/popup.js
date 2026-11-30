document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(["geminiKey", "jarvis_api_key", "fishKey", "fishModelId", "honorific"], (r) => {
    const key = r.geminiKey || r.jarvis_api_key || "";
    if (key && document.getElementById("geminiKey")) document.getElementById("geminiKey").value = key;
    if (r.fishKey && document.getElementById("fishKey")) document.getElementById("fishKey").value = r.fishKey;
    if (r.fishModelId && document.getElementById("fishModelId")) document.getElementById("fishModelId").value = r.fishModelId;
    if (r.honorific && document.getElementById("honorific")) document.getElementById("honorific").value = r.honorific;
  });

  const saveBtn = document.getElementById("save");
  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      const gKey = (document.getElementById("geminiKey")?.value || "").trim();
      const fKey = (document.getElementById("fishKey")?.value || "").trim();
      const fModel = (document.getElementById("fishModelId")?.value || "").trim();
      const title = document.getElementById("honorific")?.value || "Sir";

      await chrome.storage.local.set({
        geminiKey: gKey,
        jarvis_api_key: gKey,
        fishKey: fKey,
        fishModelId: fModel,
        honorific: title
      });

      const msgEl = document.getElementById("msg");
      if (msgEl) msgEl.textContent = "Saved! Launching HUD...";

      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const activeTab = tabs && tabs.length > 0 ? tabs.at(0) : null;
      if (activeTab && activeTab.id) {
        chrome.tabs.sendMessage(activeTab.id, { action: "toggle_hud" }, () => {
          if (chrome.runtime.lastError && msgEl) {
            msgEl.textContent = "Saved! Open any website (like DuckDuckGo) and press Alt+J.";
          }
        });
      }
    });
  }
});
