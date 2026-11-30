window.FocusUI = (() => {
  async function render(box) {
    const sessions = await window.FocusData.getSessions();
    const timeStr = window.FocusEngine.formatTime(window.FocusData.getSeconds());
    box.innerHTML =
      '<div class="j-title">DEEP FOCUS & POMODORO ENGINE (COMPLETED: ' + sessions + ')</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
      '<span id="j-tm-disp" style="font-family:Consolas,monospace;font-size:24px;font-weight:700;color:#00f0ff;">' + timeStr + '</span>' +
      '<div style="display:flex;gap:6px;">' +
      '<button class="j-btn on" id="j-tm-start">Start</button>' +
      '<button class="j-btn" id="j-tm-stop">Pause</button>' +
      '<button class="j-btn" id="j-tm-25">25m</button>' +
      '<button class="j-btn" id="j-tm-50">50m</button>' +
      '</div>' +
      '</div>';

    const disp = document.getElementById("j-tm-disp");
    document.getElementById("j-tm-start").onclick = () => window.FocusEngine.start((t) => { if (disp) disp.textContent = t; });
    document.getElementById("j-tm-stop").onclick = () => window.FocusEngine.stop();
    document.getElementById("j-tm-25").onclick = () => { window.FocusEngine.reset(25); disp.textContent = "25:00"; };
    document.getElementById("j-tm-50").onclick = () => { window.FocusEngine.reset(50); disp.textContent = "50:00"; };
  }
  return { render: render };
})();
