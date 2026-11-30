(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("ddg_search", async (param, raw) => {
    const low = raw.toLowerCase();
    const q = param || raw.replace(/^(search|look up|find|duckduckgo)\s+/i, "").trim();
    const ddg = new URL("https://duckduckgo.com");
    ddg.searchParams.set("q", q);
    if (low.includes("image") || low.includes("photo")) { ddg.searchParams.set("iax", "images"); ddg.searchParams.set("ia", "images"); }
    else if (low.includes("video")) { ddg.searchParams.set("iax", "videos"); ddg.searchParams.set("ia", "videos"); }
    return { url: ddg.toString(), speech: "Searching DuckDuckGo for " + q + "." };
  });
})();
