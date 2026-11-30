(() => {
  if (document.getElementById("j-hud-wrap")) return;

  const isExt = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;
  const Store = {
    async get(keys) {
      if (isExt && chrome.storage) return await chrome.storage.local.get(keys);
      const out = {};
      keys.forEach((k) => { try { out[k] = JSON.parse(localStorage.getItem("j_" + k)); } catch { out[k] = null; } });
      return out;
    },
    async set(obj) {
      if (isExt && chrome.storage) return await chrome.storage.local.set(obj);
      Object.entries(obj).forEach(([k, v]) => localStorage.setItem("j_" + k, JSON.stringify(v)));
    }
  };

  function openLink(url) {
    if (isExt) chrome.runtime.sendMessage({ action: "new_tab", url: url });
    else window.open(url, "_blank", "noopener");
  }

  const wrap = document.createElement("div");
  wrap.id = "j-hud-wrap";
  wrap.innerHTML = [
    '<div id="j-main-bar" class="j-glass">',
    '  <div id="j-core" title="Click or press Alt+J">',
    '    <span class="j-wave-bar"></span><span class="j-wave-bar"></span><span class="j-wave-bar"></span><span class="j-wave-bar"></span><span class="j-wave-bar"></span>',
    '  </div>',
    '  <div style="flex:1; min-width:0;">',
    '    <div id="j-header">',
    '      <span id="j-status">J.A.R.V.I.S. // VOICE OS</span>',
    '      <div id="j-nav">',
    '        <button class="j-btn" id="j-apps-btn">Apps</button>',
    '        <button class="j-btn" id="j-key-btn">Key</button>',
    '        <button class="j-btn" id="j-close">✕</button>',
    '      </div>',
    '    </div>',
    '    <div id="j-out">Hold [Alt + J] or click the orb to speak...</div>',
    '    <div style="display:flex; gap:8px; margin-top:8px;">',
    '      <input id="j-cmd-in" class="j-input" placeholder="Ask Jarvis anything..." />',
    '    </div>',
    '  </div>',
    '</div>',
    '<div id="j-drawer" class="j-glass"></div>'
  ].join("");
  document.body.appendChild(wrap);

  const core = document.getElementById("j-core");
  const status = document.getElementById("j-status");
  const out = document.getElementById("j-out");
  const input = document.getElementById("j-cmd-in");
  const drawer = document.getElementById("j-drawer");
  let drawerOpen = false, listening = false, timer = null, currentAudio = null;

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = SR ? new SR() : null;
  if (rec) {
    rec.lang = "en-US";
    rec.onstart = () => { listening = true; clearTimeout(timer); wrap.classList.add("active"); core.classList.add("listening"); status.textContent = "LISTENING..."; };
    rec.onresult = (e) => {
      const r0 = e.results && e.results.length > 0 ? e.results.item(0) : null;
      const a0 = r0 && r0.length > 0 ? r0.item(0) : null;
      if (a0 && a0.transcript) route(a0.transcript);
    };
    rec.onend = () => { listening = false; core.classList.remove("listening"); };
  }

  function speakMale(msg) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(msg);
    const v = speechSynthesis.getVoices().find((x) => /uk english male|daniel|arthur|david|mark|alex|male/i.test(x.name)) || speechSynthesis.getVoices().find((x) => x.lang === "en-GB");
    if (v) u.voice = v;
    u.pitch = 0.92; u.rate = 1.05;
    speechSynthesis.speak(u);
  }

  window.JarvisSpeak = (msg, hideMs = 8500) => {
    wrap.classList.add("active");
    status.textContent = "J.A.R.V.I.S. // ACTIVE";
    out.textContent = msg;
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    speechSynthesis.cancel();

    if (isExt) {
      chrome.runtime.sendMessage({ action: "speak_fish", text: msg }, (r) => {
        if (r && r.audioUrl) { currentAudio = new Audio(r.audioUrl); currentAudio.play().catch(() => speakMale(msg)); }
        else speakMale(msg);
      });
    } else speakMale(msg);

    clearTimeout(timer);
    if (hideMs > 0 && !drawerOpen) timer = setTimeout(() => { if (!listening && !drawerOpen && document.activeElement !== input) wrap.classList.remove("active"); }, hideMs);
  };

  function showCard(fn) { wrap.classList.add("active"); drawerOpen = true; drawer.classList.add("open"); clearTimeout(timer); fn(drawer); }
  function closeCard() { drawerOpen = false; drawer.classList.remove("open"); }

  async function askAI(prompt, context) {
    if (isExt) {
      return new Promise((resolve) => chrome.runtime.sendMessage({ action: "ask_ai", prompt: prompt, context: context }, (r) => resolve(r?.reply || r?.error || "Done.")));
    }
    const d = await Store.get(["jarvis_api_key", "geminiKey"]);
    const key = (d.jarvis_api_key || d.geminiKey || "").trim();
    if (!key) return "Please click Key to add your free Gemini API key.";
    const ep = new URL("https://googleapis.com");
    ep.searchParams.set("key", key);
    const r = await fetch(ep.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt + "\nContext: " + (context || "") }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: 320, thinkingConfig: { thinkingBudget: 0 } }
      })
    });
    const j = await r.json();
    return (j?.candidates?.at(0)?.content?.parts?.at(0)?.text || "Done.").replace(/\*/g, "").trim();
  }

  async function route(raw) {
    status.textContent = "PROCESSING...";
    closeCard();
    const ctx = window.StudyData ? window.StudyData.scrapePage().slice(0, 800) : document.title;

    let res = null;
    if (isExt) {
      res = await new Promise((resolve) => chrome.runtime.sendMessage({ action: "smart_intent", prompt: raw, context: ctx }, (r) => resolve(r)));
    } else {
      const reply = await askAI("Respond to user naturally in 2 sentences: " + raw, ctx);
      return window.JarvisSpeak(reply);
    }

    if (res?.error || !res?.result) return window.JarvisSpeak(res?.error || "Unable to process request.");
    const { intent, param, draft, speech } = res.result;

    if (intent === "apps_list") {
      if (window.AppsUI) showCard((box) => window.AppsUI.render(box));
      return window.JarvisSpeak(speech || "Click Connect next to any app below.", 0);
    }
    if (intent === "stock_check" && window.StocksEngine) return window.JarvisSpeak(await window.StocksEngine.run(param || raw));
    if (intent === "deal_search" && window.JarvisDeals) return window.JarvisSpeak(window.JarvisDeals.run(param || raw));
    if (intent === "budget_log" && window.JarvisBudget) return window.JarvisSpeak(await window.JarvisBudget.run(param || raw));
    if (intent === "media_ctrl" && window.JarvisMedia) return window.JarvisSpeak(window.JarvisMedia.run(param || raw));
    if (intent === "timer_set" && window.FocusEngine) return window.JarvisSpeak(window.FocusEngine.run(param || raw));

    if (window.JarvisServices) {
      const svc = await window.JarvisServices.execute(intent, param, raw, draft);
      if (svc) {
        if (svc.needApp) {
          if (window.AppsUI) showCard((box) => window.AppsUI.render(box));
          return window.JarvisSpeak(svc.speech, 0);
        }
        if (svc.url) openLink(svc.url);
        if (svc.cardTitle) {
          showCard((box) => {
            box.innerHTML =
              '<div class="j-title">' + svc.cardTitle + '</div>' +
              '<div style="font-size:13px;white-space:pre-wrap;color:#e4e4e7;">' + svc.cardText + '</div>' +
              '<div style="display:flex;gap:6px;margin-top:6px;"><button class="j-btn on" id="j-sv-cp">Copy</button>' +
              (svc.openUrl ? '<button class="j-btn" id="j-sv-op">' + (svc.openLabel || "Open") + '</button>' : '') + '</div>';
            document.getElementById("j-sv-cp").onclick = () => { navigator.clipboard.writeText(svc.cardText); window.JarvisSpeak("Copied."); };
            if (svc.openUrl) document.getElementById("j-sv-op").onclick = () => openLink(svc.openUrl);
          });
          return window.JarvisSpeak(svc.speech, 0);
        }
        if (svc.aiPrompt) {
          const aiAns = await askAI(svc.aiPrompt, svc.aiContext);
          return window.JarvisSpeak(aiAns, 10000);
        }
        if (svc.speech) return window.JarvisSpeak(svc.speech);
      }
    }

    window.JarvisSpeak(speech || "Done.");
  }

  document.getElementById("j-apps-btn").onclick = () => {
    if (drawerOpen) return closeCard();
    if (window.AppsUI) showCard((box) => window.AppsUI.render(box));
  };
  document.getElementById("j-key-btn").onclick = () => {
    if (drawerOpen) return closeCard();
    showCard(async (box) => {
      const d = await Store.get(["jarvis_api_key", "geminiKey"]);
      const k = d.jarvis_api_key || d.geminiKey || "";
      box.innerHTML = '<div class="j-title">GEMINI API KEY</div><div style="display:flex;gap:6px;"><input id="j-k-in" type="password" class="j-input" value="' + k + '" placeholder="Paste AIza... key"/><button class="j-btn on" id="j-k-sv">Save</button></div>';
      document.getElementById("j-k-sv").onclick = async () => {
        const val = document.getElementById("j-k-in").value.trim();
        await Store.set({ jarvis_api_key: val, geminiKey: val });
        closeCard();
        window.JarvisSpeak("API key saved.");
      };
    });
  };

  core.onclick = () => { if (rec && !listening) try { rec.start(); } catch (e) {} };
  document.getElementById("j-close").onclick = () => { if (currentAudio) currentAudio.pause(); speechSynthesis.cancel(); closeCard(); wrap.classList.remove("active"); };
  input.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter" && input.value.trim()) { const v = input.value.trim(); input.value = ""; route(v); } };
  document.addEventListener("keydown", (e) => { if (!e.repeat && e.altKey && e.key.toLowerCase() === "j") { e.preventDefault(); wrap.classList.add("active"); if (rec && !listening) try { rec.start(); } catch (err) {} } });
})();
