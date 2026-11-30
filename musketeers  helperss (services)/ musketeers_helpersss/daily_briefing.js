(() => {
  if (!window.JarvisServices) return;
  window.JarvisServices.register("briefing", async () => {
    const st = window.AppsData ? await window.AppsData.getState() : { events: [], notes: [] };
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return {
      speech: "It is " + now + ". You have " + st.events.length + " calendar items and " + st.notes.length + " saved notes in your queue."
    };
  });
})();
