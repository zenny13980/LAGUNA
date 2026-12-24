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

  function buildAnswer(query) {
    var s = String(query || "").toLowerCase();
    var sess = getSession();
    var ip = getLiveIp();

    if (s.indexOf("ip") !== -1 || s.indexOf("server") !== -1) {
      return "IP server: " + ip;
    }
    if (s.indexOf("cont") !== -1 || s.indexOf("rank") !== -1 || s.indexOf("cine") !== -1) {
      return "Cont activ: " + sess.user + " • Rank: " + sess.rank;
    }
    if (s.indexOf("welcome") !== -1 || s.indexOf("info") !== -1 || s.indexOf("mace") !== -1 || s.indexOf("crate") !== -1) {
      return SITE_DATA.welcome;
    }
    if (s.indexOf("discord") !== -1) {
      return 'Discord Comunitate: <a class="pill" href="' + SITE_DATA.discord + '" target="_blank" rel="noopener">Intră pe Discord</a>';
    }
    if (s.indexOf("ajutor") !== -1 || s.indexOf("ticket") !== -1) {
      return 'Suport: <a class="pill gold" href="' + SITE_DATA.help + '" target="_blank" rel="noopener">Cere ajutor</a>';
    }
    if (s.indexOf("store") !== -1 || s.indexOf("shop") !== -1) {
      return 'Store & Ranks: <a class="pill gold" href="' + SITE_DATA.store + '" target="_blank" rel="noopener">Deschide Store</a>';
    }
    if (s.indexOf("tiktok") !== -1 || s.indexOf("tk") !== -1) {
      return 'TikTok: <a class="pill dark" href="' + SITE_DATA.tiktok + '" target="_blank" rel="noopener">@zenny._.13</a>';
    }
    if (s.indexOf("ig") !== -1 || s.indexOf("insta") !== -1) {
      return 'Instagram: <a class="pill" href="' + SITE_DATA.instagram + '" target="_blank" rel="noopener">@zenny._.133</a>';
    }
    return "Cont: " + sess.user + " (" + sess.rank + ") • IP: " + ip + " • " + SITE_DATA.welcome;
  }

  function renderPanel(topic) {
    var panel = document.getElementById("pAi");
    if (!panel) return;
    var sess = getSession();
    var ip = getLiveIp();
    var text = topic
      ? buildAnswer(topic)
      : "Salut, " + sess.user + " (" + sess.rank + "). IP: " + ip + ". Alege un subiect:";

    panel.innerHTML =
      '<div style="font-size:13px;color:#e2e8f0;margin-bottom:8px">' + text + "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
        '<button type="button" class="pill dark" data-ai="ip" style="cursor:pointer">IP</button>' +
        '<button type="button" class="pill dark" data-ai="welcome" style="cursor:pointer">Info</button>' +
        '<button type="button" class="pill dark" data-ai="rank" style="cursor:pointer">Cont &amp; Rank</button>' +
        '<button type="button" class="pill dark" data-ai="store" style="cursor:pointer">Store</button>' +
        '<button type="button" class="pill dark" data-ai="discord" style="cursor:pointer">Discord</button>' +
        '<button type="button" class="pill dark" data-ai="ajutor" style="cursor:pointer">Ajutor</button>' +
      "</div>";

    panel.querySelectorAll("[data-ai]").forEach(function (btn) {
      btn.onclick = function () {
        renderPanel(btn.getAttribute("data-ai"));
      };
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderPanel("");
    document.querySelectorAll('[data-p="pAi"]').forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderPanel("");
      });
    });
  });

  window.LagunaAI = { ask: buildAnswer, session: getSession };
})();
