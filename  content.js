(() => {
  if (document.getElementById("j-hud-wrap")) return;

  const Store = {
    async get(keys) {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        return chrome.storage.local.get(keys);
      }
      const out = {};
      keys.forEach((k) => {
        try {
          out[k] = JSON.parse(localStorage.getItem("j_" + k));
        } catch (err) {
          out[k] = null;
        }
      });
      return out;
    },
    async set(obj) {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        return chrome.storage.local.set(obj);
      }
      Object.entries(obj).forEach(([k, v]) => {
        localStorage.setItem("j_" + k, JSON.stringify(v));
      });
    }
  };

  let shortcut = { modifier: "Alt", key: "KeyJ", label: "Alt + J" };
  let isRecordingShortcut = false;
  let isHolding = false;
  let currentAudio = null;

  const wrap = document.createElement("div");
  wrap.id = "j-hud-wrap";
  wrap.innerHTML = `
    <div class="j-pill">
      <div class="j-top">
        <div class="j-brand">
          <div class="j-bars">
            <div class="j-bar"></div>
            <div class="j-bar"></div>
            <div class="j-bar"></div>
            <div class="j-bar"></div>
          </div>
          <span class="j-status" id="j-status">J.A.R.V.I.S. • ${shortcut.label}</span>
        </div>
        <div class="j-controls">
          <button class="j-btn-icon" id="j-apps-btn">Apps</button>
          <button class="j-btn-icon" id="j-cfg-btn">Settings</button>
          <button class="j-btn-icon" id="j-close-btn">✕</button>
        </div>
      </div>

      <input id="j-input" type="text" placeholder="Hold ${shortcut.label} and speak, or type..." autocomplete="off" />

      <div class="j-card" id="j-card">
        <div class="j-card-title" id="j-card-title">J.A.R.V.I.S.</div>
        <div class="j-card-body" id="j-card-body"></div>
      </div>

      <div class="j-drawer" id="j-apps-drawer">
        <div class="j-card-title">Connected Integrations</div>
        <div class="j-app-grid" id="j-app-grid"></div>
      </div>

      <div class="j-drawer" id="j-cfg-drawer">
        <div class="j-row">
          <button class="j-btn-icon" id="j-bind-btn" style="flex:1; padding:8px;">Shortcut: ${shortcut.label} (Click to change)</button>
        </div>
        <div class="j-row">
          <input class="j-field" id="j-gemini-key" type="password" placeholder="Gemini API Key" />
          <button class="j-btn-icon" id="j-save-cfg">Save</button>
        </div>
        <div class="j-row">
          <input class="j-field" id="j-fish-key" type="password" placeholder="Fish Audio Key (Optional)" />
          <input class="j-field" id="j-fish-id" type="text" placeholder="Voice ID" />
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  const statusEl = document.getElementById("j-status");
  const inputEl = document.getElementById("j-input");
  const cardEl = document.getElementById("j-card");
  const cardTitleEl = document.getElementById("j-card-title");
  const cardBodyEl = document.getElementById("j-card-body");
  const appsDrawer = document.getElementById("j-apps-drawer");
  const cfgDrawer = document.getElementById("j-cfg-drawer");
  const bindBtn = document.getElementById("j-bind-btn");

  const APPS = [
    { id: "Gmail", name: "Gmail" },
    { id: "Calendar", name: "Calendar" },
    { id: "Spotify", name: "Spotify" },
    { id: "Canvas", name: "Canvas / School" },
    { id: "Stocks", name: "Live Stocks" },
    { id: "Notes", name: "Notes" }
  ];

  async function renderApps() {
    const saved = await Store.get(["connected_apps"]);
    const linked = saved.connected_apps || { Gmail: true, Calendar: true, Spotify: true, Stocks: true };
    const grid = document.getElementById("j-app-grid");
    grid.innerHTML = APPS.map((app) => {
      const isOn = Boolean(linked[app.id]);
      return `
        <div class="j-app-card">
          <span>${app.name}</span>
          <button class="j-connect-btn ${isOn ? "linked" : ""}" data-app="${app.id}">
            ${isOn ? "Connected" : "Connect"}
          </button>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".j-connect-btn").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.app;
        const data = await Store.get(["connected_apps"]);
        const map = data.connected_apps || { Gmail: true, Calendar: true, Spotify: true, Stocks: true };
        map[id] = !map[id];
        await Store.set({ connected_apps: map });
        renderApps();
      };
    });
  }

  async function loadSettings() {
    const saved = await Store.get(["jarvis_shortcut", "jarvis_api_key", "fishKey", "fishModelId"]);
    if (saved.jarvis_shortcut) {
      shortcut = saved.jarvis_shortcut;
      updateShortcutUI();
    }
    if (saved.jarvis_api_key) document.getElementById("j-gemini-key").value = saved.jarvis_api_key;
    if (saved.fishKey) document.getElementById("j-fish-key").value = saved.fishKey;
    if (saved.fishModelId) document.getElementById("j-fish-id").value = saved.fishModelId;
    renderApps();
  }

  function updateShortcutUI() {
    statusEl.textContent = `J.A.R.V.I.S. • ${shortcut.label}`;
    inputEl.placeholder = `Hold ${shortcut.label} and speak, or type...`;
    bindBtn.textContent = `Shortcut: ${shortcut.label} (Click to change)`;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = SR ? new SR() : null;
  if (rec) {
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map((r) => r.transcript).join("");
      inputEl.value = transcript;
    };
    rec.onend = () => {
      wrap.classList.remove("listening");
      if (inputEl.value.trim()) runCommand(inputEl.value.trim());
    };
  }

  function startListening() {
    wrap.classList.add("active", "listening");
    statusEl.textContent = "Listening...";
    inputEl.value = "";
    if (currentAudio) currentAudio.pause();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (rec) {
      try {
        rec.start();
      } catch (err) {
        inputEl.focus();
      }
    } else {
      inputEl.focus();
    }
  }

  function stopListening() {
    wrap.classList.remove("listening");
    statusEl.textContent = "Processing...";
    if (rec) {
      try {
        rec.stop();
      } catch (err) {
        // Ignore if not running
      }
    }
  }

  function matchesShortcut(e) {
    if (e.code !== shortcut.key) return false;
    if (shortcut.modifier === "None") return !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey;
    if (shortcut.modifier === "Alt") return e.altKey;
    if (shortcut.modifier === "Control") return e.ctrlKey;
    if (shortcut.modifier === "Meta") return e.metaKey;
    if (shortcut.modifier === "Shift") return e.shiftKey;
    return false;
  }

  window.addEventListener("keydown", async (e) => {
    if (isRecordingShortcut) {
      e.preventDefault();
      e.stopPropagation();
      const modifiers = ["AltLeft", "AltRight", "ControlLeft", "ControlRight", "ShiftLeft", "ShiftRight", "MetaLeft", "MetaRight"];
      if (modifiers.includes(e.code)) return;

      const mod = e.altKey ? "Alt" : e.ctrlKey ? "Control" : e.metaKey ? "Meta" : e.shiftKey ? "Shift" : "None";
      const cleanKey = e.code.replace("Key", "").replace("Digit", "");
      const label = mod === "None" ? cleanKey : `${mod} + ${cleanKey}`;

      shortcut = { modifier: mod, key: e.code, label };
      isRecordingShortcut = false;
      await Store.set({ jarvis_shortcut: shortcut });
      updateShortcutUI();
      return;
    }

    if (matchesShortcut(e) && !e.repeat) {
      e.preventDefault();
      isHolding = true;
      startListening();
    } else if (e.key === "Escape" && wrap.classList.contains("active")) {
      wrap.classList.remove("active", "listening");
    }
  }, true);

  window.addEventListener("keyup", (e) => {
    if (isHolding && (e.code === shortcut.key || ["Alt", "Control", "Meta", "Shift"].includes(e.key))) {
      isHolding = false;
      stopListening();
    }
  }, true);

  document.getElementById("j-apps-btn").onclick = () => {
    cfgDrawer.classList.remove("open");
    appsDrawer.classList.toggle("open");
  };

  document.getElementById("j-cfg-btn").onclick = () => {
    appsDrawer.classList.remove("open");
    cfgDrawer.classList.toggle("open");
  };

  document.getElementById("j-close-btn").onclick = () => {
    wrap.classList.remove("active", "listening");
  };

  bindBtn.onclick = () => {
    isRecordingShortcut = true;
    bindBtn.textContent = "Press any key or 2-key combo now...";
  };

  document.getElementById("j-save-cfg").onclick = async () => {
    await Store.set({
      jarvis_api_key: document.getElementById("j-gemini-key").value.trim(),
      fishKey: document.getElementById("j-fish-key").value.trim(),
      fishModelId: document.getElementById("j-fish-id").value.trim()
    });
    statusEl.textContent = "Settings saved.";
    cfgDrawer.classList.remove("open");
  };

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && inputEl.value.trim()) {
      runCommand(inputEl.value.trim());
    }
  });

  function speakText(text) {
    if (!text) return;
    const cleanSpeech = text.replace(/[•*#]/g, "");
    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) {
      chrome.runtime.sendMessage({ action: "speak_fish", text: cleanSpeech }, (res) => {
        if (res && res.audioUrl) {
          currentAudio = new Audio(res.audioUrl);
          currentAudio.play().catch(() => fallbackTTS(cleanSpeech));
        } else {
          fallbackTTS(cleanSpeech);
        }
      });
    } else {
      fallbackTTS(cleanSpeech);
    }
  }

  function fallbackTTS(text) {
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  }

  function showReply(title, text) {
    statusEl.textContent = `J.A.R.V.I.S. • ${shortcut.label}`;
    cardTitleEl.textContent = title || "J.A.R.V.I.S.";
    cardBodyEl.textContent = text;
    cardEl.classList.add("show");
    speakText(text);
  }

  async function runCommand(raw) {
    statusEl.textContent = "Thinking...";
    const lower = raw.toLowerCase();

    if (lower.includes("apps") && lower.includes("connect")) {
      cfgDrawer.classList.remove("open");
      appsDrawer.classList.add("open");
      showReply("Supported Apps", "Click Connect next to any app in the card below to link it.");
      return;
    }

    const pageContext = document.body && document.body.innerText ? document.body.innerText.slice(0, 1800) : document.title;
    const saved = await Store.get(["connected_apps"]);

    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) {
      chrome.runtime.sendMessage(
        { action: "run_jarvis", prompt: raw, context: pageContext, connectedApps: saved.connected_apps || {} },
        (res) => {
          if (res && res.missingKey) cfgDrawer.classList.add("open");
          showReply((res && res.title) || "J.A.R.V.I.S.", (res && res.reply) || "Done.");
        }
      );
    }
  }

  loadSettings();
})();
