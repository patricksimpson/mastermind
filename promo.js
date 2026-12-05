(function () {
  var el = document.querySelector("[data-promo-rotator]");
  if (!el) return;

  var base = el.getAttribute("data-logo-base") || "logos/";
  var items = [
    {
      name: "Gram Tracker",
      tagline: "Fast, AI-assisted food & weight tracking",
      href: "https://gramtracker.app",
      logo: base + "gramtracker.svg"
    },
    {
      name: "pointer.bet",
      tagline: "Fast planning poker for agile teams",
      href: "https://pointer.bet",
      logo: base + "pointer.svg"
    },
    {
      name: "izerop.com",
      tagline: "Fast file hosting, short links & Markdown",
      href: "https://izerop.com",
      logo: base + "izerop.svg"
    }
  ];

  // Rotate cleanly on page refresh without repeating the previous banner
  var idx = Math.floor(Math.random() * items.length);
  try {
    var prev = sessionStorage.getItem("izerop_promo_idx");
    if (prev !== null) {
      idx = (parseInt(prev, 10) + 1) % items.length;
    }
    sessionStorage.setItem("izerop_promo_idx", String(idx));
  } catch (e) {}

  var item = items[idx];

  if (!document.getElementById("izerop-promo-styles")) {
    var style = document.createElement("style");
    style.id = "izerop-promo-styles";
    style.textContent =
      ".iz-promo-wrap{grid-column:1/-1;width:100%;max-width:600px;margin:28px auto 0;justify-self:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}" +
      ".iz-promo-box{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:12px;background:#ffffff;border:1.5px solid #e2e8f0;box-shadow:0 2px 8px rgba(15,23,42,.06);text-decoration:none;color:#0f172a;transition:border-color .15s ease,box-shadow .15s ease,transform .15s ease}" +
      ".iz-promo-box:hover,.iz-promo-box:focus-visible{border-color:#94a3b8;box-shadow:0 4px 14px rgba(15,23,42,.1);transform:translateY(-1px);outline:none}" +
      ".iz-promo-logo{width:38px;height:38px;border-radius:9px;flex:none;display:block}" +
      ".iz-promo-body{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;line-height:1.3}" +
      ".iz-promo-name{font-size:15px;font-weight:700;color:#0f172a}" +
      ".iz-promo-tag{font-size:13.5px;font-weight:400;color:#475569}" +
      ".iz-promo-cta{flex:none;font-size:13px;font-weight:600;color:#0f172a;background:#f1f5f9;border:1px solid #e2e8f0;padding:6px 12px;border-radius:8px;white-space:nowrap;transition:background-color .15s ease}" +
      ".iz-promo-box:hover .iz-promo-cta{background:#e2e8f0}" +
      "@media(max-width:480px){.iz-promo-box{padding:12px 14px;gap:12px}.iz-promo-cta{display:none}}";
    document.head.appendChild(style);
  }

  el.className = "iz-promo-wrap";
  el.innerHTML =
    '<a class="iz-promo-box" href="' + item.href + '" target="_blank" rel="noopener">' +
      '<img class="iz-promo-logo" src="' + item.logo + '" width="38" height="38" alt="">' +
      '<span class="iz-promo-body">' +
        '<span class="iz-promo-name">' + item.name + '</span>' +
        '<span class="iz-promo-tag">' + item.tagline + '</span>' +
      '</span>' +
      '<span class="iz-promo-cta">Visit &rarr;</span>' +
    '</a>';
})();
