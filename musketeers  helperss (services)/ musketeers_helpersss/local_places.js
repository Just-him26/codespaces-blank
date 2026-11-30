(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("local_search", async (param, raw) => {
    const q = param || raw;
    const ddg = new URL("https://duckduckgo.com");
    ddg.searchParams.set("q", q);
    ddg.searchParams.set("iaxm", "maps");
    return {
      url: ddg.toString(),
      speech: "Searching local spots for " + q + " on DuckDuckGo Maps."
    };
  });
})();
