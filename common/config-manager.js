class ConfigManager {
  constructor() {
    this.configKey = "sharpb_settings";
    this.defaultConfig = {
      nightMode: {
        enabled: true,
        followSystem: true,
        start: "18:30",
        end: "06:00",
      },
      layoutOptimization: true,
      hideHotSearch: true,
      hideRecommend: true,
      videoInfoHover: true,
      videoInfoHoverAi: true,
      videoInfoHoverReply: true,
      upInfoHover: true,
      infoHoverDelay: 500,
      showIp: false,
      showCoverViewer: false,
    };
  }

  async loadConfig() {
    const res = await chrome.storage.local.get(this.configKey);
    const savedCfg = res[this.configKey];
    if (!savedCfg) return this.defaultConfig;
    return { ...this.defaultConfig, ...savedCfg };
  }

  async saveConfig(config) {
    await chrome.storage.local.set({ [this.configKey]: config });
    return config;
  }
}

window.sharpConfigManager = new ConfigManager();
