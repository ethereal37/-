(function () {
  var fpsEl = document.getElementById("fps");
  if (!fpsEl) return;

  if (window.localStorage.getItem("fpson") === null || window.localStorage.getItem("fpson") === "1") {
    var rAF =
      window.requestAnimationFrame ||
      window.webkitRequestAnimationFrame ||
      function (callback) {
        window.setTimeout(callback, 1000 / 120);
      };

    var frame = 0;
    var lastTime = Date.now();

    var loop = function () {
      var now = Date.now();
      frame++;

      if (now > 1000 + lastTime) {
        var fps = Math.round((frame * 1000) / (now - lastTime));
        var statusText = "流畅";
        if (fps <= 15) {
          statusText = "卡顿";
        } else if (fps <= 30) {
          statusText = "偏低";
        } else if (fps <= 45) {
          statusText = "一般";
        }

        var target = document.getElementById("fps");
        if (target) {
          target.innerHTML =
            '<span class="fps-label">FPS</span>' +
            '<span class="fps-num">' + fps + "</span>" +
            '<span class="fps-dot">·</span>' +
            '<span class="fps-status">' + statusText + "</span>";
        }
        frame = 0;
        lastTime = now;
      }

      rAF(loop);
    };

    loop();
  } else {
    fpsEl.style.setProperty("display", "none", "important");
  }
})();
