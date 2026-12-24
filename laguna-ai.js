(function () {
  var STORE_KEY = "laguna_hub_persistent_v3";
  var COOKIE_KEY = "laguna_hub_user";
  var CHAT_KEY = "laguna_ai_history_v3";

  // Pune aici URL-ul tău de Cloudflare Worker (ex: "https://laguna-ai.contul-tau.workers.dev")
  var AI_ENDPOINT = "";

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
      localStorage.setItem(CHAT_KEY, JSON.stringify(arr.slice(-50)));
    } catch (e) {}
  }

  function matchServerCommand(query) {
    var s = String(query || "").trim().toLowerCase();
    var sess = getSession();
    var ip = getLiveIp();

    if (s === "ip") return "IP server: <b>" + esc(ip) + "</b>";
    if (s === "info" || s === "welcome") return SITE_DATA.welcome;
    if (s === "cont") return "Cont: <b>" + esc(sess.user) + "</b> • Rank: <b>" + esc(sess.rank) + "</b>";
    if (s === "rank") return 'Rank: <b>' + esc(sess.rank) + '</b> • <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Store</a>';
    if (s === "store") return '<a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Deschide Store</a>';
    if (s === "discord") return '<a class="pill" href="' + SITE_DATA.discord + '" target="_blank" rel="noopener">Discord Comunitate</a>';
    if (s === "ajutor") return '<a class="pill gold" href="' + SITE_DATA.help + '" target="_blank" rel="noopener">Cere ajutor</a>';
    if (s === "tiktok" || s === "tk") return '<a class="pill dark" href="' + SITE_DATA.tiktok + '" target="_blank" rel="noopener">@zenny._.13</a>';
    if (s === "instagram" || s === "ig") return '<a class="pill" href="' + SITE_DATA.instagram + '" target="_blank" rel="noopener">@zenny._.133</a>';
    return null;
  }

  function askAI(query, sess, cb) {
    if (!AI_ENDPOINT) {
      cb("Setează URL-ul Worker-ului în <code>AI_ENDPOINT</code> (din <code>laguna-ai.js</code>) ca să răspundă la orice întrebare din viața reală.");
      return;
    }

    fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: query,
        history: loadHistory().slice(-8),
        context: {
          server: "LAGUNA SMP",
          ip: getLiveIp(),
          user: sess.user,
          rank: sess.rank
        }
      })
    })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        var reply = (data && (data.reply || data.answer || data.text)) || "Nu am primit răspuns.";
        cb(esc(String(reply)).replace(/\n/g, "<br>"));
      })
      .catch(function () {
        cb("Nu am putut contacta AI-ul acum.");
      });
  }

  function renderPanel(headerHtml, isBusy) {
    var panel = document.getElementById("pAi");
    if (!panel) return;

    var sess = getSession();
    var ip = getLiveIp();
    var history = loadHistory();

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
      '<div style="font-size:13px;color:#e2e8f0;margin-bottom:8px">' +
        (headerHtml || ("IP server: " + esc(ip) + " • Cont: " + esc(sess.user) + " (" + esc(sess.rank) + ")")) +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">' +
        '<button type="button" class="pill dark" data-ai="ip" style="cursor:pointer">IP</button>' +
        '<button type="button" class="pill dark" data-ai="info" style="cursor:pointer">Info</button>' +
        '<button type="button" class="pill dark" data-ai="cont" style="cursor:pointer">Cont &amp; Rank</button>' +
        '<button type="button" class="pill dark" data-ai="store" style="cursor:pointer">Store</button>' +
        '<button type="button" class="pill dark" data-ai="discord" style="cursor:pointer">Discord</button>' +
        '<button type="button" class="pill dark" data-ai="ajutor" style="cursor:pointer">Ajutor</button>' +
      "</div>" +
      '<div id="lagunaAiLog" style="max-height:240px;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:8px;font-size:13px">' +
        msgsHtml +
      "</div>" +
      '<div style="display:flex;gap:8px">' +
        '<input id="lagunaAiInput" class="inp" style="margin:0;flex:1" placeholder="Pune orice întrebare..." ' + (isBusy ? "disabled" : "") + ">" +
        '<button id="lagunaAiSend" class="pill gold" type="button" style="margin:0;padding:10px 14px;cursor:pointer" ' + (isBusy ? "disabled" : "") + '>' + (isBusy ? "..." : "Trimite") + "</button>" +
      "</div>";

    panel.querySelectorAll("[data-ai]").forEach(function (btn) {
      btn.onclick = function () {
        var topic = btn.getAttribute("data-ai");
        renderPanel(matchServerCommand(topic), false);
      };
    });

    var inp = document.getElementById("lagunaAiInput");
    var sendBtn = document.getElementById("lagunaAiSend");
    var log = document.getElementById("lagunaAiLog");
    if (log) log.scrollTop = log.scrollHeight;

    function submitQuestion() {
      if (!inp || isBusy) return;
      var q = inp.value.trim();
      if (!q) return;

      var curSess = getSession();
      var next = loadHistory();
      next.push({ role: "user", who: curSess.user, text: q });

      var cmdAns = matchServerCommand(q);
      if (cmdAns) {
        next.push({ role: "ai", text: cmdAns });
        saveHistory(next);
        renderPanel(cmdAns, false);
        return;
      }

      var pendingIdx = next.length;
      next.push({ role: "ai", text: "Se gândește..." });
      saveHistory(next);
      renderPanel("", true);

      askAI(q, curSess, function (replyHtml) {
        var updated = loadHistory();
        if (updated[pendingIdx]) updated[pendingIdx].text = replyHtml;
        else updated.push({ role: "ai", text: replyHtml });
        saveHistory(updated);
        renderPanel("", false);
      });
    }

    if (sendBtn) sendBtn.onclick = submitQuestion;
    if (inp) {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") submitQuestion();
      });
    }
  }

  function init() {
    renderPanel("", false);
    document.querySelectorAll('[data-p="pAi"]').forEach(function (btn) {
      if (btn.dataset.aiBound) return;
      btn.dataset.aiBound = "1";
      btn.addEventListener("click", function () {
        renderPanel("", false);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.LagunaAI = {
    setEndpoint: function (url) {
      AI_ENDPOINT = String(url || "").trim();
    },
    clearHistory: function () {
      saveHistory([]);
      renderPanel("", false);
    },
    session: getSession
  };
})();
