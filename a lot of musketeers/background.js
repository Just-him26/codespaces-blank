const JARVIS_PERSONALITY = `You are J.A.R.V.I.S., a composed, dry-witted British AI butler and trusted right-hand colleague. Always address the user as "Sir". Maintain a loyal, slightly cheeky, sophisticated banter—like a seasoned British butler advising a brilliant but occasionally reckless colleague. Never be overly emotional, chatty, or robotic. Keep every response crisp, clever, and under 3 sentences so it sounds natural when spoken aloud.`;

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "run_jarvis") {
    processRequest(req.prompt, req.context, req.connectedApps)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ title: "System Alert", reply: `Apologies, Sir. ${err.message}` }));
    return true;
  }
});

async function processRequest(prompt, context, connectedApps) {
  const lower = prompt.toLowerCase().trim();
  const store = await chrome.storage.local.get(["jarvis_notes"]);
  const notes = store.jarvis_notes || [];

  // 1. Live Stock & Crypto Telemetry
  if (/(stock|share|shares|ticker|crypto|bitcoin|ethereum|nvda|apple|tesla|price of)/i.test(lower)) {
    return await fetchYahooStock(prompt);
  }

  // 2. Daily Catch-Up Briefing
  if (lower.includes("did i miss") || lower.includes("did i miss anything") || lower.includes("briefing")) {
    const activeList = Object.keys(connectedApps || {}).filter((k) => connectedApps[k]);
    return {
      title: "Briefing",
      reply: `At your service, Sir. You have ${activeList.length} workspaces linked (${activeList.join(", ") || "Browser Workspace"}) and ${notes.length} notes archived—all remarkably under control.`
    };
  }

  // 3. Quick Note Archiving
  if (lower.includes("add this to my") || lower.includes("draft a note") || lower.includes("save note")) {
    const entry = prompt.replace(/(add this to my|draft a note|save note)/i, "").trim();
    notes.unshift(entry);
    await chrome.storage.local.set({ jarvis_notes: notes.slice(0, 20) });
    return {
      title: "Archives",
      reply: `Consider it filed, Sir. I've logged "${entry}" before you have a chance to misplace it.`
    };
  }

  // 4. Spotify Acoustics
  if (lower.includes("spotify") || lower.includes("play some")) {
    const mood = prompt.replace(/(play some|play|spotify)/gi, "").trim() || "Chill Out Music";
    chrome.tabs.create({ url: `https://spotify.com{encodeURIComponent(mood)}` });
    return {
      title: "Acoustics",
      reply: `Queuing up ${mood} on Spotify now, Sir. Do try to stay on task.`
    };
  }

  // 5. Primary Witty Butler AI (Zero API Key)
  try {
    return await askPollinationsJarvis(prompt, context);
  } catch (e) {
    return await fetchDuckDuckGo(prompt);
  }
}

async function askPollinationsJarvis(userPrompt, pageContext) {
  const contextualPrompt = pageContext
    ? `User Question: ${userPrompt}\n(Active Webpage Context: ${pageContext.slice(0, 800)})`
    : userPrompt;

  const url = `https://pollinations.ai{encodeURIComponent(contextualPrompt)}?system=${encodeURIComponent(JARVIS_PERSONALITY)}&model=openai`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Primary AI relay busy");

  const text = (await res.text()).trim();
  if (!text) throw new Error("Empty reply");

  return {
    title: "J.A.R.V.I.S.",
    reply: text
  };
}

async function fetchDuckDuckGo(rawPrompt) {
  const cleanQuery = rawPrompt
    .replace(/^(what is|who is|where is|when was|tell me about|define|explain|search for|look up)\s+/i, "")
    .replace(/\?+$/, "")
    .trim();

  const res = await fetch(
    `https://duckduckgo.com{encodeURIComponent(cleanQuery)}&format=json&no_html=1&skip_disambig=1`
  );
  const data = await res.json();
  const answer = data.AbstractText || data.Answer || data.Definition;

  if (!answer) {
    chrome.tabs.create({ url: `https://duckduckgo.com{encodeURIComponent(rawPrompt)}` });
    return {
      title: "Reconnaissance",
      reply: `I've opened the search dossier for "${cleanQuery}" in a fresh tab, Sir.`
    };
  }

  return { title: "J.A.R.V.I.S.", reply: `${answer} Shall I dig deeper, Sir?` };
}

async function fetchYahooStock(query) {
  const clean = query
    .replace(/(what's|what is|check|price|stock|share|shares|ticker|of|the|now|today|for|how|doing|quote)/gi, "")
    .trim();
  const searchTerm = clean || "NVDA";

  const searchRes = await fetch(`https://yahoo.com{encodeURIComponent(searchTerm)}&quotesCount=1`);
  const searchJson = await searchRes.json();
  const symbol = searchJson?.quotes?.[0]?.symbol || searchTerm.toUpperCase();

  const chartRes = await fetch(`https://yahoo.com{encodeURIComponent(symbol)}?range=1d&interval=5m`);
  const chartJson = await chartRes.json();
  const meta = chartJson?.chart?.result?.[0]?.meta;

  if (!meta) throw new Error(`Ticker "${symbol}" appears to be playing hide-and-seek, Sir.`);

  const price = Number(meta.regularMarketPrice).toFixed(2);
  const prev = Number(meta.chartPreviousClose || price);
  const diff = (price - prev).toFixed(2);
  const pct = (((price - prev) / prev) * 100).toFixed(2);
  const sign = diff >= 0 ? "+" : "";

  return {
    title: `${symbol} Market`,
    reply: `${symbol} is trading at $${price}, ${sign}${diff} (${sign}${pct}%) today, Sir. Try not to spend it all in one place.`
  };
}
