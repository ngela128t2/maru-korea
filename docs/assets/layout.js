/* Shared header, footer, language switch, list filter. Bump ?v=N on every page when this changes. */
(function () {
  "use strict";
  var body = document.body;
  var root = body.dataset.root || "";            // path from this page to docs/
  var page = body.dataset.page || "";
  var en = document.documentElement.lang === "en";
  var langs = (body.dataset.availableLanguages || "ko").split(",");
  var home = root + (en ? "en/" : "");
  var t = en ? {
    skip: "Skip to content", tag: "Korean history and culture",
    nav: "Main", posts: "All articles", history: "History", people: "People", heritage: "Heritage", everyday: "Everyday", learning: "Learning", food: "Food", place: "Places",
    author: "About Bella", authorId: "#author-en", about: "About", guestbook: "Write to Bella", contact: "Contact", privacy: "Privacy", note: "Written from official and primary sources.", hash: "#en",
    rights: "© 2026 Maru Korea. All rights reserved.", terms: "Please do not copy or republish our articles without permission. Photographs remain under the credit and licence shown with each one."
  } : {
    skip: "본문 바로가기", tag: "한국이 궁금한 분들을 위한 역사·문화 이야기",
    nav: "주 메뉴", posts: "전체 글", history: "역사", people: "인물", heritage: "문화유산", everyday: "생활문화", learning: "배움", food: "음식", place: "장소",
    author: "작가 소개", authorId: "#author", about: "소개", guestbook: "방명록", contact: "문의", privacy: "개인정보", note: "공식·1차 자료를 확인하고 씁니다.", hash: "",
    rights: "© 2026 Maru Korea. All rights reserved.", terms: "글을 허락 없이 복제하거나 다시 싣지 마세요. 사진은 각 사진에 적힌 저작자 표시와 이용 조건을 따릅니다."
  };

  function link(href, text, cls) {
    return '<a href="' + href + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + text + "</a>";
  }
  function other() {
    if (langs.indexOf(en ? "ko" : "en") < 0) return en ? root + "index.html" : root + "en/index.html";
    if (page === "home") return en ? root + "index.html" : root + "en/index.html";
    var file = page === "posts" ? "index.html" + location.search : page + ".html";
    return root + (en ? "" : "en/") + "posts/" + file;
  }

  var list = home + "posts/index.html";
  var header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML =
    '<a class="skip-link" href="#main">' + t.skip + "</a>" +
    '<div class="wrap"><a class="brand" href="' + home + 'index.html">Maru Korea<small>' + t.tag + "</small></a>" +
    '<nav class="site-nav" aria-label="' + t.nav + '">' +
    link(root + "pages/about.html" + t.authorId, t.author) + link(list, t.posts) + link(list + "?category=history", t.history) + link(list + "?category=people", t.people) +
    link(list + "?category=heritage", t.heritage) + link(list + "?category=everyday", t.everyday) + link(list + "?category=learning", t.learning) + link(list + "?category=food", t.food) + link(list + "?category=place", t.place) +
    '<a class="lang-switch" lang="' + (en ? "ko" : "en") + '" hreflang="' + (en ? "ko" : "en") + '" href="' + other() + '">' +
    (en ? "한국어" : "English") + "</a></nav></div><div class=\"maru-strip\" aria-hidden=\"true\"></div>";
  body.insertBefore(header, body.firstChild);
  var main = document.querySelector("main");
  if (main) { main.id = "main"; main.tabIndex = -1; main.style.outline = "none"; }

  var footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = '<div class="wrap"><p><strong>Maru Korea</strong><br>' + t.note + "</p><p>" +
    link(root + "pages/about.html" + t.hash, t.about) +  link(root + "pages/contact.html" + t.hash, t.contact) +
    link(root + "pages/privacy.html" + t.hash, t.privacy) + "</p>" +
    '<p class="site-rights">' + t.rights + "<br>" + t.terms + "</p></div>";
  body.appendChild(footer);

  // Article lists: ?category=<slug>
  if (page === "posts") {
    var cat = new URLSearchParams(location.search).get("category") || "";
    var tabs = document.querySelectorAll(".filters a");
    if (![].some.call(tabs, function (a) { return a.dataset.category === cat; })) cat = "";
    var shown = 0;
    document.querySelectorAll(".card[data-category]").forEach(function (c) {
      c.hidden = !!cat && c.dataset.category !== cat;
      if (!c.hidden) shown++;
    });
    tabs.forEach(function (a) { if (a.dataset.category === cat) a.setAttribute("aria-current", "page"); });
    var empty = document.querySelector(".list-empty");
    if (empty) empty.hidden = shown > 0;
  }
})();
