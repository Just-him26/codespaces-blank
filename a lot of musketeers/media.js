window.JarvisMedia = (() => {
  function run(raw) {
    const low = raw.toLowerCase();
    const media = document.querySelector("video, audio");

    if (low.includes("pause") || low.includes("stop video")) {
      if (media) {
        media.pause();
        return "Media playback paused.";
      }
      return "No active video or audio found on this tab.";
    }
    if (low.includes("play")) {
      if (media) {
        media.play();
        return "Resuming media playback.";
      }
      chrome.runtime.sendMessage({ action: "new_tab", url: "https://spotify.com" });
      return "Opening Spotify Web.";
    }
    if (low.includes("mute")) {
      if (media) {
        media.muted = !media.muted;
        return media.muted ? "Audio muted." : "Audio unmuted.";
      }
      return "No media element found to mute.";
    }
    if (low.includes("skip") || low.includes("forward")) {
      if (media) {
        media.currentTime += 15;
        return "Skipped forward 15 seconds.";
      }
      return "No video timeline available to skip.";
    }
    return "Say 'Pause video', 'Play', 'Mute', or 'Skip forward'.";
  }

  return { run: run };
})();
