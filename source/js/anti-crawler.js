(function () {
  var AUDIO_SRC = "/audio/baby-laugh.mp3?v=1";
  var GIF_SRC = "/img/baby-laugh.gif";
  var triggered = false;
  var pendingPlay = false;
  var audioEl = null;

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
