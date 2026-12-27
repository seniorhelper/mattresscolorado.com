/* Finder rules. No DOM here, so the Node test can load it. */
(function (root) {
  "use strict";
  var SIZES = [["Twin", 38, 75], ["Twin XL", 38, 80], ["Full", 53, 75], ["Queen", 60, 80], ["King", 76, 80], ["California King", 72, 84]];
  var TYPES = {
    foam: ["All-foam", "Foam shapes around the body. Many side sleepers and couples like that feel. Some people find it warm."],
    hybrid: ["Hybrid (coils plus foam or latex)", "Coils under softer layers. Many people who want both cushion and bounce choose it."],
    innerspring: ["Innerspring", "Coils with a thinner top layer. Many people who like a bouncier, airier feel choose it."],
    latex: ["Latex", "A springy, buoyant feel. Many people who dislike a sinking feel choose it. If you have a latex allergy, ask a doctor first."],
    air: ["Adjustable air", "Air chambers you can set firmer or softer, sometimes per side. Ask about pump noise, power and repairs."]
  };

  function firmness(a) {
    var r = { side: [4, 6], back: [5, 7], stomach: [6, 8], mix: [5, 7] }[a.position] || [5, 7];
    var lo = r[0], hi = r[1];
    if (a.weight === "light") { lo -= 1; hi -= 1; }
    if (a.weight === "heavy") { lo += 1; hi += 1; }
    if (a.firm === "soft") { lo = 3; hi = 5; if (a.weight === "heavy") { lo = 4; hi = 6; } }
    if (a.firm === "medium") { lo = 5; hi = 6; }
    if (a.firm === "firm") { lo = 7; hi = 8; if (a.weight === "light") { lo = 6; hi = 7; } }
    var mid = (lo + hi) / 2;
    var word = mid <= 4.5 ? "Soft to medium" : mid <= 5.5 ? "Medium" : mid <= 6.5 ? "Medium to medium-firm" : "Medium-firm to firm";
    return { lo: lo, hi: hi, word: word };
  }

  function types(a) {
    var sp = a.special || [];
    var s = { hybrid: 3, foam: 2, innerspring: 2, latex: 1, air: 0 };
    var why = { foam: [], hybrid: [], innerspring: [], latex: [], air: [] };
    function add(k, n, t) { s[k] += n; if (t) { why[k].push(t); } }
    if (a.position === "side") { add("foam", 2, "you sleep on your side"); add("hybrid", 1); }
    if (a.position === "stomach") { add("innerspring", 1, "you sleep on your stomach"); add("latex", 1, "you sleep on your stomach"); add("foam", -1); }
    if (a.who === "two") { add("foam", 1, "two people share it"); add("hybrid", 1, "two people share it"); add("air", 1, "each side may be set differently"); }
    if (a.who === "child" || a.who === "guest") {
      var t = a.who === "child" ? "it is for a child" : "it is for guests";
      add("innerspring", 2, t); add("foam", 1, t); add("latex", -1); add("air", -9);
    }
    if (a.hot === "yes") { add("innerspring", 2, "you sleep hot"); add("hybrid", 2, "you sleep hot"); add("latex", 1, "you sleep hot"); add("foam", -2); }
    if (a.hot === "some") { add("hybrid", 1, "you sometimes sleep hot"); }
    if (a.weight === "heavy") { add("hybrid", 2, "coils can add support for a heavier body"); add("latex", 1, "you want less sinking"); }
    if (a.firm === "soft") { add("foam", 1, "you like it soft"); }
    if (a.firm === "firm") { add("innerspring", 1, "you like it firm"); add("latex", 1, "you like it firm"); }
    if (sp.indexOf("adjustable") > -1) { add("foam", 2, "you use an adjustable base"); add("latex", 1, "you use an adjustable base"); add("innerspring", -3); }
    if (sp.indexOf("rv") > -1 || a.size === "RV or custom") { add("foam", 2, "a camper or custom bed is easier to fit with foam that can be cut or ordered to shape"); add("air", -3); }
    if (sp.indexOf("bunk") > -1) { add("innerspring", 1, "a bunk needs a height limit you can match"); add("air", -9); }
    var order = ["hybrid", "foam", "innerspring", "latex", "air"];
    return order.filter(function (k) { return s[k] > 0; })
      .sort(function (x, y) { return s[y] - s[x] || order.indexOf(x) - order.indexOf(y); })
      .slice(0, 3)
      .map(function (k) { return { key: k, name: TYPES[k][0], about: TYPES[k][1], why: why[k] }; });
  }

  /* All inputs in inches. Tries the bed both ways in the room. */
  function fits(roomW, roomL, clear, frame, sides) {
    return SIZES.map(function (z) {
      var w = z[1] + frame + clear * sides, l = z[2] + frame + clear;
      return { name: z[0], w: z[1], l: z[2], fits: (w <= roomW && l <= roomL) || (w <= roomL && l <= roomW) };
    });
  }

  var api = { SIZES: SIZES, firmness: firmness, types: types, fits: fits };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; } else { root.Finder = api; }
})(this);
