/* Hilal House v2 — shop filtering and the product editor. No dependencies. */
(function () {
  "use strict";

  /* ---------------- shop: search, category, sort ---------------- */

  var grid = document.getElementById("grid");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
    var search = document.getElementById("search");
    var sort = document.getElementById("sort");
    var chips = Array.prototype.slice.call(document.querySelectorAll("#chips .chip"));
    var resultLine = document.getElementById("result-line");
    var empty = document.getElementById("empty");
    var state = { q: "", cat: "all", sort: "featured" };

    function apply() {
      var shown = 0;
      cards.forEach(function (c) {
        var okCat = state.cat === "all" || (" " + c.dataset.cats + " ").indexOf(" " + state.cat + " ") > -1;
        var okText = !state.q || (c.dataset.text || "").indexOf(state.q) > -1;
        var show = okCat && okText;
        c.hidden = !show;
        if (show) { shown++; }
      });
      var order = cards.slice();
      if (state.sort === "price-asc") {
        order.sort(function (a, b) { return parseFloat(a.dataset.price) - parseFloat(b.dataset.price); });
      } else if (state.sort === "price-desc") {
        order.sort(function (a, b) { return parseFloat(b.dataset.price) - parseFloat(a.dataset.price); });
      } else if (state.sort === "new") {
        order.sort(function (a, b) { return (b.dataset.added || "").localeCompare(a.dataset.added || ""); });
      } else {
        order.sort(function (a, b) { return parseFloat(a.dataset.featured) - parseFloat(b.dataset.featured); });
      }
      order.forEach(function (c) { grid.appendChild(c); });
      if (resultLine) {
        resultLine.textContent = shown === cards.length
          ? cards.length + " products"
          : shown + " of " + cards.length + " products";
      }
      if (empty) { empty.hidden = shown > 0; }
    }

    if (search) {
      search.addEventListener("input", function () {
        state.q = search.value.trim().toLowerCase();
        apply();
      });
    }
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        apply();
      });
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.cat = chip.dataset.cat;
        chips.forEach(function (c) { c.classList.toggle("is-on", c === chip); });
        apply();
      });
    });

    var params = new URLSearchParams(window.location.search);
    var wanted = params.get("category");
    if (wanted) {
      var match = chips.filter(function (c) { return c.dataset.cat === wanted; })[0];
      if (match) {
        state.cat = wanted;
        chips.forEach(function (c) { c.classList.toggle("is-on", c === match); });
      }
    }
    apply();
  }

  /* ---------------- product editor ---------------- */

  var form = document.getElementById("pform");
  if (form) {
    var out = document.getElementById("out");
    var lastEntry = null;

    function slug(s) {
      return (s || "product").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "product";
    }

    function build() {
      var f = new FormData(form);
      var name = (f.get("name") || "").trim();
      var entry = {
        id: slug(name),
        name: name,
        short: (f.get("short") || "").trim(),
        categories: [f.get("category")],
        kicker: "",
        price: (f.get("price") || "").trim(),
        compare_at: (f.get("compare_at") || "").trim(),
        price_note: (f.get("price_note") || "").trim(),
        image: (f.get("image") || "").trim() || "placeholder.jpg",
        gallery: [],
        specs: {
          Pages: (f.get("pages") || "").trim(),
          "Page size": (f.get("sizes") || "").trim(),
          Language: (f.get("language") || "").trim(),
          Format: "PDF",
          Printing: "Print at home"
        },
        long: [(f.get("short") || "").trim()],
        inside: (f.get("inside") || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean),
        note: "",
        gumroad: (f.get("gumroad") || "").trim(),
        amazon: "",
        featured: 99,
        added: new Date().toISOString().slice(0, 10)
      };
      entry.gallery = [{ src: entry.image, alt: name + " cover" }];
      Object.keys(entry.specs).forEach(function (k) {
        if (!entry.specs[k]) { delete entry.specs[k]; }
      });
      lastEntry = entry;
      out.textContent = JSON.stringify(entry, null, 2);
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      build();
    });

    var dl = document.getElementById("download");
    if (dl) {
      dl.addEventListener("click", function () {
        if (!lastEntry) { build(); }
        var blob = new Blob([JSON.stringify(lastEntry, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = (lastEntry ? lastEntry.id : "product") + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
      });
    }
  }
})();
