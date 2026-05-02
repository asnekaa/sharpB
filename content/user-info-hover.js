class UserInfoHoverEngine {
  constructor() {
    this.config = { enabled: true, delay: 500 };
    this.card = null;
    this.showTimer = null;
    this.hideTimer = null;
    this.currentMid = null;
    this.currentTarget = null;
    this.bindEvents();
  }

  updateConfig(config) {
    const isMasterOn = config.masterSwitch ?? true;
    this.config.enabled = isMasterOn && (config.ui?.userInfoHover ?? true);
    this.config.delay = config.ui?.infoHoverDelay ?? 500;
    if (!this.config.enabled) this.hideCard();
  }

  getCard() {
    if (!this.card) {
      this.card = document.createElement("div");
      this.card.id = "sharpb-user-info-card";
      document.body.appendChild(this.card);
      this.card.addEventListener("mouseenter", () =>
        clearTimeout(this.hideTimer),
      );
      this.card.addEventListener("mouseleave", () => {
        this.hideTimer = setTimeout(() => this.hideCard(), 200);
      });
      this.card.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-act]");
        if (!btn) return;
        const act = parseInt(btn.dataset.act);
        const mid = btn.dataset.mid;

        try {
          btn.style.opacity = "0.5";
          btn.style.pointerEvents = "none";
          await window.sharpbAPI.modifyRelation(mid, act);
          this.showCardFor(this.currentTarget, mid, true);
        } catch (err) {
          console.error("sharpb: 关注/拉黑操作失败", err);
          btn.style.opacity = "1";
          btn.style.pointerEvents = "auto";
        }
      });
    }
    return this.card;
  }

  renderCard(data, mid, target, bannerUrl) {
    const { info, stat, upstat, relation } = data;
    const card = this.getCard();
    if (!info) {
      card.innerHTML = `<div class="sharpb-hover-error" style="padding: 20px; text-align: center; color: #fb7299;">获取用户信息失败</div>`;
      return;
    }
    const avatarUrl = info.face || "";
    const name = info.name || "";
    const sign = info.sign || "这个人很懒，什么都没有写~";
    const level = info.level || 0;
    const sex = info.sex === "男" ? "♂" : info.sex === "女" ? "♀" : "";
    const sexColor =
      info.sex === "男" ? "#00aeec" : info.sex === "女" ? "#fb7299" : "#9499a0";
    const sexHtml = sex
      ? `<span class="sharpb-u-sex" style="color: ${sexColor}">${sex}</span>`
      : "";
    let vipHtml = "";
    let nameColor = "";
    if (info.vip && info.vip.status === 1) {
      nameColor = "#fb7299";
      const label = info.vip.label || {
        text: "大会员",
        bg_color: "#fb7299",
        text_color: "#fff",
      };
      vipHtml = `<span class="sharpb-u-vip" style="background-color: ${label.bg_color}; color: ${label.text_color};">${label.text}</span>`;
    }
    const nameStyle = nameColor ? `style="color: ${nameColor};"` : "";
    const lvSvgUrl = chrome.runtime.getURL("assets/bililv.svg");
    const levelHtml = `<span class="sharpb-u-level-wrap"><img class="sharpb-u-level-img" src="${lvSvgUrl}" style="top: -${level * 12}px;"></span>`;
    let verifyHtml = "";
    if (info.official && info.official.role !== 0) {
      const vColor = info.official.type === 0 ? "#f3a034" : "#00aeec";
      verifyHtml = `<div class="sharpb-u-verify" style="color: ${vColor}"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="currentColor"/><g transform="translate(1.65, 1.65) scale(0.9)"><path d="M10.5 6h-3l1-4c.1-.3-.2-.5-.5-.4L3.5 7.5c-.2.2-.1.5.2.5h3l-1 4c-.1.3.2.5.5.4l4.5-5.9c.2-.2.1-.5-.2-.5z" fill="#fff"/></g></svg>${info.official.title}</div>`;
    }
    const cookieMatch = document.cookie.match(/DedeUserID=([^;]+)/);
    const myMid = cookieMatch ? cookieMatch[1] : null;
    const isSelf = mid === myMid;
    let relAttr = relation ? relation.relation.attribute : 0;
    let followBtnHtml = "";
    let blockBtnHtml = "";
    if (!isSelf) {
      if (relAttr === 128) {
        followBtnHtml = `<button class="sharpb-u-btn btn-disabled" disabled>已拉黑</button>`;
        blockBtnHtml = `<button class="sharpb-u-btn btn-blocked" data-act="6" data-mid="${mid}">取消拉黑</button>`;
      } else {
        const text =
          relAttr === 2 || relAttr === 6
            ? relAttr === 6
              ? "已互粉"
              : "已关注"
            : "+ 关注";
        const cls =
          relAttr === 2 || relAttr === 6 ? "btn-followed" : "btn-follow";
        const act = relAttr === 2 || relAttr === 6 ? 2 : 1;
        followBtnHtml = `<button class="sharpb-u-btn ${cls}" data-act="${act}" data-mid="${mid}">${text}</button>`;
        blockBtnHtml = `<button class="sharpb-u-btn btn-block" data-act="5" data-mid="${mid}">拉黑</button>`;
      }
    }
    const { formatNum } = window.sharpbUtils;
    const following = stat ? stat.following : 0;
    const follower = stat ? stat.follower : 0;
    const likes = upstat ? upstat.likes : 0;
    const views = upstat?.archive?.view || 0;
    card.innerHTML = `
            <div class="sharpb-hover-content">
                <div class="sharpb-u-banner" style="background-image: url('${bannerUrl}');"></div>
                <div class="sharpb-u-content">
                    <div class="sharpb-u-header">
                        <img class="sharpb-u-avatar" src="${avatarUrl}@100w_100h_1c.webp" referrerpolicy="no-referrer">
                        <div class="sharpb-u-actions">
                            ${followBtnHtml}
                            ${!isSelf ? `<a class="sharpb-u-btn btn-msg" href="https://message.bilibili.com/#/whisper/mid${mid}" target="_blank">私信</a>` : ""}
                            ${blockBtnHtml}
                        </div>
                    </div>
                    <div class="sharpb-u-name-row">
                        <span class="sharpb-u-name" title="${name}" ${nameStyle}>${name}</span>
                        ${sexHtml}
                        ${levelHtml}
                        ${vipHtml}
                    </div>
                    ${verifyHtml}
                    <div class="sharpb-u-stats">
                        <div><span>关注</span><b>${formatNum(following)}</b></div>
                        <div><span>粉丝</span><b>${formatNum(follower)}</b></div>
                        <div><span>获赞</span><b>${formatNum(likes)}</b></div>
                        <div><span>播放</span><b>${formatNum(views)}</b></div>
                    </div>
                    <div class="sharpb-u-sign" title="${sign}">${sign}</div>
                </div>
            </div>
        `;
    this.positionCard(target.getBoundingClientRect());
  }

  positionCard(targetRect) {
    const card = this.getCard();
    const cardRect = card.getBoundingClientRect();
    const { innerWidth: vw, innerHeight: vh } = window;
    const margin = 15;
    let left = targetRect.right + margin;
    let top = targetRect.top;
    if (left + cardRect.width > vw) {
      left = targetRect.left - cardRect.width - margin;
    }
    if (left < 0) {
      left = Math.max(10, (vw - cardRect.width) / 2);
      top = targetRect.bottom + margin;
    }
    if (top + cardRect.height > vh) {
      top = vh - cardRect.height - margin;
    }
    if (top < 0) top = margin;
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }

  async showCardFor(target, mid, forceRefresh = false) {
    if (!forceRefresh) {
      this.currentMid = mid;
      this.currentTarget = target;
    }
    const card = this.getCard();
    if (!forceRefresh) {
      const hasVerify =
        !!target
          .closest(".up-name")
          ?.querySelector(".svg-icon.verify, .auth-icon") ||
        !!target.querySelector(".verify-icon");
      card.innerHTML = `
                <div class="sharpb-skeleton sharpb-u-skel-banner"></div>
                <div class="sharpb-u-content">
                    <div class="sharpb-u-header">
                        <div class="sharpb-skeleton sharpb-u-skel-avatar"></div>
                        <div class="sharpb-u-actions"><div class="sharpb-skeleton sharpb-u-skel-btn"></div></div>
                    </div>
                    <div class="sharpb-skeleton sharpb-u-skel-name"></div>
                    <div class="sharpb-skeleton sharpb-u-skel-verify ${hasVerify ? "show" : ""}"></div>
                    <div class="sharpb-u-stats">
                        <div class="sharpb-skeleton sharpb-u-skel-stat"></div>
                        <div class="sharpb-skeleton sharpb-u-skel-stat"></div>
                        <div class="sharpb-skeleton sharpb-u-skel-stat"></div>
                        <div class="sharpb-skeleton sharpb-u-skel-stat"></div>
                    </div>
                    <div class="sharpb-skeleton sharpb-u-skel-sign"></div>
                </div>
            `;
      card.classList.add("show");
      this.positionCard(target.getBoundingClientRect());
    }
    try {
      const data = await window.sharpbAPI.fetchUserProfile(mid);
      if (this.currentMid !== mid) return;
      const info = data.info || {};
      const rawBanner =
        info.top_photo_v2?.l_img ||
        info.top_photo ||
        "https://i2.hdslb.com/bfs/activity-plat/static/VqxBIh6Te8.png";
      const bannerUrl = rawBanner.replace(/^http:/, "https:") + "@.webp";
      const img = new Image();
      img.src = bannerUrl;
      const executeRender = () => {
        if (this.currentMid !== mid) return;
        this.renderCard(data, mid, target, bannerUrl);
      };
      img.onload = executeRender;
      img.onerror = executeRender;
    } catch (e) {
      if (this.currentMid === mid) {
        card.innerHTML = `<div class="sharpb-hover-error" style="padding: 20px; text-align: center; color: #fb7299;">获取信息失败</div>`;
        card.classList.add("show");
        this.positionCard(target.getBoundingClientRect());
      }
    }
  }

  hideCard() {
    this.card?.classList.remove("show");
    this.currentMid = null;
  }

  bindEvents() {
    document.addEventListener("mouseover", (e) => {
      if (!this.config.enabled) return;
      const target = e.target.closest("a, [data-user-id],[data-uid]");
      if (!target || (e.relatedTarget && target.contains(e.relatedTarget)))
        return;
      let mid = null;
      if (target.dataset.userId) mid = target.dataset.userId;
      else if (target.dataset.uid) mid = target.dataset.uid;
      else if (target.href) {
        const match = target.href.match(/space\.bilibili\.com\/(\d+)/);
        if (match) mid = match[1];
      }
      if (!mid) return;
      clearTimeout(this.hideTimer);
      if (this.currentMid === mid && this.card?.classList.contains("show"))
        return;
      clearTimeout(this.showTimer);
      this.showTimer = setTimeout(
        () => this.showCardFor(target, mid),
        this.config.delay,
      );
    });
    document.addEventListener("mouseout", (e) => {
      if (!this.config.enabled) return;
      const target = e.target.closest("a, [data-user-id],[data-uid]");
      if (!target || (e.relatedTarget && target.contains(e.relatedTarget)))
        return;
      let mid = null;
      if (target.dataset.userId) mid = target.dataset.userId;
      else if (target.dataset.uid) mid = target.dataset.uid;
      else if (target.href) {
        const match = target.href.match(/space\.bilibili\.com\/(\d+)/);
        if (match) mid = match[1];
      }
      if (!mid) return;
      clearTimeout(this.showTimer);
      this.hideTimer = setTimeout(() => this.hideCard(), 200);
    });
  }
}

window.sharpbUserInfoHover = new UserInfoHoverEngine();
