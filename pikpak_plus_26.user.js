// ==UserScript==
// @name         pikpak助手plus v2 (子目录浏览版)
// @namespace    http://tampermonkey.net/
// @version      2.0.0
// @author       jdysya (增强: Claude)
// @description  支持普通页面和分享页面推送到aria2，支持弹窗内浏览子目录
// @license      MIT AND LicenseRef-MITNC-1.0
// Upstream: jdysya/pikpakHelpr-plus (MIT). LopoaySyen modifications: https://github.com/LopoaySyen/pikpakHelpr-plus-26/blob/main/LICENSE
// @icon         https://www.google.com/s2/favicons?sz=64&domain=mypikpak.com
// @match        https://mypikpak.com/*
// @require      https://cdn.jsdelivr.net/npm/vue@3.4.37/dist/vue.global.prod.js
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// ==/UserScript==

(t => {
  const a = document.createElement("style");
  a.innerText = t;
  document.head.appendChild(a);
})(`
.dialog-overlay-pp{position:fixed;top:0;left:0;width:100%;height:100%;background-color:#0009;z-index:3000}
.dialog-pp{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:linear-gradient(135deg,#fff 0%,#f8fafc 100%);z-index:10000;padding:32px;box-shadow:0 25px 50px -12px #00000040;border-radius:20px;width:90vw;max-width:800px;min-width:320px;box-sizing:border-box;backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.2);animation:ppFadeIn .3s cubic-bezier(.4,0,.2,1);display:flex;flex-direction:column;max-height:90vh;overflow:hidden}
@keyframes ppFadeIn{0%{opacity:0;transform:translate(-50%,-50%) scale(.95)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
.dialog-pp h2{text-align:center;margin-bottom:24px;font-size:24px;font-weight:700;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.dialog-pp .pp-close{position:absolute;right:20px;top:20px;width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;color:#64748b;background:rgba(248,250,252,.8);border-radius:50%;transition:all .3s;border:1px solid rgba(226,232,240,.5)}
.dialog-pp .pp-close:hover{color:#ef4444;background:rgba(254,226,226,.8)}
.pp-breadcrumb{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:10px 14px;background:rgba(99,102,241,.05);border:1px solid rgba(99,102,241,.1);border-radius:10px;margin-bottom:14px;font-size:13px;min-height:38px}
.pp-breadcrumb-item{display:flex;align-items:center;gap:4px}
.pp-breadcrumb-link{color:#6366f1;cursor:pointer;font-weight:500;padding:2px 6px;border-radius:4px;transition:background .2s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px}
.pp-breadcrumb-link:hover{background:rgba(99,102,241,.12)}
.pp-breadcrumb-link.current{color:#374151;cursor:default;font-weight:600}
.pp-breadcrumb-link.current:hover{background:transparent}
.pp-breadcrumb-sep{color:#94a3b8;font-size:14px}
.pp-toolbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding:14px 18px;background:linear-gradient(135deg,rgba(99,102,241,.05) 0%,rgba(168,85,247,.05) 100%);border-radius:12px;border:1px solid rgba(99,102,241,.1)}
.pp-toolbar input[type=checkbox]{margin-right:8px;transform:scale(1.3);accent-color:#6366f1}
.pp-toolbar label{font-weight:600;color:#374151;display:flex;align-items:center;cursor:pointer}
.pp-sort{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pp-sort label{font-size:13px;font-weight:500;color:#6b7280}
.pp-sort select{padding:7px 10px;border:2px solid #e5e7eb;background:white;color:#374151;border-radius:8px;font-size:13px;cursor:pointer}
.pp-sort select:focus{outline:none;border-color:#6366f1}
.pp-movies{flex:1;min-height:160px;overflow-y:auto;border:2px solid #f1f5f9;border-radius:16px;background:#fff;list-style:none;padding:0;margin:0 0 14px 0}
.pp-movies::-webkit-scrollbar{width:6px}
.pp-movies::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:6px}
.pp-movies li{display:flex;align-items:center;padding:13px 18px;border-bottom:1px solid rgba(226,232,240,.6);font-size:14px;color:#334155;transition:background .15s}
.pp-movies li:last-child{border-bottom:none}
.pp-movies li.pp-folder-row{cursor:pointer}
.pp-movies li.pp-folder-row:hover{background:linear-gradient(135deg,rgba(99,102,241,.07) 0%,rgba(168,85,247,.07) 100%)}
.pp-movies li.pp-file-row:hover{background:rgba(248,250,252,.8)}
.pp-movies li input[type=checkbox]{margin-right:14px;transform:scale(1.2);accent-color:#6366f1;flex-shrink:0}
.pp-movies .pp-icon{margin-right:10px;font-size:1.4em;flex-shrink:0}
.pp-movies .pp-fname{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-grow:1}
.pp-movies .pp-finfo{margin-left:auto;color:#64748b;font-size:12px;padding:3px 7px;background:rgba(248,250,252,.8);border-radius:6px;white-space:nowrap;max-width:30%;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}
.pp-movies .pp-folder-arrow{margin-left:8px;color:#94a3b8;font-size:14px;flex-shrink:0}
.pp-movies-empty{padding:40px;text-align:center;color:#94a3b8;font-size:14px}
.pp-loading{padding:40px;text-align:center;color:#6366f1}
.pp-loading-spinner{display:inline-block;width:28px;height:28px;border:3px solid rgba(99,102,241,.2);border-top-color:#6366f1;border-radius:50%;animation:ppSpin .8s linear infinite;margin-bottom:10px}
@keyframes ppSpin{to{transform:rotate(360deg)}}
.pp-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:18px;border-top:1px solid rgba(226,232,240,.6);flex-shrink:0;margin-top:auto}
.pp-btn{padding:12px 24px;border:none;border-radius:12px;cursor:pointer;font-size:15px;font-weight:600;transition:all .3s}
.pp-btn:disabled{opacity:.6;cursor:not-allowed;transform:none!important}
.pp-btn-primary{background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%);color:#fff;box-shadow:0 4px 14px #6366f14d}
.pp-btn-primary:hover:not(:disabled){background:linear-gradient(135deg,#5b21b6 0%,#7c3aed 100%);transform:translateY(-2px)}
.pp-btn-secondary{background:linear-gradient(135deg,#f8fafc 0%,#e2e8f0 100%);color:#475569;border:2px solid #cbd5e1}
.pp-btn-retry{background:linear-gradient(135deg,#fef3c7 0%,#fde68a 100%);color:#92400e;border:2px solid #f59e0b;font-size:14px}
.pp-btn-retry:hover:not(:disabled){background:linear-gradient(135deg,#fde68a 0%,#fcd34d 100%);transform:translateY(-2px)}
.pp-btn-secondary:hover:not(:disabled){background:linear-gradient(135deg,#e2e8f0 0%,#cbd5e1 100%);transform:translateY(-2px)}
.pp-conn{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;margin-bottom:14px;background:#f8f9fa;border-radius:8px;border:1px solid #e9ecef}
.pp-dot{width:9px;height:9px;border-radius:50%;display:inline-block;margin-right:7px;flex-shrink:0}
.pp-dot.connected{background:#52c41a}
.pp-dot.disconnected{background:#ff4d4f}
.pp-dot.testing{background:#1890ff;animation:ppPulse 1s infinite}
.pp-dot.unknown{background:#d9d9d9}
@keyframes ppPulse{0%,100%{opacity:1}50%{opacity:.4}}
.pp-conn-text{font-size:13px;color:#666;font-weight:500}
.pp-test-btn{padding:5px 10px;font-size:12px;border:1px solid #d9d9d9;border-radius:4px;background:white;color:#666;cursor:pointer}
.pp-test-btn:disabled{opacity:.6;cursor:not-allowed}
.pp-sel-count{font-size:12px;color:#6b7280;margin-left:8px;font-weight:400}
.pp-cfg-overlay{position:fixed;top:0;left:0;width:100%;height:100%;background:#0009;z-index:3001}
.pp-cfg-dialog{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;z-index:10001;padding:30px;box-shadow:0 5px 15px #0000004d;border-radius:10px;width:90%;max-width:500px;box-sizing:border-box}
.pp-cfg-dialog h2{text-align:center;color:#333;margin-bottom:20px}
.pp-cfg-close{position:absolute;right:15px;top:15px;font-size:30px;cursor:pointer;color:#999}
.pp-cfg-list{margin-top:20px;list-style:none;padding:0}
.pp-cfg-list li{margin-bottom:15px}
.pp-cfg-label{font-weight:700;margin-bottom:5px;display:block;color:#555}
.pp-cfg-list input[type=text]{width:100%;padding:10px;border:1px solid #dcdfe6;border-radius:4px;box-sizing:border-box;font-size:14px}
.pp-cfg-list input[type=text]:focus{border-color:#409eff;outline:none}
.pp-cfg-footer{margin-top:20px;display:flex;justify-content:flex-end;gap:12px}
.pp-guide{font-size:12px;color:#909399;margin-top:5px;line-height:1.5}
.pp-toast{padding:14px 20px;position:fixed;top:28px;left:50%;transform:translate(-50%);color:#fff;border-radius:8px;box-shadow:0 4px 12px #00000026;font-size:14px;z-index:20000;min-width:280px;text-align:center;display:flex;align-items:center;gap:10px}
.pp-toast-success{background:rgba(103,194,58,.9)}
.pp-toast-error{background:rgba(245,108,108,.9)}
.pp-toast-warning{background:rgba(230,162,60,.9)}
.pp-toast-info{background:rgba(64,158,255,.9)}
.pp-progress{padding:12px 14px;margin-bottom:14px;background:#f8f9fa;border-radius:8px;border:1px solid #e9ecef}
.pp-progress-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.pp-progress-label{font-size:13px;font-weight:600;color:#374151}
.pp-progress-pct{font-size:13px;font-weight:700;color:#6366f1}
.pp-progress-track{height:8px;background:#e5e7eb;border-radius:4px;overflow:hidden}
.pp-progress-bar{height:100%;border-radius:4px;transition:width .3s ease;background:linear-gradient(90deg,#6366f1,#8b5cf6)}
.pp-progress-bar.scanning{background:linear-gradient(90deg,#f59e0b,#f97316);animation:ppBarPulse 1.2s ease-in-out infinite}
.pp-progress-sub{margin-top:6px;font-size:12px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes ppBarPulse{0%,100%{opacity:1}50%{opacity:.6}}
.pp-conflict{display:flex;align-items:center;gap:8px;padding:10px 14px;margin-bottom:14px;background:#f8f9fa;border-radius:8px;border:1px solid #e9ecef;flex-wrap:wrap}
.pp-conflict-label{font-size:13px;font-weight:600;color:#555;white-space:nowrap}
.pp-conflict-opts{display:flex;gap:6px;flex-wrap:wrap}
.pp-conflict-opt{display:flex;align-items:center;gap:5px;padding:5px 10px;border:2px solid #e5e7eb;border-radius:8px;cursor:pointer;font-size:13px;color:#374151;background:#fff;transition:all .2s;user-select:none}
.pp-conflict-opt:hover{border-color:#6366f1;background:rgba(99,102,241,.05)}
.pp-conflict-opt.active{border-color:#6366f1;background:rgba(99,102,241,.1);color:#6366f1;font-weight:600}
.pp-float{position:fixed;z-index:9999;user-select:none}
.pp-float-btn{display:flex;align-items:center;justify-content:center;width:50px;height:50px;background:linear-gradient(135deg,#409eff,#66b1ff);border-radius:50%;cursor:pointer;box-shadow:0 4px 12px #409eff4d;color:#fff;transition:all .3s}
.pp-float-btn:hover{transform:scale(1.05)}
`);

