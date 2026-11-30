window.AppsEngine = (() => {
  async function run(raw, openDrawerFn) {
    const low = raw.toLowerCase();
    if (low.includes("what apps") || low.includes("connect")) {
      if (openDrawerFn) openDrawerFn();
      return "Opening connected apps. Click Connect next to any app.";
    }
    if (low.startsWith("add ") || low.includes("to my list")) {
      const clean = raw.replace(/^add\s+/i, "").replace(/\s+to my.*list$/i, "").trim();
      if (clean) {
        await window.AppsData.addNote(clean);
        return "Added " + clean + " to your saved list.";
      }
    }
    if (low.includes("did i miss") || low.includes("briefing")) {
      const st = await window.AppsData.getState();
      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: "get_tabs" }, (r) => {
          const count = r && r.count ? r.count : 1;
          resolve("It is " + now + ". You have " + count + " open tabs and " + st.notes.length + " saved notes.");
        });
      });
    }
    return "Say 'What apps can you connect to' or 'Add item to my list'.";
  }
  return { run: run };
})();
