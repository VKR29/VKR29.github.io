(function () {
  var MAX_VARS = 10;

  function tokenize(src) {
    var toks = [], i = 0;
    while (i < src.length) {
      var c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      var rest = src.slice(i);
      var m;
      if ((m = rest.match(/^(<->|<=>|↔|⟺|iff\b)/))) { toks.push({ t: "iff", pos: i }); i += m[0].length; continue; }
      if ((m = rest.match(/^(->|=>|→|⟹|implies\b)/))) { toks.push({ t: "imp", pos: i }); i += m[0].length; continue; }
      if ((m = rest.match(/^(&&|&|∧|\/\\|and\b)/))) { toks.push({ t: "and", pos: i }); i += m[0].length; continue; }
      if ((m = rest.match(/^(\|\||\||∨|\\\/|or\b)/))) { toks.push({ t: "or", pos: i }); i += m[0].length; continue; }
      if ((m = rest.match(/^(~|!|¬|not\b)/))) { toks.push({ t: "not", pos: i }); i += m[0].length; continue; }
      if (c === "(") { toks.push({ t: "(", pos: i }); i++; continue; }
      if (c === ")") { toks.push({ t: ")", pos: i }); i++; continue; }
      if ((m = rest.match(/^[A-Za-z][A-Za-z0-9_']*/))) {
        var w = m[0];
        if (w === "T" || w === "true" || w === "1") toks.push({ t: "const", v: true, pos: i });
        else if (w === "F" || w === "false") toks.push({ t: "const", v: false, pos: i });
        else toks.push({ t: "var", v: w, pos: i });
        i += w.length; continue;
      }
      if (c === "0") { toks.push({ t: "const", v: false, pos: i }); i++; continue; }
      if (c === "1") { toks.push({ t: "const", v: true, pos: i }); i++; continue; }
      throw new Error("Unexpected character \u201c" + c + "\u201d at position " + (i + 1) + ".");
    }
    return toks;
  }

  function parse(src) {
    var toks = tokenize(src), k = 0;
    if (!toks.length) throw new Error("Type a formula first.");
    function peek() { return toks[k]; }
    function eat(t) {
      var x = toks[k];
      if (!x || x.t !== t) {
        var where = x ? "at position " + (x.pos + 1) : "at the end";
        throw new Error("Expected " + (t === ")" ? "a closing bracket" : t) + " " + where + ".");
      }
      k++; return x;
    }
    function iff() {
      var l = imp();
      while (peek() && peek().t === "iff") { k++; l = { op: "iff", a: l, b: imp() }; }
      return l;
    }
    function imp() {
      var l = or();
      if (peek() && peek().t === "imp") { k++; return { op: "imp", a: l, b: imp() }; }
      return l;
    }
    function or() {
      var l = and();
      while (peek() && peek().t === "or") { k++; l = { op: "or", a: l, b: and() }; }
      return l;
    }
    function and() {
      var l = un();
      while (peek() && peek().t === "and") { k++; l = { op: "and", a: l, b: un() }; }
      return l;
    }
    function un() {
      var x = peek();
      if (!x) throw new Error("The formula ends too early.");
      if (x.t === "not") { k++; return { op: "not", a: un() }; }
      if (x.t === "(") { k++; var e = iff(); eat(")"); return { op: "paren", a: e }; }
      if (x.t === "var") { k++; return { op: "var", v: x.v }; }
      if (x.t === "const") { k++; return { op: "const", v: x.v }; }
      throw new Error("Expected a variable or \u201c(\u201d at position " + (x.pos + 1) + ".");
    }
    var e = iff();
    if (k < toks.length) throw new Error("Unexpected symbol at position " + (toks[k].pos + 1) + ".");
    return e;
  }

  function vars(e, acc) {
    acc = acc || [];
    if (e.op === "var") { if (acc.indexOf(e.v) === -1) acc.push(e.v); }
    else { if (e.a) vars(e.a, acc); if (e.b) vars(e.b, acc); }
    return acc;
  }

  function ev(e, env) {
    switch (e.op) {
      case "var": return env[e.v];
      case "const": return e.v;
      case "paren": return ev(e.a, env);
      case "not": return !ev(e.a, env);
      case "and": return ev(e.a, env) && ev(e.b, env);
      case "or": return ev(e.a, env) || ev(e.b, env);
      case "imp": return !ev(e.a, env) || ev(e.b, env);
      case "iff": return ev(e.a, env) === ev(e.b, env);
    }
  }

  function tex(e) {
    switch (e.op) {
      case "var": return /^[A-Za-z]$/.test(e.v) ? e.v : (e.v.match(/^([A-Za-z])(\d+)$/) ? e.v.replace(/^([A-Za-z])(\d+)$/, "$1_{$2}") : "\\mathit{" + e.v.replace(/_/g, "\\_").replace(/'/g, "'") + "}");
      case "const": return e.v ? "\\top" : "\\bot";
      case "paren": return "(" + tex(e.a) + ")";
      case "not": return "\\lnot " + tex(e.a);
      case "and": return tex(e.a) + " \\land " + tex(e.b);
      case "or": return tex(e.a) + " \\lor " + tex(e.b);
      case "imp": return tex(e.a) + " \\to " + tex(e.b);
      case "iff": return tex(e.a) + " \\leftrightarrow " + tex(e.b);
    }
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function run() {
    var input = document.getElementById("tt-input");
    var verdict = document.getElementById("tt-verdict");
    var out = document.getElementById("tt-out");
    var e;
    try { e = parse(input.value); }
    catch (err) {
      verdict.innerHTML = '<span class="err">' + esc(err.message) + "</span>";
      out.innerHTML = ""; out.style.display = "none";
      input.setAttribute("aria-invalid", "true");
      return;
    }
    input.removeAttribute("aria-invalid");
    var vs = vars(e);
    if (vs.length > MAX_VARS) {
      verdict.innerHTML = '<span class="err">This formula has ' + vs.length + " variables. The limit is " + MAX_VARS + ", which is already 1024 rows.</span>";
      out.innerHTML = ""; out.style.display = "none";
      return;
    }
    var n = vs.length, rows = 1 << n, models = 0, body = [];
    for (var r = 0; r < rows; r++) {
      var env = {}, cells = [];
      for (var j = 0; j < n; j++) {
        var val = !((r >> (n - 1 - j)) & 1);
        env[vs[j]] = val;
        cells.push("<td>" + (val ? "T" : "F") + "</td>");
      }
      var res = ev(e, env);
      if (res) models++;
      cells.push('<td class="res ' + (res ? "T" : "F") + '">' + (res ? "T" : "F") + "</td>");
      body.push("<tr>" + cells.join("") + "</tr>");
    }
    var kind = models === rows ? "Valid: true in every row." :
      models === 0 ? "Unsatisfiable: false in every row." :
      "Satisfiable but not valid: true in " + models + " of " + rows + " rows.";
    var rendered = "";
    if (window.katex) {
      try { rendered = katex.renderToString(tex(e), { throwOnError: false }); } catch (x) { rendered = ""; }
    }
    verdict.innerHTML = (rendered ? '<span class="rendered">' + rendered + "</span>" : "") + esc(kind);
    var head = vs.map(function (v) {
      var h = window.katex ? katex.renderToString(tex({ op: "var", v: v }), { throwOnError: false }) : esc(v);
      return '<th scope="col">' + h + "</th>";
    }).join("") + '<th scope="col" class="res">Value</th>';
    out.style.display = "";
    out.innerHTML = '<table class="tt"><thead><tr>' + head + "</tr></thead><tbody>" + body.join("") + "</tbody></table>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("tt-form");
    if (!form) return;
    form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); });
    form.querySelectorAll("button[data-ex]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.getElementById("tt-input").value = b.getAttribute("data-ex");
        run();
      });
    });
    run();
  });
})();
