(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("calendar_add", async (param, raw) => {
    const ok = window.AppsData ? await window.AppsData.isConnected("calendar") : false;
    if (!ok) {
      return {
        customRender: window.JarvisAppOptimizer?.renderOptimizerCard,
        speech: "Please connect Google Calendar first so I can update your schedule. Click Connect next to Google Calendar below."
      };
    }

    const title = (param || raw).trim();
    await window.AppsData.addEvent(title, "Scheduled");
    const u = new URL("https://google.com");
    u.searchParams.set("action", "TEMPLATE");
    u.searchParams.set("text", title);
    u.searchParams.set("details", "Scheduled via J.A.R.V.I.S. VoiceOS");

    return { url: u.toString(), speech: "Added " + title + " to your schedule and opened Google Calendar." };
  });

  window.JarvisServices.register("calendar_remove", async (param, raw) => {
    const ok = window.AppsData ? await window.AppsData.isConnected("calendar") : false;
    if (!ok) {
      return {
        customRender: window.JarvisAppOptimizer?.renderOptimizerCard,
        speech: "Please connect Google Calendar first."
      };
    }

    const kw = (param || raw).trim();
    await window.AppsData.removeEvent(kw);
    return { url: "https://google.com", speech: "Removed " + kw + " from your queue and opened Google Calendar." };
  });
})();
