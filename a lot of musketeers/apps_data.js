window.AppsData = (() => {
  const isExt = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;
  const LIST = [
    { id: "gmail", name: "Gmail", url: "https://google.com" },
    { id: "calendar", name: "Google Calendar", url: "https://google.com" },
    { id: "docs", name: "Google Docs", url: "https://google.com" },
    { id: "word", name: "Microsoft Word", url: "https://office.com" },
    { id: "spotify", name: "Spotify", url: "https://spotify.com" },
    { id: "wizard", name: "The Deal Wizard", url: "https://thedealwizard.com" }
  ];

  async function storeGet(keys) {
    if (isExt && chrome.storage) return await chrome.storage.local.get(keys);
    const out = {};
    keys.forEach((k) => { try { out[k] = JSON.parse(localStorage.getItem("j_" + k)); } catch { out[k] = null; } });
    return out;
  }

  async function storeSet(obj) {
    if (isExt && chrome.storage) return await chrome.storage.local.set(obj);
    Object.entries(obj).forEach(([k, v]) => localStorage.setItem("j_" + k, JSON.stringify(v)));
  }

  async function getState() {
    const d = await storeGet(["j_apps", "j_notes", "j_events"]);
    return { connected: d.j_apps || {}, notes: d.j_notes || [], events: d.j_events || [] };
  }

  async function isConnected(id) {
    const st = await getState();
    return !!st.connected[id];
  }

  async function toggleApp(id) {
    const st = await getState();
    st.connected[id] = !st.connected[id];
    await storeSet({ j_apps: st.connected });
  }

  async function addEvent(title, timeStr) {
    const st = await getState();
    st.events.unshift({ title: title, time: timeStr || "Scheduled" });
    await storeSet({ j_events: st.events.slice(0, 30) });
  }

  async function removeEvent(keyword) {
    const st = await getState();
    const low = keyword.toLowerCase();
    const next = st.events.filter((e) => !e.title.toLowerCase().includes(low));
    await storeSet({ j_events: next });
  }

  async function addNote(item) {
    const st = await getState();
    st.notes.unshift(item);
    await storeSet({ j_notes: st.notes.slice(0, 30) });
  }

  async function clearNotes() {
    await storeSet({ j_notes: [] });
  }

  return { LIST: LIST, getState: getState, isConnected: isConnected, toggleApp: toggleApp, addEvent: addEvent, removeEvent: removeEvent, addNote: addNote, clearNotes: clearNotes };
})();
