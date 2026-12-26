(function () {
  var d = new Date();
  var m = d.getMonth() + 1;
  var dd = d.getDate();
  var y = d.getFullYear();

  var isMemorialDay = false;
  var popupMsg = "";

  // 公祭日
  if (m === 9 && dd === 18) {
    isMemorialDay = true;
    popupMsg = "今天是九一八事变" + (y - 1931) + "周年纪念日\n🪔勿忘国耻，振兴中华🪔";
  } else if (m === 7 && dd === 7) {
    isMemorialDay = true;
    popupMsg = "今天是卢沟桥事变" + (y - 1937) + "周年纪念日\n🪔勿忘国耻，振兴中华🪔";
  } else if (m === 12 && dd === 13) {
    isMemorialDay = true;
    popupMsg = "今天是南京大屠杀" + (y - 1937) + "周年纪念日\n🪔勿忘国耻，振兴中华🪔";
  } else if (m === 8 && dd === 14) {
    isMemorialDay = true;
    popupMsg = "今天是世界慰安妇纪念日\n🪔勿忘国耻，振兴中华🪔";
  }

  if (isMemorialDay) {
    document.documentElement.style.filter = "grayscale(60%)";
  }

  // 公历节假日
  if (!popupMsg) {
    if (m === 10 && dd <= 3) {
      popupMsg = "祝祖国" + (y - 1949) + "岁生日快乐！";
    } else if (m === 8 && dd === 15) {
      popupMsg = "小日子已经投降" + (y - 1945) + "年了😃";
    } else if (m === 1 && dd === 1) {
      popupMsg = y + "年元旦快乐！🎉";
    } else if (m === 3 && dd === 8) {
      popupMsg = "各位女神们，妇女节快乐！👩";
    } else if (m === 4 && dd === 1) {
      var lies = [
        "非常抱歉，因为不可控原因，博客将于明天停止运营！",
        "好消息，日本没了！",
        "美国垮了，原因竟然是川普！",
        "微软垮了！",
        "你的电脑已经过载，建议立即关机！",
        "你知道吗？站长很喜欢你哦！",
        "一分钟有61秒哦",
        "你喜欢的人跟别人跑了！"
      ];
      popupMsg = lies[Math.floor(Math.random() * lies.length)];
    } else if (m === 5 && dd === 1) {
      popupMsg = "劳动节快乐\n为各行各业辛勤工作的人们致敬！";
    } else if (m === 5 && dd === 4) {
      popupMsg = "青年节快乐\n青春不是回忆逝去,而是把握现在！";
    } else if (m === 5 && dd === 20) {
      popupMsg = "今年是520情人节\n快和你喜欢的人一起过吧！💑";
    } else if (m === 7 && dd === 1) {
      popupMsg = "祝中国共产党" + (y - 1921) + "岁生日快乐！";
    } else if (m === 9 && dd === 10) {
      popupMsg = "各位老师们教师节快乐！👩‍🏫";
    } else if (m === 12 && dd === 25) {
      popupMsg = "圣诞节快乐！🎄";
    }
  }

  // 传统节日（复用站内 lunar.js）
  if (!popupMsg && window.calendarFormatter && typeof window.calendarFormatter.solar2lunar === "function") {
    var lunar = window.calendarFormatter.solar2lunar();
    if (lunar && lunar !== -1) {
      var lMonth = lunar.IMonthCn;
      var lDay = lunar.IDayCn;
      if (lunar.Term === "清明") {
        popupMsg = "清明时节雨纷纷,一束鲜花祭故人💐";
      } else if (lunar.Term === "冬至") {
        popupMsg = "冬至快乐\n快吃上一碗热热的汤圆和饺子吧🧆";
      } else if (
        (lMonth === "正月" && (lDay === "初一" || lDay === "初二" || lDay === "初三" || lDay === "初四" || lDay === "初五" || lDay === "初六")) ||
        (lMonth === "腊月" && (lDay === "三十" || lDay === "廿九"))
      ) {
        popupMsg = y + "年新年快乐\n🎊祝你心想事成，诸事顺利🎊";
      } else if (lMonth === "正月" && lDay === "十五") {
        popupMsg = "元宵节快乐\n送你一个大大的灯笼🧅";
      } else if (lMonth === "五月" && lDay === "初五") {
        popupMsg = "端午节快乐\n请你吃一条粽子🍙";
      } else if (lMonth === "七月" && lDay === "初七") {
        popupMsg = "七夕节快乐\n黄昏后,柳梢头,牛郎织女来碰头";
      } else if (lMonth === "八月" && lDay === "十五") {
        popupMsg = "中秋节快乐\n请你吃一块月饼🍪";
      } else if (lMonth === "九月" && lDay === "初九") {
        popupMsg = "重阳节快乐\n独在异乡为异客，每逢佳节倍思亲";
      }
    }
  }

  // 仅在真正命中节日且本会话未弹窗时，按需加载 SweetAlert2（平日 0 KB 额外请求）
  if (popupMsg && sessionStorage.getItem("isPopupWindow") !== "1") {
    sessionStorage.setItem("isPopupWindow", "1");
    if (window.Swal && typeof window.Swal.fire === "function") {
      window.Swal.fire(popupMsg);
    } else {
      var script = document.createElement("script");
      script.src = "https://registry.npmmirror.com/sweetalert2/8.19.0/files/dist/sweetalert2.all.min.js";
      script.async = true;
      script.onload = function () {
        if (window.Swal && typeof window.Swal.fire === "function") {
          window.Swal.fire(popupMsg);
        }
      };
      document.head.appendChild(script);
    }
  }
})();
