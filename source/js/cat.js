(function () {
  var CONFIG = {
    top: "0",
    scroWidth: "6px",
    zIndex: 9999,
    zoom: 0.9,
    borderRadius: "2em",
    right: "100px",
    bgcolor: "rgb(0 0 0 / .5)",
    nekoname: "neko-scroll",
    nekoImg: "https://tuchuang.voooe.cn/images/2025/11/14/a32ac6a4d118757cd8a68721a87ccd38.png",
    hoverMsg: "冬天了捏~"
  };

  var rafPending = false;

  function getBasicInfo() {
    var viewH = window.innerHeight || document.documentElement.clientHeight;
    var docH = document.body.scrollHeight;
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max(1, docH - viewH);
    var bandH = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    return {
      viewH: viewH,
      scrollTop: scrollTop,
      maxScroll: maxScroll,
      bandH: bandH
    };
  }

  function updateNekoPosition() {
    rafPending = false;
    if (document.body.clientWidth <= 992) return;

    var bar = document.getElementById("myscoll");
    var neko = document.querySelector(".neko");
    if (!bar || !neko) return;

    var info = getBasicInfo();
    var barHeight = info.bandH * CONFIG.zoom * info.viewH * 0.01;

    bar.style.height = barHeight + "px";
    neko.style.top = barHeight - 50 + "px";
    neko.style.display = info.scrollTop > 0.001 ? "block" : "none";

    if (info.scrollTop >= info.maxScroll - 1) {
      neko.classList.add("showMsg");
    } else {
      neko.classList.remove("showMsg");
      neko.setAttribute("data-msg", CONFIG.hoverMsg);
    }
  }

  function onScroll() {
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(updateNekoPosition);
    }
  }

  function scrollToTop() {
    if (window.btf && typeof window.btf.scrollToDest === "function") {
      window.btf.scrollToDest(0, 500);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function initNekoScroll() {
    if (document.body.clientWidth <= 992) return;

    var bar = document.getElementById("myscoll");
    if (!bar) return;

    bar.style.position = "fixed";
    bar.style.width = CONFIG.scroWidth;
    bar.style.top = CONFIG.top;
    bar.style.zIndex = String(CONFIG.zIndex);
    bar.style.backgroundColor = CONFIG.bgcolor;
    bar.style.borderRadius = CONFIG.borderRadius;
    bar.style.right = CONFIG.right;
    bar.style.backgroundImage =
      "linear-gradient(45deg, rgba(255, 255, 255, 0.1) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.1) 75%, transparent 75%, transparent)";
    bar.style.backgroundSize = "contain";

    var neko = document.querySelector(".neko");
    if (!neko) {
      neko = document.createElement("div");
      neko.className = "neko";
      neko.id = CONFIG.nekoname;
      neko.setAttribute("data-msg", CONFIG.hoverMsg);
      bar.insertAdjacentElement("afterend", neko);
    }

    neko.style.position = "fixed";
    neko.style.zIndex = String(CONFIG.zIndex * 10);
    neko.style.right = CONFIG.right;
    neko.style.backgroundImage = "url(" + CONFIG.nekoImg + ")";

    if (!bar.dataset.nekoBound) {
      bar.dataset.nekoBound = "1";
      bar.addEventListener("click", scrollToTop);
    }
    if (!neko.dataset.nekoBound) {
      neko.dataset.nekoBound = "1";
      neko.addEventListener("click", scrollToTop);
    }

    if (!window.__nekoScrollBound) {
      window.__nekoScrollBound = true;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }

    updateNekoPosition();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNekoScroll);
  } else {
    initNekoScroll();
  }
  if (!window.__nekoPjaxBound) {
    window.__nekoPjaxBound = true;
    document.addEventListener("pjax:complete", initNekoScroll);
  }
})();
