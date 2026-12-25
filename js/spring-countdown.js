(function () {
  // 公历春节日期表（正月初一）
  var SPRING_FESTIVAL_DATES = [
    [2025, 1, 29],
    [2026, 2, 17],
    [2027, 2, 6],
    [2028, 1, 26],
    [2029, 2, 13],
    [2030, 2, 3],
    [2031, 1, 23],
    [2032, 2, 11],
    [2033, 1, 31],
    [2034, 2, 19],
    [2035, 2, 8],
    [2036, 1, 28],
    [2037, 2, 15],
    [2038, 2, 4],
    [2039, 1, 24],
    [2040, 2, 12]
  ];

  var timerId = null;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getNextSpringFestival(todayStart) {
    for (var i = 0; i < SPRING_FESTIVAL_DATES.length; i++) {
      var item = SPRING_FESTIVAL_DATES[i];
      var d = new Date(item[0], item[1] - 1, item[2]);
      if (d >= todayStart) {
        return d;
      }
    }
    // 超出预设表时尝试通过 lunar.js 计算
    try {
      if (window.calendarFormatter && typeof window.calendarFormatter.lunar2solar === "function") {
        var y = todayStart.getFullYear();
        for (var offset = 0; offset <= 2; offset++) {
          var res = window.calendarFormatter.lunar2solar(y + offset, 1, 1, false);
          if (res && res !== -1) {
            var candidate = new Date(res.cYear, res.cMonth - 1, res.cDay);
            if (candidate >= todayStart) return candidate;
          }
        }
      }
    } catch (e) {}
    return new Date(todayStart.getFullYear() + 1, 1, 1);
  }

  function updateBar(fillEl, pctEl, remEl, pct, remDays) {
    var clamped = Math.min(100, Math.max(0, pct));
    if (fillEl) fillEl.style.width = clamped.toFixed(2) + "%";
    if (pctEl) pctEl.textContent = clamped.toFixed(2) + "%";
    if (remEl) remEl.textContent = "还剩 " + remDays + " 天";
  }

  function renderSpringCountdown() {
    var root = document.getElementById("spring-countdown-widget");
    if (!root) return;

    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth();
    var d = now.getDate();
    var todayStart = new Date(y, m, d);

    // 1. 距离春节倒计时
    var nextSF = getNextSpringFestival(todayStart);
    var daysLeft = Math.round((nextSF - todayStart) / 86400000);
    var titleEl = root.querySelector("#spring-cd-title");
    var daysEl = root.querySelector("#spring-cd-days");
    var dateEl = root.querySelector("#spring-cd-date");

    if (titleEl) {
      titleEl.textContent = daysLeft === 0 ? "春节快乐" : "距离春节";
    }
    if (daysEl) {
      daysEl.textContent = daysLeft === 0 ? "今" : String(daysLeft);
    }
    if (dateEl) {
      dateEl.textContent =
        nextSF.getFullYear() + "-" + pad2(nextSF.getMonth() + 1) + "-" + pad2(nextSF.getDate());
    }

    // 2. 本年进度
    var yearStart = new Date(y, 0, 1);
    var nextYearStart = new Date(y + 1, 0, 1);
    var yearPct = ((now - yearStart) / (nextYearStart - yearStart)) * 100;
    var yearRem = Math.max(0, Math.round((nextYearStart - todayStart) / 86400000) - 1);
    updateBar(
      root.querySelector("#spring-cd-year-fill"),
      root.querySelector("#spring-cd-year-pct"),
      root.querySelector("#spring-cd-year-rem"),
      yearPct,
      yearRem
    );

    // 3. 本月进度
    var monthStart = new Date(y, m, 1);
    var nextMonthStart = new Date(y, m + 1, 1);
    var monthPct = ((now - monthStart) / (nextMonthStart - monthStart)) * 100;
    var monthRem = Math.max(0, Math.round((nextMonthStart - todayStart) / 86400000) - 1);
    updateBar(
      root.querySelector("#spring-cd-month-fill"),
      root.querySelector("#spring-cd-month-pct"),
      root.querySelector("#spring-cd-month-rem"),
      monthPct,
      monthRem
    );

    // 4. 本周进度（周一为每周第一天）
    var dayOfWeek = (now.getDay() + 6) % 7; // Mon=0 ... Sun=6
    var weekStart = new Date(y, m, d - dayOfWeek);
    var nextWeekStart = new Date(y, m, d - dayOfWeek + 7);
    var weekPct = ((now - weekStart) / (nextWeekStart - weekStart)) * 100;
    var weekRem = Math.max(0, 6 - dayOfWeek);
    updateBar(
      root.querySelector("#spring-cd-week-fill"),
      root.querySelector("#spring-cd-week-pct"),
      root.querySelector("#spring-cd-week-rem"),
      weekPct,
      weekRem
    );
  }

  function initSpringCountdown() {
    renderSpringCountdown();
    if (timerId) clearInterval(timerId);
    timerId = setInterval(renderSpringCountdown, 60000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSpringCountdown);
  } else {
    initSpringCountdown();
  }
  document.addEventListener("pjax:complete", initSpringCountdown);
})();
