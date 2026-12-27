/* Home feed: newest article first. The static HTML stays in place if anything here fails. */
(function () {
  "use strict";
  if (document.body.dataset.page !== "home") return;
  var root = document.body.dataset.root || "";
  var lang = document.documentElement.lang === "en" ? "en" : "ko";
  var assets = root + "assets/";
  var posts = root + (lang === "en" ? "en/" : "") + "posts/";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function anchor(href, text) {
    var a = el("a", "", text);
    a.href = href;
    return a;
  }
  function image(item, credits, eager) {
    var c = credits[item.img] || {};
    var img = el("img");
    img.src = assets + "images/" + item.img;
    img.width = 1200;
    img.height = 800;
    img.alt = (lang === "en" ? c.descriptionEn : c.descriptionKo) || "";
    if (!eager) img.loading = "lazy";
    img.decoding = "async";
    return img;
  }
  function credit(item, credits) {
    var c = credits[item.img];
    if (!c) return null;
    var p = el("p", "credit");
    if (c.license === "Own work") {
      p.append((lang === "en" ? "Illustration: " : "그림: ") + c.author);
      return p;
    }
    p.append(lang === "en" ? "Photo: " : "사진: ", anchor(c.source, c.author), " · ", anchor(c.licenseUrl || c.source, c.license));
    return p;
  }
  function heading(level, item) {
    var h = el(level);
    h.append(anchor(posts + item.slug + ".html", item[lang].title));
    return h;
  }
  function lead(item, credits) {
    var pic = el("div");
    pic.append(image(item, credits, true));
    var cr = credit(item, credits);
    if (cr) pic.append(cr);
    var txt = el("div");
    txt.append(el("p", "journal-kicker", item[lang].kicker.join(" · ")), heading("h2", item),
      el("p", "deck", item[lang].lead), el("p", "meta", item[lang].date));
    return [pic, txt];
  }
  function card(item, credits, withImage) {
    var a = el("article", "card");
    if (withImage) a.append(image(item, credits));
    a.append(el("p", "journal-kicker", item[lang].cat), heading("h3", item),
      el("p", "desc", item[lang].desc), el("p", "meta", item[lang].date));
    return a;
  }
  function fill(id, nodes) {
    var box = document.getElementById(id);
    if (!box) return;
    box.replaceChildren.apply(box, nodes);
    (box.closest("[data-feed-section]") || box).hidden = nodes.length === 0;
  }
  function json(name) {
    return fetch(assets + name, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(name + " " + r.status);
      return r.json();
    });
  }

  Promise.all([json("articles.json"), json("images/photo-credits.json")]).then(function (res) {
    var items = res[0].slice().sort(function (a, b) { return a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0; });
    if (!items.length) return;
    var credits = {};
    res[1].forEach(function (c) { credits[c.asset] = c; });
    fill("feed-lead", lead(items[0], credits));
    fill("feed-agenda", items.slice(1, 3).map(function (i) { return card(i, credits, false); }));
    fill("feed-latest", items.slice(3, 9).map(function (i) { return card(i, credits, true); }));
  }).catch(function (e) { console.warn("home feed: keeping static content", e); });
})();
