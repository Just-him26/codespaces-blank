chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "new_tab") {
    chrome.tabs.create({ url: req.url || "https://duckduckgo.com" });
    sendResponse({ ok: true });
    return false;
  }
  if (req.action === "close_tab" && sender.tab) {
    chrome.tabs.remove(sender.tab.id);
    sendResponse({ ok: true });
    return false;
  }
  if (req.action === "get_tabs") {
    chrome.tabs.query({}, (tabs) => sendResponse({ count: tabs.length }));
    return true;
  }
  if (req.action === "scan_open_apps") {
    chrome.tabs.query({}, (tabs) => {
      const urls = tabs.map((t) => (t.url || "").toLowerCase());
      const detected = [];
      if (urls.some((u) => u.includes("://google.com"))) detected.push("gmail");
      if (urls.some((u) => u.includes("://yahoo.com"))) detected.push("yahoo");
      if (urls.some((u) => u.includes("://live.com") || u.includes("://office.com"))) detected.push("outlook");
      if (urls.some((u) => u.includes("://google.com"))) detected.push("calendar");
      if (urls.some((u) => u.includes("://google.com"))) detected.push("docs");
      if (urls.some((u) => u.includes("office.com") || u.includes("word"))) detected.push("word");
      if (urls.some((u) => u.includes("notion.so"))) detected.push("notion");
      if (urls.some((u) => u.includes("spotify.com"))) detected.push("spotify");
      if (urls.some((u) => u.includes("youtube.com"))) detected.push("youtube");
      if (urls.some((u) => u.includes("discord.com"))) detected.push("discord");
      if (urls.some((u) => u.includes("slack.com"))) detected.push("slack");
      if (urls.some((u) => u.includes("github.com"))) detected.push("github");
      if (urls.some((u) => u.includes("thedealwizard.com"))) detected.push("wizard");
      sendResponse({ detected: detected, tabCount: tabs.length });
    });
    return true;
  }
  if (req.action === "fetch_stock") {
    getQuote(req.symbol)
      .then((data) => sendResponse({ data: data }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (req.action === "smart_intent") {
    classifyIntent(req.prompt, req.context)
      .then((result) => sendResponse({ result: result }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (req.action === "ask_ai") {
    callDirectAI(req.prompt, req.context)
      .then((reply) => sendResponse({ reply: reply }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }
  if (req.action === "speak_fish") {
    generateFishAudio(req.text)
      .then((audioUrl) => sendResponse({ audioUrl: audioUrl }))
      .catch(() => sendResponse({ audioUrl: null }));
    return true;
  }
});

async function generateFishAudio(text) {
  const saved = await chrome.storage.local.get(["fishKey", "fishModelId"]);
  const apiKey = (saved.fishKey || "").trim();
  const modelId = (saved.fishModelId || "").trim();
  if (!apiKey || !modelId) return null;

  const res = await fetch("https://fish.audio", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ text: text, reference_id: modelId, format: "mp3" })
  });
  if (!res.ok) return null;
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes.at(i));
  return "data:audio/mp3;base64," + btoa(binary);
}

async function getQuote(symbol) {
  const clean = symbol.toUpperCase().replace(/[^A-Z0-9.-]/g, "");
  const u = new URL("https://yahoo.com" + encodeURIComponent(clean));
  u.searchParams.set("interval", "1d");
  u.searchParams.set("range", "1d");
  const res = await fetch(u.toString());
  if (!res.ok) throw new Error("Ticker unavailable");
  const json = await res.json();
  const results = json && json.chart && json.chart.result ? json.chart.result : [];
  const first = results.length > 0 ? results.at(0) : null;
  const meta = first ? first.meta : null;
  if (!meta || !meta.regularMarketPrice) throw new Error("No market data");
  const price = meta.regularMarketPrice;
  const prev = meta.chartPreviousClose || price;
  const diff = price - prev;
  return {
    symbol: meta.symbol,
    price: price.toFixed(2),
    pct: prev ? ((diff / prev) * 100).toFixed(2) : "0.00",
    isUp: diff >= 0
  };
}

async function callDirectAI(prompt, context) {
  const saved = await chrome.storage.local.get(["jarvis_api_key", "geminiKey", "honorific"]);
  const key = (saved.jarvis_api_key || saved.geminiKey || "").trim();
  const title = saved.honorific || "Sir";
  if (!key) return "API key missing, " + title + ".";

  const ep = new URL("https://googleapis.com");
  ep.searchParams.set("key", key);
  const res = await fetch(ep.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: "You are J.A.R.V.I.S. Address the user as " + title + ". Be concise, sharp, and helpful. Context: " + (context || "") }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 320, thinkingConfig: { thinkingBudget: 0 } }
    })
  });
  const data = await res.json();
  const text = data?.candidates?.at(0)?.content?.parts?.at(0)?.text || "";
  return text.replace(/\*/g, "").trim() || "Done.";
}

async function classifyIntent(prompt, context) {
  const saved = await chrome.storage.local.get(["jarvis_api_key", "geminiKey", "honorific"]);
  const key = (saved.jarvis_api_key || saved.geminiKey || "").trim();
  const title = saved.honorific || "Sir";
  if (!key) return { intent: "universal_any", speech: "API key missing, " + title + ". Click Key on the HUD to add your free Gemini API key." };

  const intents = "scan_apps|calendar_add|calendar_remove|email_draft|doc_draft|price_check|math_solve|local_search|viral_explain|code_help|creative_write|health_chef|travel_plan|translate_text|weather_check|unit_convert|gen_password|ddg_search|clipboard_edit|timezone_check|briefing|tab_ctrl|task_list|stock_check|deal_search|budget_log|timer_set|media_ctrl|apps_list|universal_any";
  const sys = [
    "You are J.A.R.V.I.S. Address the user as " + title + ". Understand ANY natural phrasing of any request.",
    'Respond ONLY with JSON: {"intent":"' + intents + '","param":"extracted detail","draft":"full draft text if email/doc","speech":"1-2 crisp spoken sentences"}',
    "Page Context: " + (context || "").slice(0, 800)
  ].join("\n");

  const ep = new URL("https://googleapis.com");
  ep.searchParams.set("key", key);
  const res = await fetch(ep.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: sys }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.35, maxOutputTokens: 350, responseMimeType: "application/json", thinkingConfig: { thinkingBudget: 0 } }
    })
  });
  if (!res.ok) throw new Error("API HTTP " + res.status);
  const data = await res.json();
  const raw = data?.candidates?.at(0)?.content?.parts?.at(0)?.text || "{}";
  return JSON.parse(raw);
}
