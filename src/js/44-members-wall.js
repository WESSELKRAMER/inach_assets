/* Members logo wall (network page): the CMS member cards become small logo
   tiles; name and country appear on hover / focus (always shown on touch
   screens). Region chips above filter the wall. Regions come from the
   country label on each card; a country not in the list lands in "Beyond
   Europe" when it isn't European, so check REGIONS when adding members. */
!(function () {
  var REGIONS = [
    ["Western Europe", ["Austria", "Belgium", "France", "Germany", "Ireland", "Luxembourg", "Netherlands", "The Netherlands", "Switzerland", "United Kingdom", "Liechtenstein", "Monaco"]],
    ["Northern & Baltic", ["Denmark", "Estonia", "Finland", "Iceland", "Latvia", "Lithuania", "Norway", "Sweden", "Faroe Islands", "Greenland"]],
    ["Central & Eastern", ["Bulgaria", "Croatia", "Czech Republic", "Czechia", "Hungary", "Moldova", "Poland", "Romania", "Russia", "Serbia", "Slovakia", "Slovenia", "Ukraine", "Belarus", "Georgia", "Armenia", "Azerbaijan"]],
    ["Southern Europe", ["Albania", "Bosnia and Herzegovina", "Cyprus", "Greece", "Italy", "Kosovo", "Malta", "Montenegro", "North Macedonia", "Macedonia", "Portugal", "Spain", "Andorra", "San Marino", "Vatican", "Turkey", "Türkiye"]],
    ["Beyond Europe", []],
  ];
  function regionOf(country) {
    for (var i = 0; i < REGIONS.length - 1; i++) if (REGIONS[i][1].indexOf(country) >= 0) return REGIONS[i][0];
    return "Beyond Europe";
  }

  function wall(root) {
    var grid = root.querySelector("[data-members-grid]");
    if (!grid || grid.classList.contains("is-wall")) return;
    var items = [].slice.call(grid.querySelectorAll(":scope > [role=listitem]"));
    if (!items.length) return;
    grid.classList.add("is-wall");

    var counts = {};
    items.forEach(function (li) {
      var label = li.querySelector(".content_card_meta .label");
      var r = regionOf(label ? label.textContent.trim() : "");
      li.dataset.region = r;
      counts[r] = (counts[r] || 0) + 1;
      var card = li.querySelector(".content_card");
      var name = li.querySelector(".heading-s");
      if (card && name) card.setAttribute("aria-label", name.textContent.trim() + (label ? ", " + label.textContent.trim() : "") + " (opens website)");
    });

    var bar = document.createElement("div");
    bar.className = "members_filter";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Filter members by region");
    var chips = [["All", items.length]].concat(
      REGIONS.filter(function (r) { return counts[r[0]]; }).map(function (r) { return [r[0], counts[r[0]]]; }),
    );
    bar.innerHTML = chips
      .map(function (c, i) {
        return '<button type="button" class="news_chip' + (i ? "" : " is-active") + '" aria-pressed="' + !i + '" data-region="' + c[0] + '">' +
          c[0] + ' <span class="members_filter_n">' + c[1] + "</span></button>";
      })
      .join("");
    grid.parentNode.insertBefore(bar, grid);

    function onClick(e) {
      var b = e.target.closest("button");
      if (!b) return;
      var r = b.dataset.region;
      [].forEach.call(bar.children, function (x) {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
      items.forEach(function (li) {
        li.hidden = r !== "All" && li.dataset.region !== r;
      });
    }
    bar.addEventListener("click", onClick);
  }
  inachEarly(wall);
  inachPage(wall);
})();
