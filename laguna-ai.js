(function () {
  var STORE_KEY = "laguna_hub_persistent_v3";
  var COOKIE_KEY = "laguna_hub_user";
  var CHAT_KEY = "laguna_ai_history_v1";

  // Pune aici URL-ul tău de Worker/API când vrei AI real pe întrebări din viața reală.
  // Ex: "https://laguna-ai-worker.subdomeniul-tau.workers.dev/chat"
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
      localStorage.setItem(CHAT_KEY, JSON.stringify(arr.slice(-40)));
    } catch (e) {}
  }

  function matchServerTopic(query) {
    var q = String(query || "").trim();
    var s = q.toLowerCase();
    var sess = getSession();
    var ip = getLiveIp();

    if (!q) return "IP server: " + ip;
    if (s === "ip" || s.indexOf("ip server") !== -1 || s.indexOf("ce ip") !== -1) {
      return "IP server: " + ip + " (poți copia și de la cardul de sus).";
    }
    if (s === "cont" || s.indexOf("contul meu") !== -1 || s.indexOf("cine sunt") !== -1) {
      return "Ești conectat ca " + esc(sess.user) + " (rank: " + esc(sess.rank) + ").";
    }
    if (s === "rank" || s.indexOf("rank-ul") !== -1 || s.indexOf("ce rank") !== -1) {
      return 'Rank-ul tău actual este ' + esc(sess.rank) + '. Vezi pachetele în <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Store</a>.';
    }
    if (s === "info" || s.indexOf("welcome") !== -1 || s.indexOf("laguna smp") !== -1) {
      return SITE_DATA.welcome;
    }
    if (s === "store" || s.indexOf("shop") !== -1 || s.indexOf("donez") !== -1) {
      return 'Store & Ranks: <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Deschide Store</a>';
    }
    if (s === "discord") {
      return 'Discord Comunitate: <a class="pill" href="' + SITE_DATA.discord + '" target="_blank" rel="noopener">Intră pe Discord</a>';
    }
    if (s === "ajutor" || s.indexOf("ticket") !== -1 || s.indexOf("cere ajutor") !== -1) {
      return 'Suport: <a class="pill gold" href="' + SITE_DATA.help + '" target="_blank" rel="noopener">Cere ajutor</a>';
    }
    if (s.indexOf("tiktok") !== -1 || s === "tk") {
      return 'TikTok: <a class="pill dark" href="' + SITE_DATA.tiktok + '" target="_blank" rel="noopener">@zenny._.13</a>';
    }
    if (s.indexOf("instagram") !== -1 || s === "ig" || s.indexOf("insta") !== -1) {
      return 'Instagram: <a class="pill" href="' + SITE_DATA.instagram + '" target="_blank" rel="noopener">@zenny._.133</a>';
    }
    return null;
  }

  function tryLocalMath(query) {
    var clean = String(query || "").trim().replace(/,/g, ".");
    if (!/^[0-9+\-*/().\s]+$/.test(clean) || !/[0-9]/.test(clean)) return null;
    try {
      var val = Function('"use strict"; return (' + clean + ");")();
      if (typeof val === "number" && isFinite(val)) {
        return "Rezultat: <b>" + esc(String(val)) + "</b>";
      }
    } catch (e) {}
    return null;
  }

  function askGeneralAI(query, sess, cb) {
    var mathAns = tryLocalMath(query);
    if (mathAns) {
      cb(mathAns);
      return;
    }

    if (!AI_ENDPOINT) {
      cb(
        "Pentru întrebări din viața reală nu este încă conectat un endpoint AI (<code>AI_ENDPOINT</code> este gol în <code>laguna-ai.js</code>). " +
        "Poți lega un Cloudflare Worker care apelează un model LLM, iar întrebările de server rămân locale."
      );
      return;
    }

    fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: query,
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
        cb("Nu am putut contacta serviciul AI acum. Încearcă din nou mai târziu.");
      });
  }

  function renderPanel(focusTopic, isBusy) {
    var panel = document.getElementById("pAi");
    if (!panel) return;

    var sess = getSession();
    var ip = getLiveIp();
    var history = loadHistory();

    var headerText = focusTopic
      ? (matchServerTopic(focusTopic) || ("IP server: " + ip + " • Cont: " + esc(sess.user) + " (" + esc(sess.rank) + ")"))
      : ("IP server: " + ip + " • Cont: " + esc(sess.user) + " (" + esc(sess.rank) + ")");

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
      '<div id="lagunaAiLog" style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:8px;font-size:13px">' +
        msgsHtml +
      "</div>" +
      '<div style="display:flex;gap:8px">' +
        '<input id="lagunaAiInput" class="inp" style="margin:0;flex:1" placeholder="Pune orice întrebare (server sau viața reală)..." ' + (isBusy ? "disabled" : "") + ">" +
        '<button id="lagunaAiSend" class="pill gold" type="button" style="margin:0;padding:10px 14px;cursor:pointer" ' + (isBusy ? "disabled" : "") + '>' + (isBusy ? "..." : "Trimite") + "</button>" +
      "</div>";

    panel.querySelectorAll("[data-ai]").forEach(function (btn) {
      btn.onclick = function () {
        renderPanel(btn.getAttribute("data-ai"), false);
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

      var localServerAns = matchServerTopic(q);
      if (localServerAns) {
        next.push({ role: "ai", text: localServerAns });
        saveHistory(next);
        renderPanel("", false);
        return;
      }

      var pendingIdx = next.length;
      next.push({ role: "ai", text: "Se gândește..." });
      saveHistory(next);
      renderPanel("", true);

      askGeneralAI(q, curSess, function (replyHtml) {
        var updated = loadHistory();
        if (updated[pendingIdx]) {
          updated[pendingIdx].text = replyHtml;
        } else {
          updated.push({ role: "ai", text: replyHtml });
        }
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
    session: getSession
  };
})();
