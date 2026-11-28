/* Checklist scoring — runs only in the browser. The e-mail link is built from the answers on demand. */
(function () {
  "use strict";
  var data = JSON.parse(document.getElementById("ck-data").textContent);
  var form = document.getElementById("ck-form");
  var boxes = Array.prototype.slice.call(form.querySelectorAll('input[type="checkbox"]'));
  var scoreEl = document.getElementById("ck-score");
  var barEl = document.getElementById("ck-bar");
  var bandEl = document.getElementById("ck-band");
  var bandTextEl = document.getElementById("ck-band-text");
  var catsEl = document.getElementById("ck-cats");
  var sendEl = document.getElementById("ck-send");
  var KEY = "ck-answers-" + document.documentElement.lang;

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    boxes.forEach(function (b) { b.checked = saved.indexOf(b.value) !== -1; });
  } catch (e) {}

  function band(score) {
    for (var i = 0; i < data.bands.length; i++) if (score >= data.bands[i].min) return data.bands[i];
    return data.bands[data.bands.length - 1];
  }

  function update() {
    var checked = boxes.filter(function (b) { return b.checked; });
    var score = checked.length, total = boxes.length;
    scoreEl.textContent = score;
    barEl.style.width = (score / total * 100) + "%";
    var b = band(score);
    bandEl.textContent = b.title;
    bandTextEl.textContent = b.text;

    var perCat = {};
    boxes.forEach(function (x) {
      var c = x.getAttribute("data-cat");
      perCat[c] = perCat[c] || { ok: 0, total: 0 };
      perCat[c].total++;
      if (x.checked) perCat[c].ok++;
    });
    catsEl.innerHTML = "";
    Object.keys(perCat).forEach(function (c) {
      var row = document.createElement("div");
      row.className = "ck-cat-row";
      var pct = perCat[c].ok / perCat[c].total * 100;
      row.innerHTML = '<span class="ck-cat-name"></span><span class="ck-cat-bar"><i style="width:' + pct + '%"></i></span><span class="ck-cat-n">' + perCat[c].ok + "/" + perCat[c].total + "</span>";
      row.querySelector(".ck-cat-name").textContent = c;
      catsEl.appendChild(row);
    });

    var gaps = boxes.filter(function (x) { return !x.checked; }).map(function (x) { return "- [" + x.getAttribute("data-cat") + "] " + x.getAttribute("data-text"); });
    var body = data.email_intro + "\n\n" + data.score_label + ": " + score + "/" + total + " (" + b.title + ")\n\n" +
      data.gaps_label + ":\n" + (gaps.length ? gaps.join("\n") : data.none_gaps) + "\n";
    sendEl.href = "mailto:" + data.email + "?subject=" + encodeURIComponent(data.email_subject + ": " + score + "/" + total) +
      "&body=" + encodeURIComponent(body);

    try { localStorage.setItem(KEY, JSON.stringify(checked.map(function (x) { return x.value; }))); } catch (e) {}
  }

  boxes.forEach(function (b) { b.addEventListener("change", update); });
  document.getElementById("ck-reset").addEventListener("click", function () {
    boxes.forEach(function (b) { b.checked = false; });
    update();
    window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 100, behavior: "smooth" });
  });
  update();
})();
