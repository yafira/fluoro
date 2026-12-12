// two tabs at the top of the homepage: print (the fluoro tool) and loop (the gif and clip page)
// the panels are shown and hidden in place, so nothing moves in the markup

(function () {
  var main = document.querySelector("main.sheet");
  var loop = document.getElementById("loop");
  var anchor = main && main.querySelector(".riso-sub");
  if (!main || !loop || !anchor) return;

  var bar = document.createElement("div");
  bar.className = "tabs";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", "Fluoro tools");
  bar.innerHTML =
    '<button type="button" role="tab" data-tab="print" aria-selected="true">Print</button>' +
    '<button type="button" role="tab" data-tab="loop" aria-selected="false">Loop <span class="loop-new">new</span></button>';
  anchor.after(bar);

  // everything after the tabs is the print panel, except the loop section (the install block stays with print)
  var printPanels = [];
  for (var el = bar.nextElementSibling; el; el = el.nextElementSibling) {
    if (el !== loop) printPanels.push(el);
  }

  function show(name) {
    var isLoop = name === "loop";
    printPanels.forEach(function (p) { p.hidden = isLoop; });
    loop.hidden = !isLoop;
    bar.querySelectorAll("[role='tab']").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-tab") === name));
    });
    history.replaceState(null, "", isLoop ? "#loop" : "#print");
  }

  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tab]");
    if (b) show(b.getAttribute("data-tab"));
  });

  show(location.hash === "#loop" ? "loop" : "print");
})();
