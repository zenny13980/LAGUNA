(function () {
  var STORE_KEY = "laguna_hub_persistent_v3";
  var COOKIE_KEY = "laguna_hub_user";
  var CHAT_KEY = "laguna_ai_history_v1";

  var SITE_DATA = {
    ip: "play.laguna-smp.ro",
    welcome: "Survival, CPvP, efecte mace, elytra trails și crate-uri. Respectă regulile și echipa.",
    discord: "https://discord.gg/thS4NR8SW",
    help: "https://discord.gg/3ctxtcHE4",
    store: "https://zenny13980.github.io/Store/",
    tiktok: "https://www.tiktok.com/@zenny._.13?_r=1&_t=ZN-9CVNvVIkUw2",
    instagram: "https://www.instagram.com/zenny._.133?jplx=bXB2cWUxNGoxMTdk"
  };

  function readCookie(name) {
    var parts = document.cookie.split(";");
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim();
      if (p.indexOf(name + "=") === 0) return decodeURIComponent(p.slice(name.length + 1));
    }
    return "";
  }

  function getSession() {
    var user = readCookie(COOKIE_KEY) || "Vizitator";
    var rank = "Member";
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.user) user = d.user;
        var key = String(user || "").toLowerCase();
        if (d && d.ranks && d.ranks[key] && d.ranks[key].rank) rank = d.ranks[key].rank;
      }
    } catch (e) {}
    return { user: user, rank: rank };
  }

  function getLiveIp() {
    var el = document.getElementById("ipLbl");
    return (el && el.textContent && el.textContent.trim()) || SITE_DATA.ip;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(CHAT_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(arr) {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(arr.slice(-30)));
    } catch (e) {}
  }

  function buildAnswer(query) {
    var q = String(query || "").trim();
    var s = q.toLowerCase();
    var sess = getSession();
    var ip = getLiveIp();

    if (!q) return "IP server: " + ip;
    if (s.indexOf("ip") !== -1 || s.indexOf("server") !== -1 || s.indexOf("intr") !== -1) {
      return "IP server: " + ip + " (poți copia și de la cardul de sus).";
    }
    if (s.indexOf("cont") !== -1 || s.indexOf("nick") !== -1 || s.indexOf("cine") !== -1) {
      return "Ești conectat ca " + sess.user + " (rank: " + sess.rank + ").";
    }
    if (s.indexOf("rank") !== -1) {
      return 'Rank-ul tău actual este ' + sess.rank + '. Vezi pachetele în <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Store</a>.';
    }
    if (s.indexOf("welcome") !== -1 || s.indexOf("info") !== -1 || s.indexOf("mace") !== -1 || s.indexOf("crate") !== -1 || s.indexOf("elytra") !== -1 || s.indexOf("cpvp") !== -1) {
      return SITE_DATA.welcome;
    }
    if (s.indexOf("store") !== -1 || s.indexOf("shop") !== -1 || s.indexOf("don") !== -1 || s.indexOf("cumpar") !== -1) {
      return 'Store & Ranks: <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Deschide Store</a>';
    }
    if (s.indexOf("discord") !== -1) {
      return 'Discord Comunitate: <a class="pill" href="' + SITE_DATA.discord + '" target="_blank" rel="noopener">Intră pe Discord</a>';
    }
    if (s.indexOf("ajutor") !== -1 || s.indexOf("ticket") !== -1 || s.indexOf("staff") !== -1 || s.indexOf("admin") !== -1 || s.indexOf("bug") !== -1) {
      return 'Suport: <a class="pill gold" href="' + SITE_DATA.help + '" target="_blank" rel="noopener">Cere ajutor</a>';
    }
    if (s.indexOf("tiktok") !== -1 || s.indexOf("tk") !== -1) {
      return 'TikTok: <a class="pill dark" href="' + SITE_DATA.tiktok + '" target="_blank" rel="noopener">@zenny._.13</a>';
    }
    if (s.indexOf("ig") !== -1 || s.indexOf("insta") !== -1) {
      return 'Instagram: <a class="pill" href="' + SITE_DATA.instagram + '" target="_blank" rel="noopener">@zenny._.133</a>';
    }
    if (s.indexOf("salut") !== -1 || s.indexOf("hei") !== -1 || s.indexOf("buna") !== -1 || s.indexOf("bună") !== -1) {
      return "Salut, " + sess.user + "! Cu ce te pot ajuta pe LAGUNA SMP?";
    }
    return "Întrebarea ta („" + esc(q) + "”) nu e pe serverul de joc, dar pentru LAGUNA SMP ai IP-ul " + ip + ", rank-ul tău (" + sess.rank + ") și suport la <a class=\"pill gold\" href=\"" + SITE_DATA.help + "\" target=\"_blank\" rel=\"noopener\">Cere ajutor</a>.";
  }

  function renderPanel(focusTopic) {
    var panel = document.getElementById("pAi");
    if (!panel) return;

    var sess = getSession();
    var ip = getLiveIp();
    var history = loadHistory();

    var headerText = focusTopic
      ? buildAnswer(focusTopic)
      : "IP server: " + ip + " • Cont: " + sess.user + " (" + sess.rank + ")";

    var msgsHtml = history.map(function (m) {
      var isUser = m.role === "user";
      return (
        '<div style="padding:8px 10px;border-radius:10px;background:' +
        (isUser ? "rgba(245,189,56,.16)" : "rgba(15,23,42,.95)") +
        ';border:1px solid rgba(148,163,184,.25)">' +
        "<b>" + (isUser ? esc(m.who || sess.user) : "LAGUNA AI") + ":</b> " +
        (isUser ? esc(m.text) : m.text) +
        "</div>"
      );
    }).join("");

    panel.innerHTML =
      '<div style="font-size:13px;color:#e2e8f0;margin-bottom:8px">' + headerText + "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">' +
        '<button type="button" class="pill dark" data-ai="ip" style="cursor:pointer">IP</button>' +
        '<button type="button" class="pill dark" data-ai="info" style="cursor:pointer">Info</button>' +
        '<button type="button" class="pill dark" data-ai="cont" style="cursor:pointer">Cont &amp; Rank</button>' +
        '<button type="button" class="pill dark" data-ai="store" style="cursor:pointer">Store</button>' +
        '<button type="button" class="pill dark" data-ai="discord" style="cursor:pointer">Discord</button>' +
        '<button type="button" class="pill dark" data-ai="ajutor" style="cursor:pointer">Ajutor</button>' +
      "</div>" +
      '<div id="lagunaAiLog" style="max-height:210px;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:8px;font-size:13px">' +
        msgsHtml +
      "</div>" +
      '<div style="display:flex;gap:8px">' +
        '<input id="lagunaAiInput" class="inp" style="margin:0;flex:1" placeholder="Pune orice întrebare...">' +
        '<button id="lagunaAiSend" class="pill gold" type="button" style="margin:0;padding:10px 14px;cursor:pointer">Trimite</button>' +
      "</div>";

    panel.querySelectorAll("[data-ai]").forEach(function (btn) {
      btn.onclick = function () {
        renderPanel(btn.getAttribute("data-ai"));
      };
    });

    var inp = document.getElementById("lagunaAiInput");
    var sendBtn = document.getElementById("lagunaAiSend");
    var log = document.getElementById("lagunaAiLog");
    if (log) log.scrollTop = log.scrollHeight;

    function submitQuestion() {
      if (!inp) return;
      var q = inp.value.trim();
      if (!q) return;
      var curSess = getSession();
      var next = loadHistory();
      next.push({ role: "user", who: curSess.user, text: q });
      next.push({ role: "ai", text: buildAnswer(q) });
      saveHistory(next);
      inp.value = "";
      renderPanel("");
    }

    if (sendBtn) sendBtn.onclick = submitQuestion;
    if (inp) {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") submitQuestion();
      });
    }
  }

  function init() {
    renderPanel("");
    document.querySelectorAll('[data-p="pAi"]').forEach(function (btn) {
      if (btn.dataset.aiBound) return;
      btn.dataset.aiBound = "1";
      btn.addEventListener("click", function () {
        renderPanel("");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.LagunaAI = { ask: buildAnswer, session: getSession };
})();
