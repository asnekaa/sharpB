const VIDEO_TYPE_MAP = {
  1: "动画",
  24: "MAD·AMV",
  25: "MMD·3D",
  47: "短片·手书",
  210: "手办·模玩",
  86: "特摄",
  253: "动漫杂谈",
  27: "综合",
  13: "番剧",
  51: "资讯",
  152: "官方延伸",
  32: "完结动画",
  33: "连载动画",
  167: "国创",
  153: "国产动画",
  168: "国产原创相关",
  169: "布袋戏",
  170: "资讯",
  195: "动态漫·广播剧",
  3: "音乐",
  28: "原创音乐",
  31: "翻唱",
  30: "VOCALOID·UTAU",
  59: "演奏",
  193: "MV",
  29: "音乐现场",
  130: "音乐综合",
  243: "乐评盘点",
  244: "音乐教学",
  129: "舞蹈",
  20: "宅舞",
  154: "舞蹈综合",
  156: "舞蹈教程",
  198: "街舞",
  199: "明星舞蹈",
  200: "国风舞蹈",
  4: "游戏",
  17: "单机游戏",
  171: "电子竞技",
  172: "手机游戏",
  65: "网络游戏",
  173: "桌游棋牌",
  121: "GMV",
  136: "音游",
  19: "Mugen",
  36: "知识",
  201: "科学科普",
  124: "社科·法律·心理",
  228: "人文历史",
  207: "财经商业",
  208: "校园学习",
  209: "职业职场",
  229: "设计·创意",
  122: "野生技术协会",
  188: "科技",
  95: "数码",
  230: "软件应用",
  231: "计算机技术",
  232: "科工机械",
  233: "极客DIY",
  234: "运动",
  235: "篮球",
  249: "足球",
  164: "健身",
  236: "竞技体育",
  237: "运动文化",
  238: "运动综合",
  223: "汽车",
  245: "赛车",
  246: "改装玩车",
  247: "新能源车",
  248: "房车",
  240: "摩托车",
  227: "购车攻略",
  176: "汽车生活",
  160: "生活",
  138: "搞笑",
  250: "出行",
  251: "三农",
  239: "家居房产",
  161: "手工",
  162: "绘画",
  21: "日常",
  211: "美食",
  76: "美食制作",
  212: "美食侦探",
  213: "美食测评",
  214: "田园美食",
  215: "美食记录",
  217: "动物圈",
  218: "喵星人",
  219: "汪星人",
  221: "野生动物",
  222: "小宠异宠",
  75: "动物综合",
  119: "鬼畜",
  22: "鬼畜调教",
  26: "音MAD",
  126: "人力VOCALOID",
  216: "鬼畜剧场",
  127: "教程演示",
  155: "时尚",
  157: "美妆护肤",
  252: "仿妆cos",
  158: "穿搭",
  159: "时尚潮流",
  202: "资讯",
  203: "热点",
  204: "环球",
  205: "社会",
  206: "综合",
  5: "娱乐",
  71: "综艺",
  241: "娱乐杂谈",
  242: "粉丝创作",
  137: "明星综合",
  181: "影视",
  182: "影视杂谈",
  183: "影视剪辑",
  85: "小剧场",
  184: "预告·资讯",
  177: "纪录片",
  37: "人文·历史",
  178: "科学·探索·自然",
  179: "军事",
  180: "社会·美食·旅行",
  23: "电影",
  147: "华语电影",
  145: "欧美电影",
  146: "日本电影",
  83: "其他国家",
  11: "电视剧",
  185: "国产剧",
  187: "海外剧",
  257: "配音",
  174: "其他",
};

class VideoInfoHoverEngine {
  constructor() {
    this.config = { enabled: true, delay: 500 };
    this.card = null;
    this.showTimer = null;
    this.hideTimer = null;
    this.currentBvid = null;
    this.currentTarget = null;
    this.bindEvents();
  }

  updateConfig(config) {
    const isMasterOn = config.masterSwitch ?? true;
    this.config.enabled = isMasterOn && (config.ui?.videoInfoHover ?? true);
    this.config.aiEnabled = isMasterOn && (config.ui?.videoInfoHoverAi ?? true);
    this.config.replyEnabled =
      isMasterOn && (config.ui?.videoInfoHoverReply ?? true);
    this.config.delay = config.ui?.infoinfoHoverDelay ?? 500;
    if (!this.config.enabled) this.hideCard();
  }

