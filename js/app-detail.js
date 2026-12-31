(function () {
  function isUsableUrl(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    if (!trimmed || trimmed.startsWith("[")) return false;
    return true;
  }

  function applyBrand(site) {
    if (!site || !site.brand) return;
    document.querySelectorAll("[data-site-brand]").forEach(function (el) {
      el.textContent = site.brand;
    });
  }

  function openLightbox(src, alt) {
    var lightbox = document.getElementById("lightbox");
    var img = document.getElementById("lightbox-img");
    var caption = document.getElementById("lightbox-caption");
    var closeBtn = document.getElementById("lightbox-close");
    if (!lightbox || !img || !caption) return;

    img.src = src;
    img.alt = alt || "App screenshot";
    caption.textContent = alt || "";
    lightbox.hidden = false;
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var lightbox = document.getElementById("lightbox");
    var img = document.getElementById("lightbox-img");
    if (!lightbox) return;
    lightbox.hidden = true;
    if (img) img.removeAttribute("src");
  }

  function renderNotFound(container, message) {
    container.textContent = "";
    var card = document.createElement("div");
    card.className = "notice-card";
    var h2 = document.createElement("h2");
    h2.textContent = "App not found";
    var p = document.createElement("p");
    p.textContent = message || "We could not find an app matching this link.";
    var back = document.createElement("a");
    back.className = "btn btn-primary";
    back.href = "index.html";
    back.textContent = "Back to all apps";
    card.appendChild(h2);
    card.appendChild(p);
    card.appendChild(back);
    container.appendChild(card);
  }

  function createMetaItem(label, value) {
    var item = document.createElement("div");
    item.className = "meta-item";
    var labelEl = document.createElement("span");
    labelEl.className = "meta-label";
    labelEl.textContent = label;
    var valueEl = document.createElement("span");
    valueEl.className = "meta-value";
    valueEl.textContent = value || "[Not specified]";
    item.appendChild(labelEl);
    item.appendChild(valueEl);
    return item;
  }

  function renderAppDetail(container, app, brand) {
    document.title = (app.name || "App") + " — " + (brand || "[Your Brand Name]");
    container.textContent = "";

    var panel = document.createElement("article");
    panel.className = "surface-panel";

    // Header
    var header = document.createElement("div");
    header.className = "detail-header";

    var identity = document.createElement("div");
    identity.className = "detail-identity";

    var icon = document.createElement("img");
    icon.className = "app-icon app-icon-lg";
    icon.src = app.icon || "assets/icon-placeholder.svg";
    icon.alt = (app.name || "App") + " icon";
    icon.width = 84;
    icon.height = 84;
    identity.appendChild(icon);

    var titleWrap = document.createElement("div");
    var h1 = document.createElement("h1");
    h1.textContent = app.name || "[App Name]";
    var badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = app.platform || "[Platform]";
    titleWrap.appendChild(h1);
    titleWrap.appendChild(badge);
    identity.appendChild(titleWrap);

    header.appendChild(identity);

    var ctaWrap = document.createElement("div");
    ctaWrap.className = "detail-cta";
    if (isUsableUrl(app.downloadUrl)) {
      var downloadLink = document.createElement("a");
      downloadLink.className = "btn btn-primary";
      var rawUrl = app.downloadUrl.trim();
      downloadLink.href = rawUrl;
      if (/^https?:\/\//i.test(rawUrl)) {
        downloadLink.target = "_blank";
        downloadLink.rel = "noopener noreferrer";
      } else {
        downloadLink.setAttribute("download", "");
      }
      downloadLink.textContent = "Download";
      ctaWrap.appendChild(downloadLink);
    } else {
      var disabledBtn = document.createElement("button");
      disabledBtn.type = "button";
      disabledBtn.className = "btn btn-disabled";
      disabledBtn.disabled = true;
      disabledBtn.textContent = "Download";
      ctaWrap.appendChild(disabledBtn);

      if (app.downloadLabel) {
        var hint = document.createElement("p");
        hint.className = "download-hint";
        hint.textContent = "File/Link: " + app.downloadLabel;
        ctaWrap.appendChild(hint);
      }
    }
    header.appendChild(ctaWrap);
    panel.appendChild(header);

    // Description
    var summary = document.createElement("p");
    summary.textContent = app.description || app.shortDescription || "[Description]";
    panel.appendChild(summary);

    // Metadata
    var metaGrid = document.createElement("div");
    metaGrid.className = "meta-grid";
    metaGrid.appendChild(createMetaItem("Version", app.version || "[Version]"));
    metaGrid.appendChild(createMetaItem("File Size", app.fileSize || "[File Size]"));
    metaGrid.appendChild(createMetaItem("Last Updated", app.lastUpdated || "[YYYY-MM-DD]"));
    panel.appendChild(metaGrid);

    // Screenshots
    var shotsSection = document.createElement("section");
    shotsSection.className = "detail-block";
    var shotsHeading = document.createElement("h2");
    shotsHeading.textContent = "Screenshots";
    shotsSection.appendChild(shotsHeading);

    var screenshots = Array.isArray(app.screenshots) ? app.screenshots : [];
    if (screenshots.length > 0) {
      var shotsGrid = document.createElement("div");
      shotsGrid.className = "screenshots-grid";
      screenshots.forEach(function (shot, index) {
        var src = (shot && shot.src) || "assets/screenshot-placeholder.svg";
        var alt = (shot && shot.alt) || "Screenshot " + (index + 1);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "screenshot-btn";
        btn.setAttribute("aria-label", "Preview " + alt);
        var img = document.createElement("img");
        img.src = src;
        img.alt = alt;
        img.loading = "lazy";
        btn.appendChild(img);
        btn.addEventListener("click", function () {
          openLightbox(src, alt);
        });
        shotsGrid.appendChild(btn);
      });
      shotsSection.appendChild(shotsGrid);
    } else {
      var noShots = document.createElement("p");
      noShots.textContent = "[Add screenshots in apps.json]";
      shotsSection.appendChild(noShots);
    }
    panel.appendChild(shotsSection);

    // Features
    var featuresSection = document.createElement("section");
    featuresSection.className = "detail-block";
    var featuresHeading = document.createElement("h2");
    featuresHeading.textContent = "Features";
    featuresSection.appendChild(featuresHeading);

    var features = Array.isArray(app.features) ? app.features : [];
    if (features.length > 0) {
      var list = document.createElement("ul");
      list.className = "features-list";
      features.forEach(function (feature) {
        var li = document.createElement("li");
        li.textContent = feature;
        list.appendChild(li);
      });
      featuresSection.appendChild(list);
    } else {
      var noFeatures = document.createElement("p");
      noFeatures.textContent = "[Add features in apps.json]";
      featuresSection.appendChild(noFeatures);
    }
    panel.appendChild(featuresSection);

    container.appendChild(panel);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    var lightbox = document.getElementById("lightbox");
    var closeBtn = document.getElementById("lightbox-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", closeLightbox);
    }
    if (lightbox) {
      lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) closeLightbox();
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeLightbox();
    });

    var container = document.getElementById("app-detail-container");
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var appId = params.get("id");

    if (!appId) {
      renderNotFound(container, "No app ID was provided in the URL.");
      return;
    }

    fetch("apps.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        var site = data.site || {};
        applyBrand(site);
        var apps = Array.isArray(data.apps) ? data.apps : [];
        var match = apps.find(function (item) {
          return item && item.id === appId;
        });
        if (!match) {
          renderNotFound(
            container,
            "No app with ID \"" + appId + "\" was found in apps.json."
          );
          return;
        }
        renderAppDetail(container, match, site.brand);
      })
      .catch(function () {
        renderNotFound(
          container,
          "Could not load apps.json. Serve this folder over HTTP (GitHub Pages or a local server)."
        );
      });
  });
})();
