(() => {
  if (!window.JarvisServices) return;

  const CATALOG = [
    { id: "gmail", name: "Gmail", category: "Email", match: ["://google.com"], url: "https://://google.com" },
    { id: "yahoo", name: "Yahoo Mail", category: "Email", match: ["://yahoo.com"], url: "https://://yahoo.com" },
    { id: "outlook", name: "Microsoft Outlook", category: "Email", match: ["://live.com", "://office.com"], url: "https://://live.com" },
    { id: "calendar", name: "Google Calendar", category: "Schedule", match: ["://google.com"], url: "https://://google.com" },
    { id: "docs", name: "Google Docs", category: "Documents", match: ["://google.com"], url: "https://://google.com" },
    { id: "word", name: "Microsoft Word", category: "Documents", match: ["office.com", "word.cloud.microsoft"], url: "https://office.com" },
    { id: "notion", name: "Notion Workspace", category: "Notes", match: ["notion.so"], url: "https://notion.so" },
    { id: "spotify", name: "Spotify", category: "Media", match: ["://spotify.com"], url: "https://://spotify.com" },
    { id: "youtube", name: "YouTube", category: "Media", match: ["youtube.com"], url: "https://youtube.com" },
    { id: "discord", name: "Discord", category: "Comms", match: ["discord.com"], url: "https://discord.com" },
    { id: "slack", name: "Slack", category: "Comms", match: ["://slack.com"], url: "https://://slack.com" },
    { id: "github", name: "GitHub", category: "Code", match: ["github.com"], url: "https://github.com" },
    { id: "wizard", name: "The Deal Wizard", category: "Shopping", match: ["thedealwizard.com"], url: "https://thedealwizard.com" }
  ];

  function detectPersona(detectedIds) {
    if (detectedIds.includes("github")) return "Developer & Engineering Mode";
    if (detectedIds.includes("outlook") || detectedIds.includes("word") || detectedIds.includes("slack")) return "Enterprise Office Mode";
    if (detectedIds.includes("docs") || detectedIds.includes("notion")) return "Student & Research Mode";
    if (detectedIds.includes("wizard")) return "Deal & Market Intelligence Mode";
    return "Universal VoiceOS Mode";
  }

  async function probeWorkspace() {
    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) {
      return new Promise((resolve) => {
        chrome.runtime.sendMessage({ action: "scan_open_apps" }, (res) => {
          resolve(res || { detected: [], tabCount: 1 });
        });
      });
    }
    const host = (window.location.hostname || "").toLowerCase();
    const localHits = CATALOG.filter((item) => item.match.some((m) => host.includes(m))).map((i) => i.id);
    return { detected: localHits, tabCount: 1 };
  }

  async function renderOptimizerCard(box) {
    const scan = await probeWorkspace();
    const state = window.AppsData ? await window.AppsData.getState() : { connected: {} };
    const persona = detectPersona(scan.detected);

    box.innerHTML =
      '<div class="j-title">SYSTEM APP SCANNER // ' + persona.toUpperCase() + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#a1a1aa;">' +
      '<span>Scanned ' + scan.tabCount + ' active tabs • ' + scan.detected.length + ' apps detected</span>' +
      '<button class="j-btn on" id="j-auto-conn">Auto-Connect Detected</button>' +
      '</div>' +
      '<div id="j-scan-list" class="j-stack"></div>';

    const listEl = document.getElementById("j-scan-list");
    CATALOG.forEach((app) => {
      const isConn = !!(state.connected && state.connected[app.id]);
      const isDetected = scan.detected.includes(app.id);
      const badge = isDetected ? '<span style="color:#10b981;font-size:11px;margin-left:6px;">● Active</span>' : "";

      const row = document.createElement("div");
      row.className = "j-row";
      row.innerHTML =
        '<div><strong>' + app.name + '</strong> <span style="color:#71717a;font-size:11px;">(' + app.category + ')</span>' + badge + '</div>' +
        '<div style="display:flex;gap:6px;">' +
        '<button class="j-btn" data-open="' + app.url + '">Open</button>' +
        '<button class="j-btn ' + (isConn ? "on" : "") + '" data-toggle="' + app.id + '">' + (isConn ? "Connected" : "Connect") + '</button>' +
        '</div>';
      listEl.appendChild(row);
    });

    document.getElementById("j-auto-conn").onclick = async () => {
      if (!window.AppsData) return;
      for (let i = 0; i < scan.detected.length; i++) {
        const id = scan.detected.at(i);
        if (!(await window.AppsData.isConnected(id))) {
          await window.AppsData.toggleApp(id);
        }
      }
      renderOptimizerCard(box);
      window.JarvisSpeak("All detected workspace apps are now connected and optimized.");
    };

    listEl.querySelectorAll("[data-open]").forEach((b) => {
      b.onclick = () => {
        if (typeof chrome !== "undefined" && chrome.runtime?.id) {
          chrome.runtime.sendMessage({ action: "new_tab", url: b.dataset.open });
        } else {
          window.open(b.dataset.open, "_blank", "noopener");
        }
      };
    });

    listEl.querySelectorAll("[data-toggle]").forEach((b) => {
      b.onclick = async () => {
        if (window.AppsData) {
          await window.AppsData.toggleApp(b.dataset.toggle);
          renderOptimizerCard(box);
        }
      };
    });
  }

  window.JarvisServices.register("scan_apps", async () => {
    const scan = await probeWorkspace();
    const persona = detectPersona(scan.detected);
    const names = CATALOG.filter((a) => scan.detected.includes(a.id)).map((a) => a.name);
    const speech = names.length
      ? "Workspace scan complete. Detected " + names.join(", ") + " and configured " + persona + "."
      : "Workspace scan complete. Select any app below to connect and optimize your workflow.";

    return { customRender: renderOptimizerCard, speech: speech };
  });

  window.JarvisAppOptimizer = { CATALOG: CATALOG, probeWorkspace: probeWorkspace, renderOptimizerCard: renderOptimizerCard };
})();
