(function () {
  var STORE_KEY = "laguna_hub_persistent_v3";
  var COOKIE_KEY = "laguna_hub_user";

  var SITE_DATA = {
    ip: "play.laguna-smp.ro",
    welcome: "Survival, CPvP, efecte mace, elytra trails și crate-uri. Respectă regulile și echipa.",
    discord: "https://discord.gg/thS4NR8SW",
    help: "https://discord.gg/3ctxtcHE4",
    store: "https://zenny13980.github.io/Store/",
    tiktok: "https://www.tiktok.com/@zenny._.13?_r=1&_t=ZN-9CVNvVIkUw2",
    instagram: "https://www.instagram.com/zenny._.133?jplx=bXB2cWUxNGoxMTdk"
  };

  var QUESTIONS = [
    {
      q: "Ai copiat deja IP-ul play.laguna-smp.ro pentru intrarea pe server?",
      a: function (sess, ip) {
        return "IP-ul activ este " + ip + ". Folosește butonul Copiază IP de sus, iar dacă ai lag sau probleme la conectare deschide un ticket la Cere ajutor.";
      }
    },
    {
      q: "Cum ți se pare rank-ul tău actual și ai verificat pachetele din Store?",
      a: function (sess) {
        return 'Acum ești pe ' + sess.user + ' cu rank-ul ' + sess.rank + '. Poți compara pachetele în <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Store &amp; Ranks</a>.';
      }
    },
    {
      q: "Ești gata de CPvP, efecte mace și crate-uri sau intri prima dată pe Survival?",
      a: function () {
        return SITE_DATA.welcome;
      }
    },
    {
      q: "Ai intrat deja pe Discord-ul comunității pentru anunțuri și event-uri?",
      a: function () {
        return 'Link-ul direct este aici: <a class="pill" href="' + SITE_DATA.discord + '" target="_blank" rel="noopener">Discord Comunitate</a>.';
      }
    },
    {
      q: "Ai văzut ultimele clipuri și postări de pe TikTok sau Instagram?",
      a: function () {
        return 'Te așteptăm pe <a class="pill dark" href="' + SITE_DATA.tiktok + '" target="_blank" rel="noopener">TikTok</a> și <a class="pill" href="' + SITE_DATA.instagram + '" target="_blank" rel="noopener">Instagram</a>.';
      }
    },
    {
      q: "Ai vreo nelămurire despre reguli, donații sau un bug pe server?",
      a: function () {
        return 'Cel mai rapid rezolvi prin <a class="pill gold" href="' + SITE_DATA.help + '" target="_blank" rel="noopener">Cere ajutor</a>.';
      }
    }
  ];

  var stepIndex = 0;
  var lastAnswer = "";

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

  function currentQuestion() {
    return QUESTIONS[stepIndex % QUESTIONS.length];
  }

  function renderPanel(showAnswer) {
    var panel = document.getElementById("pAi");
    if (!panel) return;

    var sess = getSession();
    var ip = getLiveIp();
    var item = currentQuestion();

    var html =
      '<div style="font-size:12px;color:#94a3b8;margin-bottom:4px">LAGUNA AI • ' + sess.user + " (" + sess.rank + ")</div>" +
      '<div style="font-size:14px;font-weight:700;color:#f8fafc;margin-bottom:8px">' + item.q + "</div>";

    if (showAnswer && lastAnswer) {
      html += '<div style="font-size:13px;color:#fde68a;margin-bottom:10px">' + lastAnswer + "</div>";
    }

    html +=
      '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
        '<button type="button" class="pill gold" data-ai-act="yes" style="cursor:pointer">Da</button>' +
        '<button type="button" class="pill dark" data-ai-act="no" style="cursor:pointer">Nu încă</button>' +
        '<button type="button" class="pill" data-ai-act="next" style="cursor:pointer">Altă întrebare</button>' +
      "</div>";

    panel.innerHTML = html;

    var yesBtn = panel.querySelector('[data-ai-act="yes"]');
    var noBtn = panel.querySelector('[data-ai-act="no"]');
    var nextBtn = panel.querySelector('[data-ai-act="next"]');

    if (yesBtn) {
      yesBtn.onclick = function () {
        lastAnswer = "Super! " + item.a(sess, ip);
        renderPanel(true);
      };
    }
    if (noBtn) {
      noBtn.onclick = function () {
        lastAnswer = item.a(sess, ip);
        renderPanel(true);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = function () {
        stepIndex = (stepIndex + 1) % QUESTIONS.length;
        lastAnswer = "";
        renderPanel(false);
      };
    }
  }

  function init() {
    renderPanel(false);
    document.querySelectorAll('[data-p="pAi"]').forEach(function (btn) {
      if (btn.dataset.aiBound) return;
      btn.dataset.aiBound = "1";
      btn.addEventListener("click", function () {
        renderPanel(false);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.LagunaAI = {
    nextQuestion: function () {
      stepIndex = (stepIndex + 1) % QUESTIONS.length;
      lastAnswer = "";
      renderPanel(false);
      return currentQuestion().q;
    },
    session: getSession
  };
})();
