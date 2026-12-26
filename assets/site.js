(function () {
  var root = document.documentElement;
  var KEY = "vkr-theme";

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function current() {
    return root.getAttribute("data-theme") ||
      (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function label(btn) {
    btn.textContent = current() === "dark" ? "Light" : "Dark";
    btn.setAttribute("aria-label", current() === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  var s = stored();
  if (s) root.setAttribute("data-theme", s);
  else if (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) root.setAttribute("data-theme", "dark");

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      label(btn);
      btn.addEventListener("click", function () {
        var next = current() === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        store(next);
        label(btn);
      });
    }

    var toc = document.querySelector("[data-toc]");
    if (toc) {
      var lab = document.createElement("span");
      lab.textContent = "On this page";
      toc.appendChild(lab);
      document.querySelectorAll(".sec > h2 .h").forEach(function (h) {
        var sec = h.closest(".sec");
        if (!sec.id) sec.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        var a = document.createElement("a");
        a.href = "#" + sec.id;
        a.textContent = h.textContent;
        toc.appendChild(a);
      });
    }

    document.querySelectorAll("[data-filter-group]").forEach(function (group) {
      var target = document.getElementById(group.getAttribute("data-filter-group"));
      if (!target) return;
      var buttons = group.querySelectorAll("button[data-filter]");
      buttons.forEach(function (b) {
        b.addEventListener("click", function () {
          var f = b.getAttribute("data-filter");
          buttons.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          target.querySelectorAll("[data-kind]").forEach(function (item) {
            var kinds = item.getAttribute("data-kind").split(" ");
            item.hidden = !(f === "all" || kinds.indexOf(f) !== -1);
          });
          var shown = target.querySelectorAll("[data-kind]:not([hidden])").length;
          var status = document.getElementById(group.getAttribute("data-filter-group") + "-status");
          if (status) status.textContent = shown + (shown === 1 ? " item" : " items");
        });
      });
    });

    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$", right: "$", display: false }
        ],
        ignoredClasses: ["no-math"],
        throwOnError: false
      });
    }
  });
})();
