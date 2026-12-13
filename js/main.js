/* gavel-echo · 启动 */
(function (global) {
  "use strict";

  async function boot() {
    const G = global.Gavel;
    const sound = new G.Sound();
    const settings = G.Save.settings();
    sound.enabled = settings.sound !== false;
    sound.setVolume(settings.sfxVolume == null ? 0.7 : settings.sfxVolume);
    const music = new G.Music(sound, settings);
    global.Gavel.music = music;

    const storyUrl = new URLSearchParams(location.search).get("story") || "stories/demo/story.yaml";

    let story;
    try {
      story = await G.Story.load(storyUrl);
    } catch (e) {
      console.error(e);
      const loading = document.getElementById("loading");
      const text = document.getElementById("loading-text");
      if (loading) {
        loading.classList.remove("hidden", "done");
        const bar = loading.querySelector(".loading-bar");
        if (bar) bar.style.display = "none";
      }
      if (text) {
        text.style.maxWidth = "80vw";
        text.style.lineHeight = "1.9";
        text.textContent = "无法启动：" + e.message;
      }
      return;
    }

    const game = new G.Game(story, null, sound);
    const ui = new G.UI(game, sound);
    game.ui = ui;

    const latest = G.Save.latest();
    const usable = latest && (!latest.storyId || latest.storyId === story.meta.id) ? latest : null;
    ui.showTitle(usable);
    ui.loaded();

    global.Gavel.app = { game, ui, sound, music, story };
    console.log(
      "%c gavel-echo %c " + story.meta.title + " · " + (story.meta.subtitle || "") + " ",
      "background:#d8b45a;color:#1a140c;font-weight:bold",
      "color:#d8b45a"
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
