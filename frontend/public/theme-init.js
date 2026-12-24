(function () {
  try {
    var stored = localStorage.getItem("lc-theme");
    var theme =
      stored === "day" || stored === "night"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "night"
          : "day";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "day");
  }
})();
