(function () {
  var AUDIO_SRC = "/audio/baby-laugh.mp3?v=1";
  var GIF_SRC = "/img/baby-laugh.gif";
  var CONSOLE_IMG_DATA =
    "data:image/webp;base64,UklGRnoFAABXRUJQVlA4IG4FAAAwJACdASqMAIwAPpFCm0olo6MrplILsXASCUESBMIs6P7G5Lr/ZcdtfPcQgWcaaCaOs1MfuMfIjMmV9snIf5EvGvAPcRAR3uWzryvtTyWxrR49XkWG8w+sOpd6SODIe8JZ8GBDkvVpJM4gglvB965ZFJjHQMcNHt3RooEyF0d8P/uZqQq+9opgzFQk3yMt8Aptbd0C1dspMFd7NKEi8o58i/uVAcE3fGZmh//lV8SPNcxzK+F9vHcr8ubRHssFAQQvgEN04LKOf/rD3KxyhESAHr0qHH2L/4cEx3rfPfdFlyDEncY5klDQsNzVH93LEe2CvbvcYNcBoPDPxbQHcBEBIFf6fYVFBo1Rnovi/AtQp8fQaQ7Hw8b2JkyAF4N2/QrhQaHqelSt2lfAAP791NGgh6OUlzkdsirBnGWR/n+mXp+n713nomhf9B2xIElDA238ROa+S0tbSsEOARbcjvvhjBAutFYKnexc3ZabTyK42oGeN6VP7XuvtGo1AJ4wcw77nXlKDH0YrPx2DoovNdM3EXla1XuNPbUBD38gHadrN0aliGuzCjwFOoNoolSjvNq8Y47DLTJi7AI325JWSXMLn/v4NaUdK/9P3GeZ3RDbtKNAz7z7QebBSNFHesoBB/otDcUkSLEF4XzUPbzX62kbSwunYF0YmhKiNEfHAcvV0lNbP+zt5cPhfP12ZnrcDMdDTMnGy7RnaR8XAKt6GNg3fC3mvwcKGnC1P40/s7t60HYHMqfgIqX0GwjQ/UhVgCXvy6K67dn7VJAvRYSXGRcmbdneXhRLcSAPy7DhDGiPQZvlVKxKS89tchgJluJjjKOuwmmZOvtBzZlRzs2rNSZv1XiE5/LfgY6QTAt+VP+cTRZfnfpp16G6CH1zy6FNvZrbY4XJQg1MeAWZKFBd5n/KRSvd63Z3mCSzuPqgC+AcJSVki6T2dnm/wSkWxNlch8y5YH8+E9x9csZYSxyfF9AXmUGUtRfygcRE4rnUniVGl/WGYXn7kBQMb88CxpPgh91DR3U/3CyvmoEBxD6fKWnq9sEKxg0gx6TgETgf+//iPHIfZJXtfhiTb5ZXv2hrNCfCAIXXpO+w1mqLe3IBgYG2FSM79L66zRb1CbC6GZxnjjbO6P0qqMk9/ZG630FXeMy5cxDNAK/5vX7MwWt5+m5xS/pl5CvJIDyKGcZjj12xPl4+WM9v7LVx3w2rSfFUj7+eBXZ941aFGPglQl86jwsaeDH+6lRqLe9z0VySBJvzqmxLUVfeaoJBOAN/MeLvMfq8Pm2ei1vvonzuFuiW+qpcDX1upaFeBR6nnTvf3ev6umUGxEibl13J4PdOKGpweCR8SQSJXtkRYQQV+1AnQop7VXFtczTLafk2ss49o7TBJPajO9VyEEXq/cSF/sKXxc/MKIwty8MJCL+aXA3KFy2lHmzjoayJ3aC0WomjWlJ42q9yEhRLqM7xWmm9br+2jwlOncupTR3JPD2irnQPYurhOmt70gO3ha57WYA409zETz/+D7dOxyiA0rq9+GbWZBKe8XmZti+42iZutacpgpJ5Lhqq9ce+Z05wmJgjPAn3HWBqnw7qqaiWH+m3J0Yg7rrMtgX+wmsG4UoYAkhnW+q8KMXksFSSepSw8Ki12VkhKwtk+fVfbCx2PMlrUHAEmqIIrVj0XUdMi5cYVAD2S5pHVA/Tpucdra0omIVeQC/9ofRMn1Xjv1ZeKMN13Q7nWosEKFedixZOSQ4RhOQsNpbQGLY6UlEbpP4p652kzdhTATMnhnYFv86Rv0kYztL603PkW9SrsCYoC4OQB29dm80qU4KbI7j5vaXwV6sXOz0azVEuRWegwzcHAZDh69AA";
  var triggered = false;
  var consolePrinted = false;
  var pendingPlay = false;
  var audioEl = null;

  function printConsoleBanner() {
    if (consolePrinted) return;
    consolePrinted = true;
    var days = Math.max(1, Math.floor((Date.now() - new Date("2024-12-26T00:00:00+08:00").getTime()) / 86400000));
    console.log(
      "%c欢迎来到 Ethereal の小站！%c 斗罢艰难再出发！ ✨",
      "color:#3d8bd4;font-size:15px;font-weight:700;",
      "color:#5ea6e5;font-size:13px;"
    );
    console.log(
      "%c小站已经稳定运行 " + days + " 天啦！",
      "color:#5ea6e5;font-size:12px;"
    );
    console.log(
      "%cETH-001%c 发现你了！正在视奸本站源码的大聪明 👀",
      "color:#fff;background:#3d8bd4;padding:2px 6px;border-radius:4px;font-weight:700;",
      "color:#1d1d1f;font-size:13px;font-weight:600;"
    );
    console.log("Photo captured:");
    console.log(
      "%c ",
      "padding:68px 72px;font-size:1px;line-height:136px;border-radius:12px;background:url('" +
        CONSOLE_IMG_DATA +
        "') no-repeat center/contain;"
    );
    console.log(
      "%cWELCOME%c 欢迎光临，大聪明",
      "color:#fff;background:#10b981;padding:2px 6px;border-radius:4px;font-weight:700;",
      "color:#3d8bd4;font-size:12.5px;font-weight:600;"
    );
    console.warn(
      "%c⚡ Powered by Ethereal%c 你正在访问 Ethereal の小站",
      "color:#fff;background:#f59e0b;padding:2px 6px;border-radius:4px;font-weight:700;",
      "color:#6b7280;font-size:12px;"
    );
    console.log(
      "%cW23-12%c 系统监测到你已打开控制台 — 发现你了！",
      "color:#fff;background:#5ea6e5;padding:2px 6px;border-radius:4px;font-weight:700;",
      "color:#3d8bd4;font-size:12.5px;font-weight:600;"
    );
  }

  // 页面加载时输出到 Console，打开开发者模式即可直接看到奶娃图片 +「发现你了」
  printConsoleBanner();

  function isAutomationBot() {
    try {
      var ua = navigator.userAgent || "";
      if (navigator.webdriver) return true;
      if (/HeadlessChrome|PhantomJS|Playwright|Puppeteer|Selenium/i.test(ua)) return true;
      if (window._phantom || window.callPhantom || window.__nightmare || window.__playwright) return true;
    } catch (e) {}
    return false;
  }

  // 未放置自定义 mp3 时的兜底：Web Audio API 合成魔性“咯咯咯”笑声
  function playFallbackLaugh() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var notes = [680, 760, 640, 820, 700, 880, 720, 920, 760];
      var now = ctx.currentTime;
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "triangle";
        var t = now + idx * 0.14;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.06);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, t + 0.11);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    } catch (e) {}
  }

  function playBabyLaugh() {
    if (!audioEl || audioEl.error) {
      audioEl = new Audio(AUDIO_SRC);
      audioEl.preload = "auto";
      audioEl.loop = false;
      audioEl.volume = 0.9;
    }
    try {
      audioEl.currentTime = 0;
    } catch (e) {}
    var p = audioEl.play();
    if (p && typeof p.then === "function") {
      p.then(function () {
        pendingPlay = false;
      }).catch(function (err) {
        if (err && err.name === "NotAllowedError") {
          pendingPlay = true;
          bindUnlockOnce();
        } else {
          playFallbackLaugh();
        }
      });
    }
  }

  function bindUnlockOnce() {
    function unlock() {
      if (!pendingPlay) return;
      pendingPlay = false;
      playBabyLaugh();
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
    }
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
  }

  function showToast(reason) {
    var existing = document.getElementById("anti-crawler-toast");
    if (existing) existing.remove();
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    var box = document.createElement("div");
    box.id = "anti-crawler-toast";
    box.style.cssText = [
      "position:fixed",
      "left:20px",
      "top:24px",
      "z-index:99999",
      "max-width:300px",
      "padding:14px 16px",
      "border-radius:16px",
      "backdrop-filter:blur(12px)",
      "-webkit-backdrop-filter:blur(12px)",
      "background:" + (isDark ? "rgba(24,30,42,0.9)" : "rgba(255,255,255,0.92)"),
      "border:1px solid " + (isDark ? "rgba(140,197,245,0.35)" : "rgba(94,166,229,0.45)"),
      "box-shadow:0 10px 28px rgba(31,45,61,0.18)",
      "color:" + (isDark ? "#f5f5f7" : "#1d1d1f"),
      "font-size:13px",
      "line-height:1.6",
      "font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif"
    ].join(";");

    box.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
      '<strong style="color:#3d8bd4;font-size:14px;">👶 抓到一只小爬虫！</strong>' +
      '<button type="button" id="anti-crawler-close" style="border:none;background:transparent;color:inherit;opacity:.6;cursor:pointer;font-size:16px;line-height:1;">×</button>' +
      "</div>" +
      '<img src="' +
      GIF_SRC +
      '" alt="捧腹大笑" onerror="this.style.display=\'none\'" style="display:block;width:100%;max-height:160px;object-fit:cover;border-radius:10px;margin-bottom:8px;" />' +
      '<div style="opacity:.88;margin-bottom:10px;">哈哈哈捧腹大笑～（触发原因：' +
      reason +
      "）<br>本站内容欢迎正常阅读，谢绝恶意爬取哦 😂</div>" +
      '<button type="button" id="anti-crawler-replay" style="padding:4px 12px;border:none;border-radius:999px;background:linear-gradient(135deg,#6cb4f0,#3d8bd4);color:#fff;font-size:12px;font-weight:600;cursor:pointer;">🔊 再听一遍大笑</button>';

    document.body.appendChild(box);

    var closeBtn = document.getElementById("anti-crawler-close");
    var replayBtn = document.getElementById("anti-crawler-replay");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (audioEl) audioEl.pause();
        box.remove();
      });
    }
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        playBabyLaugh();
      });
    }
  }

  function triggerDefense(reason, forceShow) {
    if (triggered && !forceShow) {
      playBabyLaugh();
      return;
    }
    triggered = true;
    console.log(
      "%c👶 哈哈哈！抓到一只小爬虫（" + reason + "）！",
      "color:#fff;background:linear-gradient(90deg,#5ea6e5,#3d8bd4);padding:6px 12px;border-radius:8px;font-size:14px;font-weight:bold;"
    );
    playBabyLaugh();
    showToast(reason);
  }

  // 1. 自动化爬虫检测（Selenium / Puppeteer / Playwright / Headless）
  if (isAutomationBot()) {
    window.addEventListener("DOMContentLoaded", function () {
      triggerDefense("检测到自动化爬虫环境", false);
    });
  }

  // 2. 快捷键检测：每按一次 Ctrl+F12 都强制重新触发；F12 / Ctrl+Shift+I / Ctrl+U 同样触发
  document.addEventListener("keydown", function (e) {
    var key = (e.key || "").toUpperCase();
    if (e.ctrlKey && key === "F12") {
      e.preventDefault();
      triggerDefense("触发了 Ctrl+F12 彩蛋", true);
      return;
    }
    var isDevtoolsKey =
      key === "F12" ||
      (e.ctrlKey && e.shiftKey && (key === "I" || key === "J" || key === "C")) ||
      (e.ctrlKey && key === "U");
    if (isDevtoolsKey) {
      triggerDefense("正在试图扒源码", false);
    }
  });

  // 3. 控制台尺寸差检测（仅桌面端，防误伤）
  var devtoolsTimer = setInterval(function () {
    if (triggered) {
      clearInterval(devtoolsTimer);
      return;
    }
    var widthDiff = window.outerWidth - window.innerWidth;
    var heightDiff = window.outerHeight - window.innerHeight;
    if (widthDiff > 180 || heightDiff > 180) {
      triggerDefense("检测到开发者工具开启");
      clearInterval(devtoolsTimer);
    }
  }, 1500);
})();