  getCard() {
    if (!this.card) {
      this.card = document.createElement("div");
      this.card.id = "sharpb-video-info-card";
      document.body.appendChild(this.card);
      this.card.addEventListener("mouseenter", () =>
        clearTimeout(this.hideTimer),
      );
      this.card.addEventListener("mouseleave", () => {
        this.hideTimer = setTimeout(() => this.hideCard(), 200);
      });
      this.card.addEventListener("click", (e) => {
        const btn = e.target.closest(".sharpb-expand-btn");
        if (btn) {
          const textEl = btn.previousElementSibling;
          if (textEl) {
            const isExpanded = textEl.classList.toggle("is-expanded");
            btn.innerHTML = isExpanded ? "收起 ▴" : "展开 ▾";
            if (this.currentTarget)
              this.positionCard(this.currentTarget.getBoundingClientRect());
          }
          return;
        }
        const timeBtn = e.target.closest(".sharpb-ai-time");
        if (timeBtn && this.currentBvid) {
          const time = timeBtn.dataset.time;
          if (time) {
            window.open(
              `https://www.bilibili.com/video/${this.currentBvid}/?t=${time}`,
              "_blank",
            );
          }
        }
      });
    }
    return this.card;
  }

  formatSeconds(sec) {
    if (!sec || isNaN(sec)) return "00:00";
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => n.toString().padStart(2, "0");
    if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
    return `${pad(m)}:${pad(s)}`;
  }

