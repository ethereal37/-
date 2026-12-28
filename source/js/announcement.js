(function () {
  var CACHE_KEY = "ethereal_visitor_geo_v1";

  var COUNTRY_ZH = {
    CN: "中国",
    HK: "中国香港",
    MO: "中国澳门",
    TW: "中国台湾",
    US: "美国",
    JP: "日本",
    KR: "韩国",
    SG: "新加坡",
    GB: "英国",
    DE: "德国",
    FR: "法国",
    CA: "加拿大",
    AU: "澳大利亚",
    RU: "俄罗斯",
    NL: "荷兰",
    MY: "马来西亚"
  };

  function getGreeting(hour) {
    if (hour < 6) return "夜深了";
    if (hour < 9) return "早上好";
    if (hour < 12) return "上午好";
    if (hour < 14) return "中午好";
    if (hour < 18) return "下午好";
    if (hour < 22) return "晚上好";
    return "夜深了";
  }

  function formatTime(date) {
    var h = String(date.getHours()).padStart(2, "0");
    var m = String(date.getMinutes()).padStart(2, "0");
    return h + ":" + m;
  }

  function formatLocation(data) {
    if (!data) return "远方";
    var cc = (data.country_code || "").toUpperCase();
    var country = COUNTRY_ZH[cc] || data.country || "";
    var region = data.region || "";
    var city = data.city || "";
    var parts = [];
    if (country) parts.push(country);
    if (region && region !== country && region !== city) parts.push(region);
    if (city && city !== country) parts.push(city);
    return parts.join(" · ") || "远方";
  }

  function applyGeo(data) {
    var locEl = document.getElementById("anno-location");
    var ipEl = document.getElementById("anno-ip");
    if (locEl) locEl.textContent = formatLocation(data);
    if (ipEl) ipEl.textContent = (data && data.ip) ? data.ip : "未知";
  }

  function loadVisitorGeo() {
    try {
      var cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        applyGeo(JSON.parse(cached));
        return;
      }
    } catch (e) {}

    fetch("https://api.ip.sb/geoip")
      .then(function (r) {
        if (!r.ok) throw new Error("ip.sb failed");
        return r.json();
      })
      .then(function (d) {
        var info = {
          ip: d.ip || "",
          country: d.country || "",
          country_code: d.country_code || "",
          region: d.region || "",
          city: d.city || ""
        };
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(info)); } catch (e) {}
        applyGeo(info);
      })
      .catch(function () {
        return fetch("https://ipwho.is/")
          .then(function (r) {
            if (!r.ok) throw new Error("ipwho.is failed");
            return r.json();
          })
          .then(function (d) {
            var info = {
              ip: d.ip || "",
              country: d.country || "",
              country_code: d.country_code || "",
              region: d.region || "",
              city: d.city || ""
            };
            try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(info)); } catch (e) {}
            applyGeo(info);
          })
          .catch(function () {
            applyGeo({ ip: "暂不可用", country: "远方" });
          });
      });
  }

  function pingHost(el) {
    var host = el.getAttribute("data-ping-host");
    if (!host) return;
    var baseUrl = "//" + host + "/robots.txt";
    var done = false;

    var timer = setTimeout(function () {
      if (done) return;
      done = true;
      el.textContent = "超时";
      el.className = "anno-ping ping-slow";
    }, 6000);

    // 先发一次 0 字节 HEAD 预热（完成 DNS + TCP + TLS 握手），再测复用连接后的真实往返延迟（RTT）
    fetch(baseUrl + "?t=" + Date.now() + "w", { method: "HEAD", mode: "no-cors", cache: "no-store" })
      .then(function () {
        if (done) return;
        var start = performance.now();
        return fetch(baseUrl + "?t=" + Date.now(), { method: "HEAD", mode: "no-cors", cache: "no-store" }).then(function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          var ms = Math.max(1, Math.round(performance.now() - start));
          el.textContent = ms + "ms";
          if (ms < 180) {
            el.className = "anno-ping ping-fast";
          } else if (ms < 450) {
            el.className = "anno-ping ping-mid";
          } else {
            el.className = "anno-ping ping-slow";
          }
        });
      })
      .catch(function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        el.textContent = "离线";
        el.className = "anno-ping ping-slow";
      });
  }

  function renderAnnouncementWidgets() {
    var pingEls = document.querySelectorAll(".card-announcement .anno-ping[data-ping-host]");
    pingEls.forEach(function (el) {
      el.textContent = "测速中";
      el.className = "anno-ping ping-loading";
      pingHost(el);
    });

    var welcomeBox = document.getElementById("anno-welcome-box");
    if (welcomeBox) {
      var now = new Date();
      var greetingEl = welcomeBox.querySelector("#anno-greeting");
      var timeEl = welcomeBox.querySelector("#anno-now-time");
      if (greetingEl) greetingEl.textContent = getGreeting(now.getHours());
      if (timeEl) timeEl.textContent = formatTime(now);
      loadVisitorGeo();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAnnouncementWidgets);
  } else {
    renderAnnouncementWidgets();
  }
  if (!window.__announcementPjaxBound) {
    window.__announcementPjaxBound = true;
    document.addEventListener("pjax:complete", renderAnnouncementWidgets);
  }
})();
