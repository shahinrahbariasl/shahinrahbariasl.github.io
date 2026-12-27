"use strict";
// Without JavaScript all three results stay readable, one below the other.
(() => {
  const demo = document.querySelector(".lens");
  const picks = [...demo.querySelectorAll("[data-pick]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  function show(name, move) {
    demo.dataset.case = name;
    for (const pick of picks) pick.setAttribute("aria-pressed", String(pick.dataset.pick === name));
    for (const result of demo.querySelectorAll(".result")) result.hidden = result.id !== name;
    if (move && !calm.matches)
      document.getElementById(name).animate(
        [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
        { duration: 260, easing: "ease-out" });
  }
  for (const pick of picks) pick.onclick = () => show(pick.dataset.pick, true);
  demo.querySelector(".picks").hidden = false;
  show("removed", false);
})();
