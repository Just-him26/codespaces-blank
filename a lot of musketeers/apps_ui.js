window.AppsUI = (() => {
  async function render(box) {
    const st = await window.AppsData.getState();
    const notesHtml = st.notes.length
      ? st.notes.map((n) => '<div class="j-row"><span>• ' + n + '</span></div>').join("")
      : '<span style="font-size:12px;opacity:0.6;">No notes saved.</span>';

    box.innerHTML =
      '<div class="j-title">CONNECTED APPS & QUICK NOTES</div>' +
      '<div id="j-ap-list" class="j-stack"></div>' +
      '<div style="display:flex;gap:6px;margin-top:4px;">' +
      '<input id="j-nt-in" class="j-input" placeholder="Add to list..." />' +
      '<button class="j-btn on" id="j-nt-add">Save</button>' +
      '<button class="j-btn" id="j-nt-clr">Clear</button>' +
      '</div>' +
      '<div class="j-stack">' + notesHtml + '</div>';

    const listEl = document.getElementById("j-ap-list");
    window.AppsData.LIST.forEach((a) => {
      const on = !!st.connected[a.id];
      const r = document.createElement("div");
      r.className = "j-row";
      r.innerHTML =
        '<span>' + a.name + '</span>' +
        '<div style="display:flex;gap:4px;">' +
        '<button class="j-btn" data-u="' + a.url + '">Open</button>' +
        '<button class="j-btn ' + (on ? "on" : "") + '" data-t="' + a.id + '">' + (on ? "Connected" : "Connect") + '</button>' +
        '</div>';
      listEl.appendChild(r);
    });

    listEl.querySelectorAll("[data-u]").forEach((b) => {
      b.onclick = () => chrome.runtime.sendMessage({ action: "new_tab", url: b.dataset.u });
    });
    listEl.querySelectorAll("[data-t]").forEach((b) => {
      b.onclick = async () => { await window.AppsData.toggleApp(b.dataset.t); render(box); };
    });
    document.getElementById("j-nt-add").onclick = async () => {
      const v = document.getElementById("j-nt-in").value.trim();
      if (v) { await window.AppsData.addNote(v); render(box); }
    };
    document.getElementById("j-nt-clr").onclick = async () => {
      await window.AppsData.clearNotes();
      render(box);
    };
  }
  return { render: render };
})();