  formatDate(timestamp) {
    const d = new Date(timestamp * 1000);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  renderCard(data) {
    const {
      View: view,
      Tags: tags = [],
      Conclusion: conclusion,
      Reply: reply,
    } = data;
    const type = VIDEO_TYPE_MAP[view.tid] || "未知";
    const tagsHtml = tags
      .slice(0, 6)
      .map((t) => `<span class="sharpb-tag">${t.tag_name}</span>`)
      .join("");
    const timeStr = this.formatDate(view.pubdate);
    const upName = view.owner?.name || "未知UP";
    const { formatNum } = window.sharpbUtils;
    let aiHtml = "";
    if (this.config.aiEnabled) {
      if (
        conclusion &&
        conclusion.model_result &&
        conclusion.model_result.result_type !== 0
      ) {
        const summary = conclusion.model_result.summary;
        const outline = conclusion.model_result.outline;
        let outlineHtml = "";
        if (outline && outline.length > 0) {
          outlineHtml = outline
            .map(
              (sec) => `
                        <div class="sharpb-ai-sec">
                            <div class="sharpb-ai-sec-title">${sec.title}</div>
                            ${sec.part_outline
                              .map(
                                (part) => `
                                <div class="sharpb-ai-part">
                                    <span class="sharpb-ai-time" data-time="${part.timestamp}">${this.formatSeconds(part.timestamp)}</span>
                                    <span class="sharpb-ai-content">${part.content}</span>
                                </div>
                            `,
                              )
                              .join("")}
                        </div>
                    `,
            )
            .join("");
        }
        aiHtml = `
                    <div class="sharpb-hover-ai">
                        <div class="sharpb-ai-header">
                            <svg width="16" height="16" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.53976 2.34771C8.17618 1.81736 9.12202 1.90335 9.65237 2.53976L12.1524 5.53976C12.6827 6.17618 12.5967 7.12202 11.9603 7.65237C11.3239 8.18272 10.3781 8.09673 9.84771 7.46031L7.34771 4.46031C6.81736 3.8239 6.90335 2.87805 7.53976 2.34771Z" fill="#18191c"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M21.9602 2.34771C21.3238 1.81736 20.378 1.90335 19.8476 2.53976L17.3476 5.53976C16.8173 6.17618 16.9033 7.12202 17.5397 7.65237C18.1761 8.18272 19.1219 8.09673 19.6523 7.46031L22.1523 4.46031C22.6826 3.8239 22.5967 2.87805 21.9602 2.34771Z" fill="#18191c"></path><path d="M4.78613 14.2091C4.78613 11.9263 6.44484 9.96205 8.71139 9.6903C13.2069 9.1513 16.7678 9.13141 21.3132 9.68091C23.5697 9.95371 25.2147 11.9138 25.2147 14.1868V19.192C25.2147 21.3328 23.7551 23.2258 21.6452 23.5884C16.903 24.4032 13.1705 24.2461 8.55936 23.5137C6.36235 23.1647 4.78613 21.2323 4.78613 19.0078V14.2091Z" fill="#18191c"></path></svg>
                            AI 视频总结
                        </div>
                        <div class="sharpb-ai-summary">${summary || ""}</div>
                        <div class="sharpb-ai-outline">${outlineHtml}</div>
                    </div>
                `;
      } else {
        aiHtml = `
                    <div class="sharpb-hover-ai empty">
                        <div class="sharpb-ai-header">
                            <svg width="16" height="16" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.53976 2.34771C8.17618 1.81736 9.12202 1.90335 9.65237 2.53976L12.1524 5.53976C12.6827 6.17618 12.5967 7.12202 11.9603 7.65237C11.3239 8.18272 10.3781 8.09673 9.84771 7.46031L7.34771 4.46031C6.81736 3.8239 6.90335 2.87805 7.53976 2.34771Z" fill="#9499a0"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M21.9602 2.34771C21.3238 1.81736 20.378 1.90335 19.8476 2.53976L17.3476 5.53976C16.8173 6.17618 16.9033 7.12202 17.5397 7.65237C18.1761 8.18272 19.1219 8.09673 19.6523 7.46031L22.1523 4.46031C22.6826 3.8239 22.5967 2.87805 21.9602 2.34771Z" fill="#9499a0"></path><path d="M4.78613 14.2091C4.78613 11.9263 6.44484 9.96205 8.71139 9.6903C13.2069 9.1513 16.7678 9.13141 21.3132 9.68091C23.5697 9.95371 25.2147 11.9138 25.2147 14.1868V19.192C25.2147 21.3328 23.7551 23.2258 21.6452 23.5884C16.903 24.4032 13.1705 24.2461 8.55936 23.5137C6.36235 23.1647 4.78613 21.2323 4.78613 19.0078V14.2091Z" fill="#9499a0"></path></svg>
                            该视频暂无 AI 总结
                        </div>
                    </div>
                `;
      }
    }
    let replyHtml = "";
    if (this.config.replyEnabled) {
      const replies = reply?.replies;
      if (replies && replies.length > 0) {
        let hotComment =
          replies.find((r) => r.attr === 32768) ||
          replies.reduce((l, r) => (l.like > r.like ? l : r));
        if (hotComment) {
          const member = hotComment.member;
          const content = hotComment.content;
          let message = content.message;
          if (content.emote) {
            for (const [key, emote] of Object.entries(content.emote)) {
              message = message.replaceAll(
                key,
                `<img src="${emote.url}" style="height: 1.2em; vertical-align: text-bottom; display: inline-block;">`,
              );
            }
          }
          replyHtml = `
                        <div class="sharpb-hover-reply">
                            <div class="sharpb-reply-content">
                                <span class="sharpb-reply-user">${member.uname}:</span>
                                <span class="sharpb-reply-text">${message}</span>
                            </div>
                        </div>
                    `;
        }
      }
    }
    const card = this.getCard();
    card.innerHTML = `
            <div class="sharpb-hover-content">
                <div class="sharpb-hover-title">${view.title}</div>
                <div class="sharpb-hover-meta">
                    <span class="sharpb-hover-up">UP: ${upName}</span>
                    <span class="sharpb-hover-time">${timeStr}</span>
                </div>
                <div class="sharpb-hover-desc">${view.desc || "暂无简介"}</div>
                <div class="sharpb-hover-tags">
                    <span class="sharpb-hover-type">#${type}</span>
                    ${tagsHtml}
                </div>
                <div class="sharpb-hover-stats">
                    <div>播放 <b>${formatNum(view.stat.view)}</b></div>
                    <div>弹幕 <b>${formatNum(view.stat.danmaku)}</b></div>
                    <div>点赞 <b>${formatNum(view.stat.like)}</b></div>
                    <div>硬币 <b>${formatNum(view.stat.coin)}</b></div>
                    <div>收藏 <b>${formatNum(view.stat.favorite)}</b></div>
                    <div>分享 <b>${formatNum(view.stat.share)}</b></div>
                </div>
                ${aiHtml}
                ${replyHtml}
            </div>
        `;
    requestAnimationFrame(() => {
      const checkOverflow = (selector) => {
        const el = card.querySelector(selector);
        if (el && el.scrollHeight > el.clientHeight) {
          el.insertAdjacentHTML(
            "afterend",
            `<div class="sharpb-expand-btn">展开 ▾</div>`,
          );
        }
      };
      checkOverflow(".sharpb-hover-desc");
      checkOverflow(".sharpb-reply-content");
    });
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

  async showCardFor(target, bvid) {
    this.currentBvid = bvid;
    this.currentTarget = target;
    const card = this.getCard();
    const rawTitle = target.innerText || target.title || "";
    const isTwoLines = rawTitle.length > 24;
    card.classList.remove("is-expanded");
    const skeletonAiHtml = this.config.aiEnabled
      ? `<div class="sharpb-skeleton sharpb-skel-ai"></div>`
      : "";
    card.innerHTML = `
            <div class="sharpb-skeleton sharpb-skel-title ${isTwoLines ? "is-two-lines" : ""}"></div>
            <div class="sharpb-skeleton sharpb-skel-desc"></div>
            <div class="sharpb-skeleton sharpb-skel-desc short"></div>
            <div class="sharpb-skel-tags">
                <div class="sharpb-skeleton sharpb-skel-tag"></div>
                <div class="sharpb-skeleton sharpb-skel-tag"></div>
                <div class="sharpb-skeleton sharpb-skel-tag"></div>
            </div>
            <div class="sharpb-skeleton sharpb-skel-stats"></div>
            ${skeletonAiHtml}
        `;
    card.classList.add("show");
    this.positionCard(target.getBoundingClientRect());
    try {
      const data = await window.sharpbAPI.fetchVideoInfo(bvid);
      if (this.currentBvid !== bvid) return;
      const aid = data.View.aid;
      const cid = data.View.cid;
      const up_mid = data.View.owner.mid;
      const [conclusionRes, replyRes] = await Promise.allSettled([
        this.config.aiEnabled
          ? window.sharpbAPI.fetchVideoConclusion(bvid, cid, up_mid)
          : Promise.resolve(null),
        this.config.replyEnabled
          ? window.sharpbAPI.fetchVideoReply(aid)
          : Promise.resolve(null),
      ]);
      if (this.currentBvid !== bvid) return;
      data.Conclusion =
        conclusionRes.status === "fulfilled" ? conclusionRes.value : null;
      data.Reply = replyRes.status === "fulfilled" ? replyRes.value : null;
      this.renderCard(data);
      this.positionCard(target.getBoundingClientRect());
    } catch (e) {
      if (this.currentBvid === bvid) {
        card.innerHTML = `<div class="sharpb-hover-error">获取信息失败</div>`;
      }
    }
  }

  hideCard() {
    this.card?.classList.remove("show");
    this.currentBvid = null;
  }

  bindEvents() {
    document.addEventListener("mouseover", (e) => {
      if (!this.config.enabled) return;
      const target = e.target.closest("a");
      if (
        !target?.href ||
        (e.relatedTarget && target.contains(e.relatedTarget))
      )
        return;
      const match = target.href.match(/\/video\/(BV[a-zA-Z0-9]+)/);
      if (!match) return;
      const bvid = match[1];
      clearTimeout(this.hideTimer);
      if (this.currentBvid === bvid && this.card?.classList.contains("show"))
        return;
      clearTimeout(this.showTimer);
      this.showTimer = setTimeout(
        () => this.showCardFor(target, bvid),
        this.config.delay,
      );
    });
    document.addEventListener("mouseout", (e) => {
      if (!this.config.enabled) return;
      const target = e.target.closest("a");
      if (
        !target?.href ||
        (e.relatedTarget && target.contains(e.relatedTarget))
      )
        return;
      if (!target.href.match(/\/video\/(BV[a-zA-Z0-9]+)/)) return;
      clearTimeout(this.showTimer);
      this.hideTimer = setTimeout(() => this.hideCard(), 200);
    });
  }
}

window.sharpbVideoInfoHover = new VideoInfoHoverEngine();
