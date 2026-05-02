(function () {
  if (
    location.hostname === "www.bilibili.com" &&
    (location.pathname === "/" || location.pathname === "/index.html")
  ) {
    location.replace("https://search.bilibili.com");
    return;
  }

  class UIEngine {
    constructor() {
      this.nightModeClass = "sharpb-night-mode";
      this.namespaceClass = "sharpb-optimized-layout";
      this.storageKeyLayout = "sharpb_layout_opt";
      this.storageKeyIp = "sharpb_show_ip";
      this.currentNightModeConfig = null;
      this.systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
      this.systemThemeQuery.addEventListener("change", (e) => {
        if (
          this.currentNightModeConfig?.enabled &&
          this.currentNightModeConfig?.followSystem
        ) {
          this.applyNightMode(e.matches);
        }
      });
      if (localStorage.getItem("sharpb_night_mode_active") === "true") {
        const root = document.documentElement;
        root.setAttribute("data-theme", "dark");
        root.classList.add("dark", "bili_dark");
        localStorage.setItem("theme_style", "dark");
        const linkEl = document.createElement("link");
        linkEl.id = "sharpb-theme-css";
        linkEl.rel = "stylesheet";
        linkEl.href =
          "https://s1.hdslb.com/bfs/seed/jinkela/short/bili-theme/dark.css";
        (document.head || root).appendChild(linkEl);
      }
    }
    update(config) {
      const isMasterOn = config.masterSwitch ?? true;
      const isLayoutEnabled = isMasterOn && !!config.layoutOptimization;
      const isHideHotSearch = isMasterOn && !!config.hideHotSearch;
      const isHideRecommend = isMasterOn && !!config.hideRecommend;
      const isUserInfoHover = isMasterOn && (config.upInfoHover ?? true);
      const isIpEnabled = isMasterOn && !!config.showIp;
      const nm = isMasterOn
        ? config.nightMode || { enabled: false }
        : { enabled: false };
      localStorage.setItem("sharpb_master_switch", isMasterOn);
      localStorage.setItem(this.storageKeyLayout, isLayoutEnabled);
      localStorage.setItem(this.storageKeyIp, isIpEnabled);
      const root = document.documentElement;
      const isSpacePage = location.hostname === "space.bilibili.com";
      root.classList.toggle(
        this.namespaceClass,
        isLayoutEnabled && !isSpacePage,
      );
      root.classList.toggle("sharpb-layout-common", isLayoutEnabled);
      root.classList.toggle("sharpb-hide-hot-search", isHideHotSearch);
      root.classList.toggle("sharpb-hide-recommend", isHideRecommend);
      root.classList.toggle("sharpb-user-info-hover-enabled", isUserInfoHover);
      this.currentNightModeConfig = nm;
      let isDarkTime = false;
      if (nm.enabled) {
        isDarkTime = nm.followSystem
          ? this.systemThemeQuery.matches
          : this.isTimeInRange(nm.start, nm.end);
      }
      this.applyNightMode(isDarkTime);
    }
    applyNightMode(isDark) {
      const root = document.documentElement;
      localStorage.setItem("sharpb_night_mode_active", isDark);

      if (this.themeObserver) {
        this.themeObserver.disconnect();
        this.themeObserver = null;
      }
      if (isDark) {
        root.classList.add(this.nightModeClass);
        this.lockThemeAttribute("dark");
      } else {
        root.classList.remove(this.nightModeClass);
        this.lockThemeAttribute("light");
      }
    }
    lockThemeAttribute(themeValue) {
      const root = document.documentElement;
      const isDark = themeValue === "dark";
      const CSS_URLS = {
        dark: "https://s1.hdslb.com/bfs/seed/jinkela/short/bili-theme/dark.css",
        light:
          "https://s1.hdslb.com/bfs/seed/jinkela/short/bili-theme/light.css",
      };
      const applyTheme = () => {
        let linkEl = document.getElementById("sharpb-theme-css");
        const targetCss = isDark ? CSS_URLS.dark : CSS_URLS.light;
        if (!linkEl) {
          linkEl = document.createElement("link");
          linkEl.id = "sharpb-theme-css";
          linkEl.rel = "stylesheet";
          linkEl.href = targetCss;
          (document.head || root).appendChild(linkEl);
        } else if (linkEl.href !== targetCss) {
          linkEl.href = targetCss;
        }
        if (isDark) {
          root.classList.add("bili_dark", "dark");
          root.setAttribute("data-theme", "dark");
          root.style.colorScheme = "dark";
          localStorage.setItem("theme_style", "dark");
        } else {
          root.classList.remove("bili_dark", "dark");
          root.removeAttribute("data-theme");
          root.style.colorScheme = "light";
          localStorage.setItem("theme_style", "light");
        }
      };
      applyTheme();
      if (this.themeObserver) this.themeObserver.disconnect();
      this.themeObserver = new MutationObserver(() => {
        this.themeObserver.disconnect();
        applyTheme();
        this.themeObserver.observe(root, {
          attributes: true,
          attributeFilter: ["class", "data-theme"],
        });
      });
      this.themeObserver.observe(root, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      });
    }
    isTimeInRange(startStr, endStr) {
      if (!startStr || !endStr) return false;
      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const [sH, sM] = startStr.split(":").map(Number);
      const [eH, eM] = endStr.split(":").map(Number);
      const startMins = sH * 60 + sM;
      const endMins = eH * 60 + eM;
      return startMins < endMins
        ? currentMins >= startMins && currentMins <= endMins
        : currentMins >= startMins || currentMins <= endMins;
    }
  }
  window.sharpUIEngine = new UIEngine();
  const bootstrap = async () => {
    const config = await window.sharpConfigManager.loadConfig();
    window.sharpUIEngine.update(config);
    setInterval(async () => {
      const latestConfig = await window.sharpConfigManager.loadConfig();
      window.sharpUIEngine.update(latestConfig);
    }, 60000);
    window.sharpbVideoInfoHover?.updateConfig(config);
    window.sharpbUserInfoHover?.updateConfig(config);
    window.sharpbCoverViewer?.updateConfig(config);
  };
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.sharpb_settings) return;
    const newConfig = changes.sharpb_settings.newValue;
    if (!newConfig) return;
    window.sharpUIEngine.update(newConfig);
    window.sharpbVideoInfoHover?.updateConfig(newConfig);
    window.sharpbUserInfoHover?.updateConfig(newConfig);
    window.sharpbCoverViewer?.updateConfig(newConfig);
  });
  window.sharpConfigManager
    .loadConfig()
    .then((cfg) => window.sharpUIEngine.update(cfg));
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
