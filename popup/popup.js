document.addEventListener("DOMContentLoaded", async () => {
  const configManager = window.sharpConfigManager;
  let config = await configManager.loadConfig();
  const init = () => {
    renderAll();
    bindEvents();
  };
  const renderAll = () => {
    document.getElementById("master-switch").checked =
      config.masterSwitch ?? true;
    document.getElementById("layout-opt").checked = config.layoutOptimization;
    document.getElementById("hide-hot-search").checked = config.hideHotSearch;
    document.getElementById("hide-recommend").checked = config.hideRecommend;
    document.getElementById("show-ip").checked = config.showIp;
    document.getElementById("show-cover-viewer").checked =
      config.showCoverViewer;
    document.getElementById("video-hover").checked = config.videoInfoHover;
    document.getElementById("video-hover-ai").checked = config.videoInfoHoverAi;
    document.getElementById("video-hover-reply").checked =
      config.videoInfoHoverReply;
    document.getElementById("up-hover").checked = config.upInfoHover;
    document.getElementById("hover-delay").value = config.infoHoverDelay;
    const nm = config.nightMode || {
      enabled: true,
      followSystem: true,
      start: "18:00",
      end: "06:00",
    };
    let mode = nm.mode;
    if (!mode) {
      if (!nm.enabled) mode = "off";
      else if (nm.followSystem) mode = "system";
      else if (nm.start === "00:00" && nm.end === "23:59") mode = "on";
      else mode = "custom";
    }
    document.getElementById("night-mode-select").value = mode;
    document.getElementById("night-start").value = nm.start;
    document.getElementById("night-end").value = nm.end;
    const timeRangeEl = document.getElementById("night-time-range");
    if (mode === "custom") {
      timeRangeEl.style.maxHeight = "40px";
      timeRangeEl.style.opacity = "1";
      timeRangeEl.style.marginTop = "8px";
      timeRangeEl.style.pointerEvents = "auto";
    } else {
      timeRangeEl.style.maxHeight = "0";
      timeRangeEl.style.opacity = "0";
      timeRangeEl.style.marginTop = "0";
      timeRangeEl.style.pointerEvents = "none";
    }
    const subPanel = document.getElementById("video-hover-sub-panel");
    if (config.videoInfoHover) {
      subPanel.style.maxHeight = "100px";
      subPanel.style.opacity = "1";
      subPanel.style.marginTop = "10px";
      subPanel.style.pointerEvents = "auto";
    } else {
      subPanel.style.maxHeight = "0";
      subPanel.style.opacity = "0";
      subPanel.style.marginTop = "0";
      subPanel.style.pointerEvents = "none";
    }
    const isSystemDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const isTimeInRange = (startStr, endStr) => {
      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const [sH, sM] = startStr.split(":").map(Number);
      const [eH, eM] = endStr.split(":").map(Number);
      const startMins = sH * 60 + sM;
      const endMins = eH * 60 + eM;
      return startMins < endMins
        ? currentMins >= startMins && currentMins <= endMins
        : currentMins >= startMins || currentMins <= endMins;
    };
    let isDarkTime = false;
    if (mode === "on") isDarkTime = true;
    else if (mode === "system") isDarkTime = isSystemDark;
    else if (mode === "custom") isDarkTime = isTimeInRange(nm.start, nm.end);
    document.body.classList.toggle("dark-mode", mode !== "off" && isDarkTime);
  };
  const saveAndRefresh = async () => {
    config.masterSwitch = document.getElementById("master-switch").checked;
    config.layoutOptimization = document.getElementById("layout-opt").checked;
    config.hideHotSearch = document.getElementById("hide-hot-search").checked;
    config.hideRecommend = document.getElementById("hide-recommend").checked;
    config.showIp = document.getElementById("show-ip").checked;
    config.showCoverViewer =
      document.getElementById("show-cover-viewer").checked;
    config.videoInfoHover = document.getElementById("video-hover").checked;
    config.videoInfoHoverAi = document.getElementById("video-hover-ai").checked;
    config.videoInfoHoverReply =
      document.getElementById("video-hover-reply").checked;
    config.upInfoHover = document.getElementById("up-hover").checked;
    config.infoHoverDelay =
      parseInt(document.getElementById("hover-delay").value) || 500;
    const nightModeSelect = document.getElementById("night-mode-select").value;
    config.nightMode = {
      mode: nightModeSelect,
      enabled: nightModeSelect !== "off",
      followSystem: nightModeSelect === "system",
      start:
        nightModeSelect === "on"
          ? "00:00"
          : document.getElementById("night-start").value,
      end:
        nightModeSelect === "on"
          ? "23:59"
          : document.getElementById("night-end").value,
    };
    await configManager.saveConfig(config);
    renderAll();
  };
  const bindEvents = () => {
    const inputs = [
      "master-switch",
      "layout-opt",
      "hide-hot-search",
      "hide-recommend",
      "show-ip",
      "show-cover-viewer",
      "video-hover",
      "video-hover-ai",
      "video-hover-reply",
      "up-hover",
      "hover-delay",
      "night-mode-select",
      "night-start",
      "night-end",
    ];
    inputs.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", saveAndRefresh);
    });
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", () => {
        if (config.nightMode?.followSystem) renderAll();
      });
  };
  init();
});