(function (vue) {
  "use strict";

  var monkeyWindow = window;
  var GM_xmlhttpRequest = (() => monkeyWindow.GM_xmlhttpRequest)();

  // ===================== 工具函数 =====================

  function getPlatform() {
    let u = navigator.userAgent;
    if (u.indexOf("Android") > -1 || u.indexOf("Adr") > -1) return "Android";
    if (u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)) return "IOS";
    return "PC";
  }

  function postGM(url, data) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: "POST",
        url,
        headers: { "content-type": "application/json" },
        data: JSON.stringify(data),
        responseType: "json",
        onload: (res) => res.response ? resolve(res.response) : reject(res),
        onerror: (err) => reject(err)
      });
    });
  }

  function pushToAria(url, data) {
    if (["Android", "IOS"].includes(getPlatform()) && !GM_xmlhttpRequest) {
      return fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      }).then(r => r.json());
    }
    return postGM(url, data);
  }

  // ===================== 认证信息 =====================

  function getAuthInfo() {
    let token = "", captcha = "", clientId = "", userId = "";
    for (let i = 0; i < localStorage.length; i++) {
      let key = localStorage.key(i);
      if (!key) continue;
      try {
        if (key.startsWith("credentials")) {
          let d = JSON.parse(localStorage.getItem(key));
          if (d && d.access_token) {
            token = (d.token_type || "Bearer") + " " + d.access_token;
            clientId = key.replace("credentials_", "");
          }
        }
        if (key.startsWith("captcha")) {
          let d = JSON.parse(localStorage.getItem(key));
          if (d && d.captcha_token) captcha = d.captcha_token;
        }
      } catch (e) {}
    }
    try {
      userId = JSON.parse(atob(token.split(" ")[1].split(".")[1])).sub || "";
    } catch (e) {}
    return { token, captcha, clientId, userId, deviceId: localStorage.getItem("deviceid") || "" };
  }

  function buildHeaders() {
    let { token, captcha, clientId, userId, deviceId } = getAuthInfo();
    return {
      "Authorization": token,
      "x-device-id": deviceId,
      "x-captcha-token": captcha,
      "x-client-id": clientId,
      "x-user-id": userId,
      "content-type": "application/json",
      "Accept-Language": "en-US"
    };
  }

  // ===================== 并发控制工具 =====================

  // 并发池：同时最多 concurrency 个任务并发执行，任意一个失败不影响其他
  async function concurrentPool(items, concurrency, taskFn) {
    const results = new Array(items.length);
    let index = 0;
    async function worker() {
      while (index < items.length) {
        const i = index++;
        try {
          results[i] = { ok: true, value: await taskFn(items[i], i) };
        } catch (e) {
          results[i] = { ok: false, error: e };
        }
      }
    }
    const workers = Array.from({ length: Math.min(concurrency, items.length) }, worker);
    await Promise.all(workers);
    return results;
  }

  // ===================== 页面类型 =====================

  function isSharePage() {
    return window.location.pathname.startsWith("/s/");
  }

  function getShareId() {
    return window.location.pathname.split("/s/")[1].split("/")[0];
  }

  // ===================== 当前目录 ID 检测（分享页子目录定位）=====================

  // 用 PerformanceObserver 实时监听，从页面自身请求提取 parent_id
  const _detectedParentId = { value: null };

  (function installObserver() {
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const url = entry.name;
          if (url.includes("share/detail") && url.includes("parent_id=")) {
            const m = url.match(/parent_id=([^&]+)/);
            if (m && m[1] && m[1] !== "undefined") {
              _detectedParentId.value = decodeURIComponent(m[1]);
            }
          }
        }
      });
      obs.observe({ type: "resource", buffered: true });
    } catch (e) {}
  })();

  // 也从已有 performance entries 里捞一遍（页面已加载完的情况）
  function scanExistingEntries() {
    try {
      const entries = performance.getEntriesByType("resource");
      // 优先取最近一次
      for (let i = entries.length - 1; i >= 0; i--) {
        const url = entries[i].name;
        if (url.includes("share/detail") && url.includes("parent_id=")) {
          const m = url.match(/parent_id=([^&]+)/);
          if (m && m[1] && m[1] !== "undefined") {
            _detectedParentId.value = decodeURIComponent(m[1]);
            return;
          }
        }
      }
    } catch (e) {}
  }

  // ===================== API =====================

  // 获取分享信息（含 pass_code_token 和根文件列表）
  async function fetchShareInfo() {
    let shareId = getShareId();
    let res = await fetch(
      `https://api-drive.mypikpak.com/drive/v1/share?share_id=${shareId}`,
      { headers: buildHeaders() }
    );
    let data = await res.json();
    if (data.share_status !== "OK") {
      throw new Error("分享不存在或已失效: " + (data.share_status_text || data.share_status));
    }
    return {
      shareId,
      passCodeToken: data.pass_code_token,
      rootFiles: data.files || []
    };
  }

  // 获取分享子目录文件列表
  async function fetchShareList(parentId, shareId, passCodeToken) {
    let url = `https://api-drive.mypikpak.com/drive/v1/share/detail?limit=100&thumbnail_size=SIZE_LARGE&share_id=${shareId}&parent_id=${parentId}&pass_code_token=${encodeURIComponent(passCodeToken)}`;
    let res = await fetch(url, { headers: buildHeaders() });
    let data = await res.json();
    if (data.error_description) throw new Error(data.error_description);
    return { files: data.files || [] };
  }

  // ===================== 下载链接缓存（拦截页面自身请求）=====================
  // 页面在浏览/播放文件时会自己调用 API，我们拦截这些响应，缓存其中的下载链接
  const _dlCache = {}; // fileId -> { url, name }

  (function hookFetch() {
    const origFetch = window.fetch.bind(window);
    window.fetch = async function(...args) {
      const res = await origFetch(...args);
      try {
        const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
        // 只处理 PikPak API 响应
        if (url.includes('api-drive.mypikpak.com')) {
          const clone = res.clone();
          clone.json().then(data => {
            // 遍历 files 数组，缓存有下载链接的文件
            const files = data.files || (data.file ? [data.file] : []);
            // 也处理单文件响应（GET /drive/v1/files/{id}）
            if (data.id && data.name) files.push(data);
            for (const f of files) {
              if (!f || !f.id) continue;
              const link = _extractLink(f);
              if (link) _dlCache[f.id] = { url: link, name: f.name };
            }
          }).catch(() => {});
        }
      } catch(e) {}
      return res;
    };
  })();

  // 从文件对象中提取最佳下载链接
  function _extractLink(f) {
    if (!f) return null;
    if (f.web_content_link) return f.web_content_link;
    const linkObj = f.links && (f.links["application/octet-stream"] || Object.values(f.links)[0]);
    if (linkObj && linkObj.url) return linkObj.url;
    if (f.medias && f.medias.length > 0) {
      const origin = f.medias.find(m => m.is_origin && m.is_visible && m.link && m.link.url)
                  || f.medias.find(m => m.link && m.link.url);
      if (origin) return origin.link.url;
    }
    return null;
  }

  // 获取分享单个文件详情（含下载链接）— 三级 fallback
  async function fetchShareFileDetail(fileId, shareId, passCodeToken) {
    // 1. 优先从页面拦截缓存中取
    if (_dlCache[fileId]) {
      return { web_content_link: _dlCache[fileId].url, name: _dlCache[fileId].name };
    }

    // 2. 调用 share/file_info 接口（专门用于获取分享文件下载信息）
    try {
      const infoUrl = `https://api-drive.mypikpak.com/drive/v1/share/file_info?share_id=${shareId}&file_id=${fileId}&pass_code_token=${encodeURIComponent(passCodeToken)}`;
      const infoRes = await fetch(infoUrl, { headers: buildHeaders() });
      const infoData = await infoRes.json();
      const f = infoData.file_info || infoData;
      const link = _extractLink(f);
      if (link) return { web_content_link: link, name: f.name };
    } catch(e) {}

    // 3. 兜底：share/detail 加 with_extra 参数
    const url = `https://api-drive.mypikpak.com/drive/v1/share/detail?share_id=${shareId}&file_id=${fileId}&pass_code_token=${encodeURIComponent(passCodeToken)}&with_extra=true`;
    const res = await fetch(url, { headers: buildHeaders() });
    const data = await res.json();
    if (data.error_description) throw new Error(data.error_description);
    const f = (data.files || []).find(f => f.id === fileId) || data.files?.[0];
    if (!f) throw new Error("未找到文件信息");

    const link = _extractLink(f);
    if (!link) {
      throw new Error(`无法获取下载链接（文件: ${f.name}）。请先在页面上打开该文件/点击下载，再重新推送。`);
    }
    return { web_content_link: link, name: f.name };
  }

  // 获取普通网盘文件列表
  async function fetchNormalList(parentId) {
    let url;
    if (parentId === "recent") {
      url = `https://api-drive.mypikpak.com/drive/v1/events?thumbnail_size=SIZE_MEDIUM&limit=100`;
    } else {
      url = `https://api-drive.mypikpak.com/drive/v1/files?thumbnail_size=SIZE_MEDIUM&limit=500&parent_id=${parentId}&with_audit=true&filters=%7B%22phase%22%3A%7B%22eq%22%3A%22PHASE_TYPE_COMPLETE%22%7D%2C%22trashed%22%3A%7B%22eq%22%3Afalse%7D%7D`;
    }
    let res = await fetch(url, { headers: buildHeaders() });
    let data = await res.json();
    if (parentId === "recent") {
      return { files: (data.events || []).map(e => e.reference_resource).filter(Boolean) };
    }
    return data;
  }

  // 获取普通文件下载链接
  async function fetchNormalDownload(id) {
    let res = await fetch(
      `https://api-drive.mypikpak.com/drive/v1/files/${id}?with_extra=true`,
      { headers: buildHeaders() }
    );
    let data = await res.json();
    const link = extractDownloadLink(data);
    return { web_content_link: link, name: data.name };
  }

  // ===================== Vue 组件 =====================

  // ---- Toast ----
  const ToastComp = {
    setup(_, { expose }) {
      const show = vue.ref(false);
      const type = vue.ref("info");
      const msg = vue.ref("");
      let timer = null;
      const open = (message, t = "info") => {
        if (timer) clearTimeout(timer);
        msg.value = message;
        type.value = t;
        show.value = true;
        timer = setTimeout(() => show.value = false, 3500);
      };
      expose({ open });
      return () => show.value
        ? vue.h("div", { class: `pp-toast pp-toast-${type.value}` }, [
            vue.h("span", { style: "font-weight:bold;font-size:18px;flex-shrink:0" },
              type.value === "success" ? "✓" : type.value === "error" ? "✕" : type.value === "warning" ? "⚠" : "ℹ"),
            vue.h("span", msg.value)
          ])
        : vue.createCommentVNode("");
    }
  };

  // ---- FloatingButton ----
  const FloatingBtn = {
    props: { show: { type: Boolean, default: true } },
    emits: ["click"],
    setup(props, { emit }) {
      const el = vue.ref(null);
      const pos = vue.ref({ x: 0, y: 150 });
      const dragging = vue.ref(false);
      const offset = vue.ref({ x: 0, y: 0 });
      const moved = vue.ref(false);

      vue.onMounted(() => {
        pos.value.x = window.innerWidth - 80;
        window.addEventListener("resize", () => {
          pos.value.x = Math.min(pos.value.x, window.innerWidth - 60);
          pos.value.y = Math.min(pos.value.y, window.innerHeight - 60);
        });
      });

      const onMousedown = (e) => {
        dragging.value = true;
        moved.value = false;
        const rect = el.value.getBoundingClientRect();
        offset.value = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        document.addEventListener("mousemove", onMousemove);
        document.addEventListener("mouseup", onMouseup);
        e.preventDefault();
      };
      const onMousemove = (e) => {
        if (!dragging.value) return;
        moved.value = true;
        pos.value.x = Math.max(0, Math.min(e.clientX - offset.value.x, window.innerWidth - 60));
        pos.value.y = Math.max(0, Math.min(e.clientY - offset.value.y, window.innerHeight - 60));
      };
      const onMouseup = () => {
        dragging.value = false;
        document.removeEventListener("mousemove", onMousemove);
        document.removeEventListener("mouseup", onMouseup);
      };
      const onClick = (e) => {
        e.stopPropagation();
        if (!moved.value) emit("click");
      };

      return () => props.show
        ? vue.h("div", {
            ref: el,
            class: "pp-float",
            style: { left: pos.value.x + "px", top: pos.value.y + "px" }
          }, [
            vue.h("div", {
              class: "pp-float-btn",
              onClick,
              onMousedown: (e) => { e.stopPropagation(); onMousedown(e); }
            }, [
              vue.h("svg", { width: 24, height: 24, viewBox: "0 0 24 24", fill: "currentColor" }, [
                vue.h("path", { d: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" })
              ])
            ])
          ])
        : vue.createCommentVNode("");
    }
  };

  // ---- ConfigDialog ----
  const ConfigDialog = {
    props: { show: Boolean },
    emits: ["close", "msg"],
    setup(props, { emit }) {
      const form = vue.reactive({
        host: localStorage.getItem("ariaHost") || "",
        path: localStorage.getItem("ariaPath") || "",
        token: localStorage.getItem("ariaToken") || "",
        params: localStorage.getItem("ariaParams") || "",
        retryCount: localStorage.getItem("ppRetryCount") || "3"
      });
      const connState = vue.ref("unknown");
      const testing = vue.ref(false);
      const connText = vue.computed(() => ({
        connected: "Aria2连接正常", disconnected: "Aria2连接失败",
        testing: "正在测试...", unknown: "连接状态未知"
      }[connState.value]));

      const testConn = async () => {
        if (!form.host) { emit("msg", "请先填写RPC地址", "warning"); return; }
        testing.value = true; connState.value = "testing";
        try {
          let res = await pushToAria(form.host, {
            jsonrpc: "2.0", method: "aria2.getVersion", id: 1,
            params: form.token ? [`token:${form.token}`] : []
          });
          connState.value = res && res.result ? "connected" : "disconnected";
          if (connState.value === "disconnected") emit("msg", "Aria2连接失败", "error");
        } catch (e) {
          connState.value = "disconnected";
          emit("msg", "连接失败: " + (e.message || "请检查配置"), "error");
        } finally { testing.value = false; }
      };

      const save = () => {
        if (form.path && !form.path.endsWith("/") && !form.path.endsWith("\\")) form.path += "/";
        localStorage.setItem("ariaHost", form.host);
        localStorage.setItem("ariaPath", form.path);
        localStorage.setItem("ariaToken", form.token);
        localStorage.setItem("ariaParams", form.params);
        localStorage.setItem("ppRetryCount", String(Math.max(0, parseInt(form.retryCount) || 0)));
        emit("msg", "配置保存成功！", "success");
        emit("close");
      };

      vue.onMounted(() => { if (form.host) testConn(); });

      const fields = [
        ["host", "RPC地址", "http://127.0.0.1:6800/jsonrpc", "Aria2 RPC服务地址，通常是 http://127.0.0.1:6800/jsonrpc"],
        ["token", "RPC密钥", "没有请留空", "在aria2配置中设置了rpc-secret则填写，否则留空"],
        ["path", "下载路径", "/downloads/", "文件保存路径，例如 /downloads/ 或 D:\\Downloads\\"],
        ["params", "其他参数", "user-agent=xxx;split=10", "额外参数以分号分隔，例如 user-agent=Mozilla;split=10"]
      ];
      const numFields = [
        ["retryCount", "自动重试次数", "0", "推送失败后自动重试的次数，0 表示不重试，最多 10 次"]
      ];

      return () => {
        if (!props.show) return vue.createCommentVNode("");
        return vue.h("div", null, [
          vue.h("div", { class: "pp-cfg-overlay", onClick: () => emit("close") }),
          vue.h("div", { class: "pp-cfg-dialog" }, [
            vue.h("h2", null, "配置 Aria2"),
            vue.h("span", { class: "pp-cfg-close", onClick: () => emit("close") }, "×"),
            vue.h("div", { class: "pp-conn", style: "margin-bottom:20px" }, [
              vue.h("span", { style: "display:flex;align-items:center" }, [
                vue.h("span", { class: `pp-dot ${connState.value}` }),
                vue.h("span", { class: "pp-conn-text" }, connText.value)
              ]),
              vue.h("button", { class: "pp-test-btn", onClick: testConn, disabled: testing.value },
                testing.value ? "测试中..." : "测试连接")
            ]),
            vue.h("ul", { class: "pp-cfg-list" },
              [
                ...fields.map(([field, label, placeholder, guide]) =>
                  vue.h("li", { key: field }, [
                    vue.h("span", { class: "pp-cfg-label" }, label),
                    vue.h("input", {
                      type: "text", placeholder,
                      value: form[field],
                      onInput: e => form[field] = e.target.value
                    }),
                    vue.h("p", { class: "pp-guide" }, guide)
                  ])
                ),
                ...numFields.map(([field, label, placeholder, guide]) =>
                  vue.h("li", { key: field }, [
                    vue.h("span", { class: "pp-cfg-label" }, label),
                    vue.h("div", { style: "display:flex;align-items:center;gap:10px" }, [
                      vue.h("input", {
                        type: "number", min: "0", max: "10", placeholder,
                        value: form[field],
                        style: "width:80px;padding:10px;border:1px solid #dcdfe6;border-radius:4px;font-size:14px;text-align:center",
                        onInput: e => form[field] = e.target.value
                      }),
                      vue.h("span", { style: "font-size:13px;color:#909399" }, "次（0 = 不自动重试，最多 10 次）")
                    ]),
                    vue.h("p", { class: "pp-guide" }, guide)
                  ])
                )
              ]
            ),
            vue.h("div", { class: "pp-cfg-footer" }, [
              vue.h("button", { class: "pp-btn pp-btn-primary", onClick: save }, "保存")
            ])
          ])
        ]);
      };
    }
  };

  // ---- DownloadDialog ----
  const DownloadDialog = {
    props: { show: Boolean },
    emits: ["close", "msg", "openConfig"],
    setup(props, { emit }) {
      // 文件列表与选中
      const list = vue.ref([]);
      const selected = vue.ref([]);
      const checkedAll = vue.ref(false);
      const sortBy = vue.ref("name");
      const sortDir = vue.ref("asc");
      const loading = vue.ref(false);

      // Aria2 连接状态
      const connState = vue.ref("unknown");
      const testing = vue.ref(false);
      const pushing = vue.ref(false);
      // 进度状态
      const progress = vue.reactive({
        show: false,
        phase: "scan",   // "scan" | "push"
        scannedFolders: 0,
        foundFiles: 0,
        total: 0,
        done: 0,
        success: 0,
        fail: 0,
        currentName: ""
      });
      // 失败文件列表，用于重试
      const failedItems = vue.ref([]);

      const progressPct = vue.computed(() => {
        if (progress.phase === "scan") return 100; // 扫描阶段进度条脉冲，不算百分比
        if (!progress.total) return 0;
        return Math.round(progress.done / progress.total * 100);
      });

      // 文件冲突处理模式: "rename"（自动重命名）| "overwrite"（覆盖）| "skip"（跳过）
      const conflictMode = vue.ref(localStorage.getItem("ppConflictMode") || "rename");
      const setConflict = (mode) => {
        conflictMode.value = mode;
        localStorage.setItem("ppConflictMode", mode);
      };

      // 分享模式信息
      const shareMode = vue.ref(false);
      let shareId = "";
      let passCodeToken = "";

      // ===== 目录栈（面包屑导航）=====
      // 每项: { id: string|null, name: string }
      // id=null 表示根目录
      const dirStack = vue.ref([]);

      const connText = vue.computed(() => ({
        connected: "Aria2连接正常", disconnected: "Aria2连接失败",
        testing: "正在测试...", unknown: "连接状态未知"
      }[connState.value]));

      const selectedCount = vue.computed(() => selected.value.length);

      // ===== 加载目录内容 =====
      const loadDir = async (dirId, dirName) => {
        loading.value = true;
        list.value = [];
        selected.value = [];
        checkedAll.value = false;

        try {
          let files = [];
          if (shareMode.value) {
            if (dirId === null) {
              // 根目录：从 shareInfo 中已有
              files = await _loadShareRoot();
            } else {
              let result = await fetchShareList(dirId, shareId, passCodeToken);
              files = result.files || [];
            }
          } else {
            let result = await fetchNormalList(dirId || "");
            files = result.files || [];
          }

          list.value = files.map(f => ({
            id: f.id, name: f.name, type: f.kind,
            created_time: f.created_time, modified_time: f.modified_time,
            size: f.size, file_category: f.file_category
          }));
          doSort();
          emit("msg", `共 ${list.value.length} 个项目`, "success");
        } catch (e) {
          emit("msg", "加载失败: " + e.message, "error");
        } finally {
          loading.value = false;
        }
      };

      // 缓存 shareInfo 中的 rootFiles，避免重复请求
      let _cachedRootFiles = null;
      const _loadShareRoot = async () => {
        if (_cachedRootFiles) return _cachedRootFiles;
        let info = await fetchShareInfo();
        shareId = info.shareId;
        passCodeToken = info.passCodeToken;
        _cachedRootFiles = info.rootFiles;
        return _cachedRootFiles;
      };

      // ===== 进入子目录 =====
      const enterFolder = async (item) => {
        dirStack.value.push({ id: item.id, name: item.name });
        await loadDir(item.id, item.name);
      };

      // ===== 面包屑点击（回到某一级）=====
      const gotoLevel = async (index) => {
        // index=-1 表示根目录（根占位节点）
        if (index === -1) {
          dirStack.value = [];
          await loadDir(null, "根目录");
        } else {
          dirStack.value = dirStack.value.slice(0, index + 1);
          const dir = dirStack.value[index];
          await loadDir(dir.id, dir.name);
        }
      };

      // ===== 初始加载 =====
      vue.watch(() => props.show, async (val) => {
        if (!val) return;

        // 重置
        list.value = [];
        selected.value = [];
        checkedAll.value = false;
        pushing.value = false;
        dirStack.value = [];
        _cachedRootFiles = null;
        shareMode.value = isSharePage();
        shareId = "";
        passCodeToken = "";

        emit("msg", "正在加载文件列表...", "info");
        loading.value = true;

        try {
          if (shareMode.value) {
            // 扫描已有 performance entries，尝试定位当前子目录
            scanExistingEntries();

            // 先加载 shareInfo（获取 pass_code_token）
            let info = await fetchShareInfo();
            shareId = info.shareId;
            passCodeToken = info.passCodeToken;
            _cachedRootFiles = info.rootFiles;

            // 如果检测到了当前页面的 parent_id，且不是根目录的某个文件
            const detectedId = _detectedParentId.value;
            const isInRoot = !detectedId || info.rootFiles.some(f => f.id === detectedId);

            if (detectedId && !isInRoot) {
              // 尝试加载检测到的子目录
              emit("msg", "检测到子目录，正在加载...", "info");
              try {
                let result = await fetchShareList(detectedId, shareId, passCodeToken);
                if (result.files && result.files.length >= 0) {
                  list.value = result.files.map(f => ({
                    id: f.id, name: f.name, type: f.kind,
                    created_time: f.created_time, modified_time: f.modified_time,
                    size: f.size, file_category: f.file_category
                  }));
                  dirStack.value = [{ id: detectedId, name: "当前目录" }];
                  doSort();
                  emit("msg", `已定位当前子目录，共 ${list.value.length} 个项目`, "success");
                  loading.value = false;
                  setTimeout(testConn, 500);
                  return;
                }
              } catch (e) {
                // 子目录加载失败，回退到根目录
              }
            }

            // 加载根目录
            list.value = info.rootFiles.map(f => ({
              id: f.id, name: f.name, type: f.kind,
              created_time: f.created_time, modified_time: f.modified_time,
              size: f.size, file_category: f.file_category
            }));
            doSort();
            emit("msg", `共 ${list.value.length} 个项目`, "success");

          } else {
            // 普通页面
            let parentId = window.location.href.split("/").pop();
            if (parentId === "all") parentId = "";
            let result = await fetchNormalList(parentId);
            let files = result.files || [];
            list.value = files.map(f => ({
              id: f.id, name: f.name, type: f.kind,
              created_time: f.created_time, modified_time: f.modified_time,
              size: f.size, file_category: f.file_category
            }));
            doSort();
            emit("msg", `共 ${list.value.length} 个项目`, "success");
          }
        } catch (e) {
          emit("msg", "加载失败: " + e.message, "error");
        } finally {
          loading.value = false;
        }

        setTimeout(testConn, 500);
      });

      const close = () => {
        selected.value = [];
        checkedAll.value = false;
        pushing.value = false;
        failedItems.value = [];
        progress.show = false;
        emit("close");
      };

      const testConn = async () => {
        if (testing.value) return;
        testing.value = true; connState.value = "testing";
        try {
          let host = localStorage.getItem("ariaHost") || "";
          let token = localStorage.getItem("ariaToken") || "";
          if (!host) throw new Error("未配置");
          let res = await pushToAria(host, {
            jsonrpc: "2.0", method: "aria2.getVersion", id: 1,
            params: token ? [`token:${token}`] : []
          });
          connState.value = res && res.result ? "connected" : "disconnected";
        } catch (e) {
          connState.value = "disconnected";
        } finally { testing.value = false; }
      };

      const onCheckAll = () => {
        selected.value = checkedAll.value ? list.value.map((_, i) => i) : [];
      };
      const onCheck = () => {
        checkedAll.value = selected.value.length === list.value.length && list.value.length > 0;
      };

      const doSort = () => {
        const savedIds = new Set(selected.value.map(i => list.value[i]?.id));
        list.value.sort((a, b) => {
          if (a.type === "drive#folder" && b.type !== "drive#folder") return -1;
          if (a.type !== "drive#folder" && b.type === "drive#folder") return 1;
          let av = a[sortBy.value], bv = b[sortBy.value];
          if (sortBy.value === "size") { av = parseInt(av) || 0; bv = parseInt(bv) || 0; }
          else if (sortBy.value.includes("time")) { av = new Date(av).getTime(); bv = new Date(bv).getTime(); }
          let cmp = av > bv ? 1 : av < bv ? -1 : 0;
          return sortDir.value === "asc" ? cmp : -cmp;
        });
        selected.value = [];
        list.value.forEach((item, i) => { if (savedIds.has(item.id)) selected.value.push(i); });
      };

      const fmtBytes = (b) => {
        if (!b || b == 0) return "";
        const s = ["B", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(b) / Math.log(1024));
        return (b / Math.pow(1024, i)).toFixed(1) + " " + s[i];
      };

      const fmtInfo = (item) => {
        if (sortBy.value === "size") return item.size ? fmtBytes(parseInt(item.size)) : "";
        if (sortBy.value === "created_time") return item.created_time ? new Date(item.created_time).toLocaleDateString() : "";
        if (sortBy.value === "modified_time") return item.modified_time ? new Date(item.modified_time).toLocaleDateString() : "";
        if (sortBy.value === "file_category") return item.file_category || "";
        return item.size ? fmtBytes(parseInt(item.size)) : "";
      };

      // 递归展开所有文件夹（BFS 按层并发，同层文件夹同时扫描）
      const FOLDER_CONCURRENCY = 4; // 同时扫描的文件夹数
      const expandAll = async () => {
        const picked = selected.value.map(i => list.value[i]);
        const allFiles = [];
        const stackPrefix = dirStack.value.map(d => d.name).join("/");

        // 初始化待扫描队列
        let pendingFolders = [];
        picked.forEach(item => {
          if (item.type === "drive#folder") {
            const folderPath = stackPrefix ? `${stackPrefix}/${item.name}` : item.name;
            pendingFolders.push({ ...item, path: folderPath });
          } else {
            allFiles.push({ ...item, path: stackPrefix });
          }
        });

        let totalScanned = 0;
        progress.show = true;
        progress.phase = "scan";
        progress.scannedFolders = 0;
        progress.foundFiles = allFiles.length;
        progress.currentName = "";

        // BFS：每轮把当前层所有文件夹并发扫描，下一层再并发
        while (pendingFolders.length > 0) {
          const currentLayer = pendingFolders.splice(0);
          totalScanned += currentLayer.length;
          progress.scannedFolders = totalScanned;

          const nextFolders = [];
          await concurrentPool(currentLayer, FOLDER_CONCURRENCY, async (folder) => {
            progress.currentName = folder.name;
            let result = shareMode.value
              ? await fetchShareList(folder.id, shareId, passCodeToken)
              : await fetchNormalList(folder.id);
            for (const f of (result.files || [])) {
              if (f.kind === "drive#folder") {
                nextFolders.push({ id: f.id, name: f.name, type: f.kind, path: `${folder.path}/${f.name}` });
              } else {
                allFiles.push({ ...f, path: folder.path });
                progress.foundFiles = allFiles.length;
              }
            }
          });

          pendingFolders = nextFolders;
        }
        emit("msg", `扫描完成，共找到 ${allFiles.length} 个文件`, "success");
        return allFiles;
      };

      const doPush = async () => {
        if (pushing.value) { emit("msg", "推送进行中，请稍候", "warning"); return; }
        if (selected.value.length === 0) { emit("msg", "请先勾选文件", "warning"); return; }
        const host = localStorage.getItem("ariaHost") || "";
        if (!host) { emit("msg", "请先配置Aria2", "error"); emit("openConfig"); return; }

        pushing.value = true;
        const ariaPath = localStorage.getItem("ariaPath") || "";
        const ariaToken = localStorage.getItem("ariaToken") || "";
        const ariaParams = localStorage.getItem("ariaParams") || "";

        emit("msg", "开始获取下载链接...", "info");
        let files;
        try {
          files = await expandAll();
        } catch (e) {
          emit("msg", "获取文件失败: " + e.message, "error");
          pushing.value = false;
          return;
        }
        if (files.length === 0) {
          emit("msg", "没有可下载的文件", "warning");
          pushing.value = false;
          return;
        }

        let success = 0, fail = 0, errMsg = "";
        const PUSH_CONCURRENCY = 5;
        let doneCount = 0;
        const currentFailed = [];

        progress.phase = "push";
        progress.total = files.length;
        progress.done = 0;
        progress.success = 0;
        progress.fail = 0;
        progress.currentName = "";

        // 构建单个文件的 aria2 参数对象
        const buildAriaParams = (dlInfo, item) => {
          const ariaData = {
            id: Date.now() + Math.random(),
            jsonrpc: "2.0",
            method: "aria2.addUri",
            params: [[dlInfo.web_content_link], { out: dlInfo.name }]
          };
          if (ariaPath || item.path) {
            const base = ariaPath ? (ariaPath.endsWith("/") || ariaPath.endsWith("\\") ? ariaPath : ariaPath + "/") : "";
            const sub = item.path ? item.path + "/" : "";
            ariaData.params[1].dir = base + sub;
          }
          if (conflictMode.value === "overwrite") {
            ariaData.params[1]["allow-overwrite"] = "true";
            ariaData.params[1]["auto-file-renaming"] = "false";
          } else if (conflictMode.value === "skip") {
            ariaData.params[1]["allow-overwrite"] = "false";
            ariaData.params[1]["auto-file-renaming"] = "false";
          } else {
            ariaData.params[1]["allow-overwrite"] = "false";
            ariaData.params[1]["auto-file-renaming"] = "true";
          }
          if (ariaParams) {
            ariaParams.split(";").forEach(p => {
              const parts = p.split("=");
              if (parts.length === 2) ariaData.params[1][parts[0].trim()] = parts[1].trim();
            });
          }
          if (ariaToken) ariaData.params.unshift(`token:${ariaToken}`);
          return ariaData;
        };

        await concurrentPool(files, PUSH_CONCURRENCY, async (item, i) => {
          try {
            let dlInfo;
            if (shareMode.value) {
              dlInfo = await fetchShareFileDetail(item.id, shareId, passCodeToken);
            } else {
              dlInfo = await fetchNormalDownload(item.id);
            }

            if (!dlInfo || !dlInfo.web_content_link) {
              currentFailed.push(item);
              fail++;
              return;
            }

            const ariaData = buildAriaParams(dlInfo, item);
            let ariares = await pushToAria(host, ariaData);
            if (typeof ariares === "string") ariares = JSON.parse(ariares);
            if (ariares.result) {
              success++;
            } else {
              errMsg = ariares.error?.message === "Unauthorized" ? "密钥错误" : (ariares.error?.message || "推送失败");
              currentFailed.push(item);
              fail++;
            }
          } catch (e) {
            currentFailed.push(item);
            fail++;
          } finally {
            doneCount++;
            progress.done = doneCount;
            progress.success = success;
            progress.fail = fail;
            progress.currentName = item.name || "";
          }
        });

        failedItems.value = currentFailed;

        // 自动重试逻辑
        const maxRetry = Math.min(10, Math.max(0, parseInt(localStorage.getItem("ppRetryCount") || "0")));
        let autoRetryRound = 0;
        while (failedItems.value.length > 0 && autoRetryRound < maxRetry) {
          autoRetryRound++;
          emit("msg", `自动重试第 ${autoRetryRound}/${maxRetry} 次，共 ${failedItems.value.length} 个失败项...`, "warning");
          const retryList = failedItems.value.slice();
          failedItems.value = [];
          const retryFailed = [];
          let rSuccess = 0, rFail = 0;
          let rDone = 0;

          progress.show = true;
          progress.phase = "push";
          progress.total = retryList.length;
          progress.done = 0;
          progress.success = 0;
          progress.fail = 0;

          await concurrentPool(retryList, 5, async (item) => {
            try {
              let dlInfo;
              if (shareMode.value) {
                dlInfo = await fetchShareFileDetail(item.id, shareId, passCodeToken);
              } else {
                dlInfo = await fetchNormalDownload(item.id);
              }
              if (!dlInfo || !dlInfo.web_content_link) {
                retryFailed.push(item); rFail++; return;
              }
              const ariaData = buildAriaParams(dlInfo, item);
              let ariares = await pushToAria(host, ariaData);
              if (typeof ariares === "string") ariares = JSON.parse(ariares);
              if (ariares.result) { rSuccess++; }
              else { retryFailed.push(item); rFail++; }
            } catch (e) {
              retryFailed.push(item); rFail++;
            } finally {
              rDone++;
              progress.done = rDone;
              progress.success = rSuccess;
              progress.fail = rFail;
              progress.currentName = item.name || "";
            }
          });

          failedItems.value = retryFailed;
          success += rSuccess;
          fail = failedItems.value.length;
          emit("msg", `第 ${autoRetryRound} 次重试：成功 ${rSuccess}，仍失败 ${rFail}`, rFail === 0 ? "success" : "warning");
        }

        const resultType = fail === 0 ? "success" : success === 0 ? "error" : "warning";
        emit("msg", `全部完成！成功: ${success}，失败: ${fail}${errMsg ? "，原因: " + errMsg : ""}`, resultType);
        pushing.value = false;
        progress.show = false;
        if (fail === 0) close();
      };

      // 重试失败项
      const doRetry = async () => {
        if (!failedItems.value.length) return;
        const host = localStorage.getItem("ariaHost") || "";
        const ariaPath = localStorage.getItem("ariaPath") || "";
        const ariaToken = localStorage.getItem("ariaToken") || "";
        const ariaParams = localStorage.getItem("ariaParams") || "";

        const retryList = failedItems.value.slice();
        failedItems.value = [];
        pushing.value = true;

        let success = 0, fail = 0, errMsg = "";
        let doneCount = 0;
        const currentFailed = [];

        progress.show = true;
        progress.phase = "push";
        progress.total = retryList.length;
        progress.done = 0;
        progress.success = 0;
        progress.fail = 0;
        progress.currentName = "";

        const buildAriaParams = (dlInfo, item) => {
          const ariaData = {
            id: Date.now() + Math.random(),
            jsonrpc: "2.0",
            method: "aria2.addUri",
            params: [[dlInfo.web_content_link], { out: dlInfo.name }]
          };
          if (ariaPath || item.path) {
            const base = ariaPath ? (ariaPath.endsWith("/") || ariaPath.endsWith("\\") ? ariaPath : ariaPath + "/") : "";
            const sub = item.path ? item.path + "/" : "";
            ariaData.params[1].dir = base + sub;
          }
          if (conflictMode.value === "overwrite") {
            ariaData.params[1]["allow-overwrite"] = "true";
            ariaData.params[1]["auto-file-renaming"] = "false";
          } else if (conflictMode.value === "skip") {
            ariaData.params[1]["allow-overwrite"] = "false";
            ariaData.params[1]["auto-file-renaming"] = "false";
          } else {
            ariaData.params[1]["allow-overwrite"] = "false";
            ariaData.params[1]["auto-file-renaming"] = "true";
          }
          if (ariaParams) {
            ariaParams.split(";").forEach(p => {
              const parts = p.split("=");
              if (parts.length === 2) ariaData.params[1][parts[0].trim()] = parts[1].trim();
            });
          }
          if (ariaToken) ariaData.params.unshift(`token:${ariaToken}`);
          return ariaData;
        };

        await concurrentPool(retryList, 5, async (item) => {
          try {
            let dlInfo;
            if (shareMode.value) {
              dlInfo = await fetchShareFileDetail(item.id, shareId, passCodeToken);
            } else {
              dlInfo = await fetchNormalDownload(item.id);
            }
            if (!dlInfo || !dlInfo.web_content_link) {
              currentFailed.push(item); fail++; return;
            }
            const ariaData = buildAriaParams(dlInfo, item);
            let ariares = await pushToAria(host, ariaData);
            if (typeof ariares === "string") ariares = JSON.parse(ariares);
            if (ariares.result) {
              success++;
            } else {
              errMsg = ariares.error?.message === "Unauthorized" ? "密钥错误" : (ariares.error?.message || "推送失败");
              currentFailed.push(item); fail++;
            }
          } catch (e) {
            currentFailed.push(item); fail++;
          } finally {
            doneCount++;
            progress.done = doneCount;
            progress.success = success;
            progress.fail = fail;
            progress.currentName = item.name || "";
          }
        });

        failedItems.value = currentFailed;
        const resultType = fail === 0 ? "success" : success === 0 ? "error" : "warning";
        emit("msg", `重试完成！成功: ${success}，失败: ${fail}${errMsg ? "，原因: " + errMsg : ""}`, resultType);
        pushing.value = false;
        progress.show = false;
        if (fail === 0) close();
      };

      // ===== 渲染面包屑 =====
      const renderBreadcrumb = () => {
        const items = [];

        // 根目录
        const isAtRoot = dirStack.value.length === 0;
        items.push(
          vue.h("div", { class: "pp-breadcrumb-item", key: "root" }, [
            vue.h("span", {
              class: "pp-breadcrumb-link" + (isAtRoot ? " current" : ""),
              onClick: isAtRoot ? undefined : () => gotoLevel(-1)
            }, shareMode.value ? "分享根目录" : "当前目录")
          ])
        );

        // 子目录层级
        dirStack.value.forEach((dir, idx) => {
          const isCurrent = idx === dirStack.value.length - 1;
          items.push(
            vue.h("div", { class: "pp-breadcrumb-item", key: dir.id || idx }, [
              vue.h("span", { class: "pp-breadcrumb-sep" }, "›"),
              vue.h("span", {
                class: "pp-breadcrumb-link" + (isCurrent ? " current" : ""),
                title: dir.name,
                onClick: isCurrent ? undefined : () => gotoLevel(idx)
              }, dir.name)
            ])
          );
        });

        return vue.h("div", { class: "pp-breadcrumb" }, items);
      };

      // ===== 渲染文件列表 =====
      const renderProgress = () => {
        if (!progress.show) return vue.createCommentVNode("");
        const isScan = progress.phase === "scan";
        const pct = progressPct.value;
        const label = isScan
          ? `扫描目录中... 已扫 ${progress.scannedFolders} 个文件夹，发现 ${progress.foundFiles} 个文件`
          : `推送中 ${progress.done} / ${progress.total}（✓${progress.success} ✕${progress.fail}）`;
        const subText = progress.currentName ? `当前: ${progress.currentName}` : "";
        return vue.h("div", { class: "pp-progress" }, [
          vue.h("div", { class: "pp-progress-header" }, [
            vue.h("span", { class: "pp-progress-label" }, label),
            isScan ? null : vue.h("span", { class: "pp-progress-pct" }, `${pct}%`)
          ]),
          vue.h("div", { class: "pp-progress-track" }, [
            vue.h("div", {
              class: "pp-progress-bar" + (isScan ? " scanning" : ""),
              style: { width: isScan ? "100%" : `${pct}%` }
            })
          ]),
          subText ? vue.h("div", { class: "pp-progress-sub" }, subText) : null
        ]);
      };

      const renderList = () => {
        if (loading.value) {
          return vue.h("div", { class: "pp-loading" }, [
            vue.h("div", { class: "pp-loading-spinner" }),
            vue.h("div", null, "加载中...")
          ]);
        }
        if (list.value.length === 0) {
          return vue.h("div", { class: "pp-movies-empty" }, "📂 此目录为空");
        }
        return vue.h("ul", { class: "pp-movies" },
          list.value.map((item, index) => {
            const isFolder = item.type === "drive#folder";
            return vue.h("li", {
              key: item.id,
              class: isFolder ? "pp-folder-row" : "pp-file-row",
              onClick: isFolder ? (e) => {
                // 只有点击行本身（非 checkbox）才进入文件夹
                if (e.target.type !== "checkbox") enterFolder(item);
              } : undefined
            }, [
              vue.h("input", {
                type: "checkbox",
                checked: selected.value.includes(index),
                onClick: e => e.stopPropagation(),
                onChange: e => {
                  if (e.target.checked) {
                    if (!selected.value.includes(index)) selected.value.push(index);
                  } else {
                    selected.value = selected.value.filter(i => i !== index);
                  }
                  onCheck();
                }
              }),
              vue.h("span", { class: "pp-icon" }, isFolder ? "📁" : "📄"),
              vue.h("span", { class: "pp-fname", title: item.name }, item.name),
              vue.h("span", { class: "pp-finfo" }, fmtInfo(item)),
              isFolder ? vue.h("span", { class: "pp-folder-arrow" }, "›") : null
            ]);
          })
        );
      };

      return () => {
        if (!props.show) return vue.createCommentVNode("");

        return vue.h("div", null, [
          vue.h("div", { class: "dialog-overlay-pp", onClick: close }),
          vue.h("div", { class: "dialog-pp" }, [
            vue.h("h2", null, "文件下载助手"),
            vue.h("span", { class: "pp-close", onClick: close }, "×"),

            // 面包屑导航（仅分享模式显示，普通模式无需导航）
            shareMode.value ? renderBreadcrumb() : null,

            // 工具栏
            vue.h("div", { class: "pp-toolbar" }, [
              vue.h("label", null, [
                vue.h("input", {
                  type: "checkbox",
                  checked: checkedAll.value,
                  onChange: e => { checkedAll.value = e.target.checked; onCheckAll(); }
                }),
                " 全选",
                selectedCount.value > 0
                  ? vue.h("span", { class: "pp-sel-count" }, `已选 ${selectedCount.value} 项`)
                  : null
              ]),
              vue.h("div", { class: "pp-sort" }, [
                vue.h("label", null, "排序:"),
                vue.h("select", {
                  value: sortBy.value,
                  onChange: e => { sortBy.value = e.target.value; doSort(); }
                }, [
                  vue.h("option", { value: "name" }, "名称"),
                  vue.h("option", { value: "created_time" }, "创建时间"),
                  vue.h("option", { value: "modified_time" }, "修改时间"),
                  vue.h("option", { value: "size" }, "大小"),
                  vue.h("option", { value: "file_category" }, "类型")
                ]),
                vue.h("select", {
                  value: sortDir.value,
                  onChange: e => { sortDir.value = e.target.value; doSort(); }
                }, [
                  vue.h("option", { value: "asc" }, "升序"),
                  vue.h("option", { value: "desc" }, "降序")
                ])
              ])
            ]),

            // 文件列表
            renderList(),
            renderProgress(),

            // 文件冲突处理选项
            vue.h("div", { class: "pp-conflict" }, [
              vue.h("span", { class: "pp-conflict-label" }, "文件冲突:"),
              vue.h("div", { class: "pp-conflict-opts" }, [
                ...[
                  { mode: "rename",    icon: "✏️", label: "自动重命名" },
                  { mode: "overwrite", icon: "🔄", label: "覆盖" },
                  { mode: "skip",      icon: "⏭️", label: "跳过" }
                ].map(({ mode, icon, label }) =>
                  vue.h("div", {
                    class: "pp-conflict-opt" + (conflictMode.value === mode ? " active" : ""),
                    onClick: () => setConflict(mode)
                  }, `${icon} ${label}`)
                )
              ])
            ]),

            // Aria2 连接状态
            vue.h("div", { class: "pp-conn" }, [
              vue.h("span", { style: "display:flex;align-items:center" }, [
                vue.h("span", { class: `pp-dot ${connState.value}` }),
                vue.h("span", { class: "pp-conn-text" }, connText.value)
              ]),
              vue.h("button", { class: "pp-test-btn", onClick: testConn, disabled: testing.value },
                testing.value ? "测试中..." : "测试连接")
            ]),

            // 底部按钮
            vue.h("div", { class: "pp-footer" }, [
              vue.h("button", { class: "pp-btn pp-btn-secondary", onClick: () => emit("openConfig") }, "配置Aria2"),
              failedItems.value.length > 0
                ? vue.h("button", {
                    class: "pp-btn pp-btn-retry",
                    onClick: doRetry,
                    disabled: pushing.value
                  }, `↺ 重试失败项 (${failedItems.value.length})`)
                : null,
              vue.h("button", {
                class: "pp-btn pp-btn-primary",
                onClick: doPush,
                disabled: pushing.value || loading.value
              }, pushing.value ? "推送中..." : "推送到Aria2")
            ])
          ])
        ]);
      };
    }
  };

  // ---- App ----
  const App = {
    setup() {
      const dlShow = vue.ref(false);
      const cfgShow = vue.ref(false);
      const toastRef = vue.ref(null);
      const showBtn = vue.ref(false);

      const showToast = (msg, type = "info") => toastRef.value?.open(msg, type);

      if (location.pathname !== "/" && !location.pathname.startsWith("/login")) {
        showBtn.value = true;
      }

      return () => vue.h(vue.Fragment, null, [
        vue.h(FloatingBtn, { show: showBtn.value, onClick: () => dlShow.value = true }),
        vue.h(DownloadDialog, {
          show: dlShow.value,
          onClose: () => dlShow.value = false,
          onOpenConfig: () => cfgShow.value = true,
          onMsg: showToast
        }),
        vue.h(ConfigDialog, {
          show: cfgShow.value,
          onClose: () => cfgShow.value = false,
          onMsg: showToast
        }),
        vue.h(ToastComp, { ref: toastRef })
      ]);
    }
  };

  // ===================== 启动 =====================
  document.cookie = "pp_access_to_visit=true";
  setTimeout(() => {
    const container = document.createElement("div");
    document.body.insertBefore(container, document.getElementById("app"));
    vue.createApp(App).mount(container);
  }, 1000);

})(Vue);