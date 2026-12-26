(function () {
  var WEEKDAYS_ZH = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

  function getLunarInfo(year, month, day) {
    try {
      if (window.calendarFormatter && typeof window.calendarFormatter.solar2lunar === "function") {
        var res = window.calendarFormatter.solar2lunar(year, month, day);
        if (res && res !== -1) return res;
      }
    } catch (e) {}
    return null;
  }

  function getDayOfYear(date) {
    var start = new Date(date.getFullYear(), 0, 1);
    var diff = date - start;
    return Math.floor(diff / 86400000) + 1;
  }

  function getDaysInYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  }

  function isSameDate(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function initAppleCalendar() {
    var root = document.getElementById("apple-calendar-widget");
    if (!root || root.dataset.initialized === "1") return;
    root.dataset.initialized = "1";

    var monthEl = root.querySelector("#apple-cal-month");
    var subtitleEl = root.querySelector("#apple-cal-subtitle");
    var gridEl = root.querySelector("#apple-cal-grid");
    var lunarEl = root.querySelector("#apple-cal-lunar");
    var progressTextEl = root.querySelector("#apple-cal-progress-text");
    var progressFillEl = root.querySelector("#apple-cal-progress-fill");
    var prevBtn = root.querySelector("#apple-cal-prev");
    var nextBtn = root.querySelector("#apple-cal-next");
    var todayBtn = root.querySelector("#apple-cal-today");

    var today = new Date();
    var viewYear = today.getFullYear();
    var viewMonth = today.getMonth(); // 0-indexed
    var selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    function renderMeta(targetDate) {
      var y = targetDate.getFullYear();
      var m = targetDate.getMonth() + 1;
      var d = targetDate.getDate();
      var weekday = WEEKDAYS_ZH[targetDate.getDay()];
      var lunar = getLunarInfo(y, m, d);

      var dayOfYear = getDayOfYear(targetDate);
      var totalDays = getDaysInYear(y);
      var pct = Math.min(100, Math.max(0, (dayOfYear / totalDays) * 100));

      if (subtitleEl) {
        var prefix = isSameDate(targetDate, today) ? "今天 · " : m + "月" + d + "日 · ";
        subtitleEl.textContent = prefix + weekday;
      }

      if (lunarEl) {
        if (lunar) {
          var lunarStr = lunar.gzYear + "年 " + lunar.IMonthCn + lunar.IDayCn;
          if (lunar.isTerm && lunar.Term) {
            lunarStr += " · " + lunar.Term;
          }
          lunarEl.textContent = lunarStr;
        } else {
          lunarEl.textContent = y + "年 第" + dayOfYear + "天";
        }
      }

      if (progressTextEl) {
        progressTextEl.textContent = "今年已过 " + pct.toFixed(1) + "%";
      }
      if (progressFillEl) {
        progressFillEl.style.width = pct.toFixed(1) + "%";
      }
    }

    function renderCalendar() {
      if (monthEl) {
        monthEl.textContent = viewYear + "年 " + (viewMonth + 1) + "月";
      }

      var isCurrentMonth =
        viewYear === today.getFullYear() && viewMonth === today.getMonth();
      if (todayBtn) {
        todayBtn.classList.toggle("is-hidden", isCurrentMonth && isSameDate(selectedDate, today));
      }

      var firstDay = new Date(viewYear, viewMonth, 1).getDay();
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      var prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

      var fragment = document.createDocumentFragment();

      // Leading days from previous month
      for (var i = firstDay - 1; i >= 0; i--) {
        var prevDayNum = prevMonthDays - i;
        var prevCell = document.createElement("button");
        prevCell.type = "button";
        prevCell.className = "apple-cal-day is-other";
        prevCell.textContent = String(prevDayNum);
        prevCell.setAttribute("data-offset", "-1");
        prevCell.setAttribute("data-day", String(prevDayNum));
        fragment.appendChild(prevCell);
      }

      // Current month days
      for (var day = 1; day <= daysInMonth; day++) {
        var cellDate = new Date(viewYear, viewMonth, day);
        var cell = document.createElement("button");
        cell.type = "button";
        cell.className = "apple-cal-day";
        var dow = cellDate.getDay();
        if (dow === 0 || dow === 6) {
          cell.classList.add("is-weekend");
        }
        if (isSameDate(cellDate, today)) {
          cell.classList.add("is-today");
        }
        if (isSameDate(cellDate, selectedDate)) {
          cell.classList.add("is-selected");
        }
        cell.textContent = String(day);
        cell.setAttribute("data-offset", "0");
        cell.setAttribute("data-day", String(day));
        fragment.appendChild(cell);
      }

      // Trailing days to keep 5 or 6 full rows
      var totalCells = firstDay + daysInMonth;
      var trailing = (7 - (totalCells % 7)) % 7;
      for (var nextDay = 1; nextDay <= trailing; nextDay++) {
        var nextCell = document.createElement("button");
        nextCell.type = "button";
        nextCell.className = "apple-cal-day is-other";
        nextCell.textContent = String(nextDay);
        nextCell.setAttribute("data-offset", "1");
        nextCell.setAttribute("data-day", String(nextDay));
        fragment.appendChild(nextCell);
      }

      if (gridEl) {
        gridEl.innerHTML = "";
        gridEl.appendChild(fragment);
      }

      renderMeta(selectedDate);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        viewMonth -= 1;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        }
        renderCalendar();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        viewMonth += 1;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
        renderCalendar();
      });
    }

    if (todayBtn) {
      todayBtn.addEventListener("click", function () {
        today = new Date();
        viewYear = today.getFullYear();
        viewMonth = today.getMonth();
        selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        renderCalendar();
      });
    }

    if (gridEl) {
      gridEl.addEventListener("click", function (e) {
        var btn = e.target.closest(".apple-cal-day");
        if (!btn) return;
        var offset = parseInt(btn.getAttribute("data-offset"), 10) || 0;
        var dayNum = parseInt(btn.getAttribute("data-day"), 10);
        if (!dayNum) return;

        if (offset !== 0) {
          viewMonth += offset;
          if (viewMonth < 0) {
            viewMonth = 11;
            viewYear -= 1;
          } else if (viewMonth > 11) {
            viewMonth = 0;
            viewYear += 1;
          }
        }
        selectedDate = new Date(viewYear, viewMonth, dayNum);
        renderCalendar();
      });
    }

    renderCalendar();
  }

  // 春节倒计时与本年/本月/本周进度卡片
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

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function getNextSpringFestival(todayStart) {
    for (var i = 0; i < SPRING_FESTIVAL_DATES.length; i++) {
      var item = SPRING_FESTIVAL_DATES[i];
      var d = new Date(item[0], item[1] - 1, item[2]);
      if (d >= todayStart) return d;
    }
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

  function updateProgressBar(fillEl, pctEl, remEl, pct, remDays) {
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

    var nextSF = getNextSpringFestival(todayStart);
    var daysLeft = Math.round((nextSF - todayStart) / 86400000);
    var titleEl = root.querySelector("#spring-cd-title");
    var daysEl = root.querySelector("#spring-cd-days");
    var dateEl = root.querySelector("#spring-cd-date");

    if (titleEl) titleEl.textContent = daysLeft === 0 ? "春节快乐" : "距离春节";
    if (daysEl) daysEl.textContent = daysLeft === 0 ? "今" : String(daysLeft);
    if (dateEl) {
      dateEl.textContent =
        nextSF.getFullYear() + "-" + pad2(nextSF.getMonth() + 1) + "-" + pad2(nextSF.getDate());
    }

    var yearStart = new Date(y, 0, 1);
    var nextYearStart = new Date(y + 1, 0, 1);
    var yearPct = ((now - yearStart) / (nextYearStart - yearStart)) * 100;
    var yearRem = Math.max(0, Math.round((nextYearStart - todayStart) / 86400000) - 1);
    updateProgressBar(
      root.querySelector("#spring-cd-year-fill"),
      root.querySelector("#spring-cd-year-pct"),
      root.querySelector("#spring-cd-year-rem"),
      yearPct,
      yearRem
    );

    var monthStart = new Date(y, m, 1);
    var nextMonthStart = new Date(y, m + 1, 1);
    var monthPct = ((now - monthStart) / (nextMonthStart - monthStart)) * 100;
    var monthRem = Math.max(0, Math.round((nextMonthStart - todayStart) / 86400000) - 1);
    updateProgressBar(
      root.querySelector("#spring-cd-month-fill"),
      root.querySelector("#spring-cd-month-pct"),
      root.querySelector("#spring-cd-month-rem"),
      monthPct,
      monthRem
    );

    var dayOfWeek = (now.getDay() + 6) % 7;
    var weekStart = new Date(y, m, d - dayOfWeek);
    var nextWeekStart = new Date(y, m, d - dayOfWeek + 7);
    var weekPct = ((now - weekStart) / (nextWeekStart - weekStart)) * 100;
    var weekRem = Math.max(0, 6 - dayOfWeek);
    updateProgressBar(
      root.querySelector("#spring-cd-week-fill"),
      root.querySelector("#spring-cd-week-pct"),
      root.querySelector("#spring-cd-week-rem"),
      weekPct,
      weekRem
    );
  }

  function initAllWidgets() {
    initAppleCalendar();
    renderSpringCountdown();
    if (window.__springCountdownTimerId) {
      clearInterval(window.__springCountdownTimerId);
    }
    window.__springCountdownTimerId = setInterval(renderSpringCountdown, 60000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAllWidgets);
  } else {
    initAllWidgets();
  }
  if (!window.__appleCalendarPjaxBound) {
    window.__appleCalendarPjaxBound = true;
    document.addEventListener("pjax:complete", initAllWidgets);
  }
})();
