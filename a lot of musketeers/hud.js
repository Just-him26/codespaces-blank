window.JarvisHUDHelper = (() => {
  chrome.runtime.onMessage.addListener((req) => {
    if (req.action === "toggle_hud") {
      const wrap = document.getElementById("j-hud-wrap");
      if (wrap) wrap.classList.toggle("active");
    }
  });

  function getSystemBrief() {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const site = window.location.hostname || "local tab";
    return `System online. It is ${time}, and you are currently viewing ${site}.`;
  }

  return { getSystemBrief };
})();
