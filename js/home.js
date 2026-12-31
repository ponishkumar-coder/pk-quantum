(function () {
  var allApps = [];

  function isUsableUrl(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    if (!trimmed || trimmed.startsWith("[")) return false;
    return true;
  }

  function isRealEmail(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    return Boolean(trimmed && !trimmed.startsWith("[") && trimmed.includes("@"));
  }

  function applySiteMeta(site) {
    if (!site) return;
    var brand = site.brand || "[Your Brand Name]";
    document.querySelectorAll("[data-site-brand]").forEach(function (el) {
      el.textContent = brand;
    });
    document.title = brand + " — Apps";

    var taglineEl = document.getElementById("site-tagline");
    if (taglineEl && site.tagline) {
      taglineEl.textContent = site.tagline;
    }

    var aboutEl = document.getElementById("site-about");
    if (aboutEl && site.about) {
      aboutEl.textContent = site.about;
    }

    var contactContainer = document.getElementById("site-contact");
    if (contactContainer) {
      contactContainer.textContent = "";
      var email = site.email || "[your email]";
      if (isRealEmail(email)) {
        var link = document.createElement("a");
        link.className = "contact-line";
        link.href = "mailto:" + email.trim();
        link.textContent = email.trim();
        contactContainer.appendChild(link);
      } else {
        var span = document.createElement("span");
        span.className = "contact-line";
        span.textContent = email;
        contactContainer.appendChild(span);
      }
    }
  }

  function createDownloadControl(app) {
    var wrapper = document.createDocumentFragment();
    var hasUrl = isUsableUrl(app.downloadUrl);

    if (hasUrl) {
      var link = document.createElement("a");
      link.className = "btn btn-primary";
      var rawUrl = app.downloadUrl.trim();
      link.href = rawUrl;
      if (/^https?:\/\//i.test(rawUrl)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.setAttribute("download", "");
      }
      link.textContent = "Download";
      wrapper.appendChild(link);
    } else {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-disabled";
      btn.disabled = true;
      btn.textContent = "Download";
      btn.title = "Add downloadUrl in apps.json to enable this download.";
      wrapper.appendChild(btn);
    }

    return wrapper;
  }

  function createAppCard(app) {
    var card = document.createElement("article");
    card.className = "app-card";

    var header = document.createElement("div");
    header.className = "app-card-header";

    var icon = document.createElement("img");
    icon.className = "app-icon";
    icon.src = app.icon || "assets/icon-placeholder.svg";
    icon.alt = (app.name || "App") + " icon";
    icon.width = 60;
    icon.height = 60;
    header.appendChild(icon);

    var titleGroup = document.createElement("div");
    titleGroup.className = "app-title-group";

    var title = document.createElement("h3");
    title.className = "app-title";
    var titleLink = document.createElement("a");
    titleLink.href = "app.html?id=" + encodeURIComponent(app.id || "");
    titleLink.textContent = app.name || "[App Name]";
    title.appendChild(titleLink);
    titleGroup.appendChild(title);

    var badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = app.platform || "[Platform]";
    titleGroup.appendChild(badge);

    header.appendChild(titleGroup);
    card.appendChild(header);

    var desc = document.createElement("p");
    desc.className = "app-description";
    desc.textContent = app.shortDescription || "[One-line description]";
    card.appendChild(desc);

    var actions = document.createElement("div");
    actions.className = "app-card-actions";
    actions.appendChild(createDownloadControl(app));

    var detailsLink = document.createElement("a");
    detailsLink.className = "btn btn-secondary";
    detailsLink.href = "app.html?id=" + encodeURIComponent(app.id || "");
    detailsLink.textContent = "Details";
    actions.appendChild(detailsLink);

    card.appendChild(actions);

    if (!isUsableUrl(app.downloadUrl) && app.downloadLabel) {
      var hint = document.createElement("p");
      hint.className = "download-hint";
      hint.textContent = "File/Link: " + app.downloadLabel;
      card.appendChild(hint);
    }

    return card;
  }

  function renderApps(query) {
    var grid = document.getElementById("apps-grid");
    var empty = document.getElementById("empty-state");
    var count = document.getElementById("results-count");
    if (!grid || !empty || !count) return;

    var normalized = (query || "").trim().toLowerCase();
    var filtered = allApps.filter(function (app) {
      if (!normalized) return true;
      var haystack = [app.name, app.shortDescription, app.description, app.platform]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });

    grid.textContent = "";
    filtered.forEach(function (app) {
      grid.appendChild(createAppCard(app));
    });

    var label = filtered.length === 1 ? "app" : "apps";
    count.textContent = normalized
      ? filtered.length + " matching " + label
      : filtered.length + " " + label;

    empty.hidden = filtered.length > 0;
  }

  function showLoadError() {
    var grid = document.getElementById("apps-grid");
    var count = document.getElementById("results-count");
    if (count) count.textContent = "";
    if (!grid) return;
    grid.textContent = "";
    var notice = document.createElement("div");
    notice.className = "notice-card";
    var h2 = document.createElement("h2");
    h2.textContent = "Unable to load apps.json";
    var p = document.createElement("p");
    p.textContent =
      "If you opened this file directly, serve the folder over HTTP (for example with GitHub Pages or python3 -m http.server).";
    notice.appendChild(h2);
    notice.appendChild(p);
    grid.appendChild(notice);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var searchInput = document.getElementById("search-input");
    var clearBtn = document.getElementById("clear-search");
    var yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        renderApps(searchInput.value);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        renderApps("");
        searchInput.focus();
      });
    }

    fetch("apps.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        applySiteMeta(data.site);
        allApps = Array.isArray(data.apps) ? data.apps : [];
        renderApps(searchInput ? searchInput.value : "");
      })
      .catch(function () {
        showLoadError();
      });
  });
})();
