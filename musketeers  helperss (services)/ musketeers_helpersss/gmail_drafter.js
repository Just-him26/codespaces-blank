(() => {
  if (!window.JarvisServices) return;

  window.JarvisServices.register("email_draft", async (param, raw, draft) => {
    const gmailOk = window.AppsData ? await window.AppsData.isConnected("gmail") : false;
    const yahooOk = window.AppsData ? await window.AppsData.isConnected("yahoo") : false;
    const outlookOk = window.AppsData ? await window.AppsData.isConnected("outlook") : false;

    if (!gmailOk && !yahooOk && !outlookOk) {
      return {
        customRender: window.JarvisAppOptimizer?.renderOptimizerCard,
        speech: "Please connect Gmail, Yahoo Mail, or Microsoft Outlook first so I can draft emails for you."
      };
    }

    const bodyText = (draft || param || raw).trim();
    let provider = "GMAIL";
    let openLabel = "Open Gmail";
    let composeUrl = new URL("https://google.com");

    if (yahooOk && !gmailOk) {
      provider = "YAHOO MAIL";
      openLabel = "Open Yahoo Mail";
      composeUrl = new URL("https://yahoo.com");
      composeUrl.searchParams.set("subject", param || "Follow-up");
      composeUrl.searchParams.set("body", bodyText);
    } else if (outlookOk && !gmailOk && !yahooOk) {
      provider = "OUTLOOK";
      openLabel = "Open Outlook";
      composeUrl = new URL("https://live.com");
      composeUrl.searchParams.set("subject", param || "Follow-up");
      composeUrl.searchParams.set("body", bodyText);
    } else {
      composeUrl.searchParams.set("view", "cm");
      composeUrl.searchParams.set("fs", "1");
      composeUrl.searchParams.set("su", param || "Follow-up");
      composeUrl.searchParams.set("body", bodyText);
    }

    return {
      cardTitle: provider + " DRAFT — READY FOR REVIEW",
      cardText: bodyText,
      openUrl: composeUrl.toString(),
      openLabel: openLabel,
      speech: "I drafted that email in " + provider + " for you, please review."
    };
  });
})();
