// AtlasLens map zoom: twelve frames of the real map, each about 1.47 times closer than the last. Neighbouring
// frames share one fixed point, so scaling and cross-fading them reads as one continuous zoom.
(() => {
  const root = document.getElementById("zoomer");
  if (!root) return;
  const LAST = 11, STEP = Math.pow(67.742, 1 / LAST), ORIGIN = ["2.966%", "35.269%"];
  const CAPTIONS = [
    [0, "In this made-up shop the pricing API is critical: 16 parts use it directly (red), and 116 rely on it in all."],
    [4, "Closer in, each domain opens into its services, with the affected parts still marked."],
    [9, "Then every component gets a card: what it does, what it provides and uses, and whether it has tests."],
    [11, "All the way in, you’re looking at the functions behind the card."],
  ];
  const view = root.querySelector(".zoom-view"), first = view.querySelector("img"), range = root.querySelector("input");
  const caption = root.querySelector(".zoom-cap"), levels = [...root.querySelectorAll("[data-l]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let at = 0, raf = 0, level = -1, frames = null, plain = null;
  view.style.setProperty("--ox", ORIGIN[0]);
  view.style.setProperty("--oy", ORIGIN[1]);
  const smooth = (x) => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));

  function show(z) {
    at = Math.min(LAST, Math.max(0, z));
    const i = Math.min(LAST - 1, Math.floor(at)), f = at - i;
    frames?.forEach((img, n) => {
      const on = n === i || n === i + 1;
      img.style.visibility = on ? "visible" : "hidden";
      if (!on) return;
      img.style.transform = `scale(${Math.pow(STEP, at - n)})`;
      img.style.opacity = n === i ? 1 : smooth((f - 0.15) / 0.7);
      img.classList.toggle("over", n === i + 1 && f < 0.995);
    });
    range.value = at;
    const now = CAPTIONS.findLastIndex(([from]) => at >= from - 0.6);
    range.setAttribute("aria-valuetext", levels[now].textContent);
    if (now === level) return;
    level = now;
    levels.forEach((b, n) => b.setAttribute("aria-pressed", n === now));
    caption.textContent = CAPTIONS[now][1];
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; if (plain) plain.style.opacity = 0; };
  function go(to, ms) {
    stop();
    if (calm.matches) { show(to); return Promise.resolve(); }
    const from = at, start = performance.now(), time = ms || 350 + Math.abs(to - from) * 260;
    return new Promise((done) => {
      const tick = (t) => {
        const p = Math.min(1, Math.max(0, (t - start) / time));
        show(from + (to - from) * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p)));
        if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; done(); }
      };
      raf = requestAnimationFrame(tick);
    });
  }

  let touched = false;
  const user = () => { touched = true; stop(); caption.setAttribute("aria-live", "polite"); };
  async function load() {
    const make = (name) => {
      const img = new Image(); img.alt = ""; img.decoding = "async"; img.src = `atlaslens/${name}.webp`; return img;
    };
    const rest = Array.from({ length: LAST }, (_, n) => make(`z${n + 1}`));
    const before = make("c0");
    await Promise.all([first, ...rest, before].map((img) => img.decode()));
    rest.forEach((img) => { img.style.visibility = "hidden"; view.append(img); });
    before.style.transition = "opacity .9s"; before.style.opacity = 0; view.append(before);
    frames = [first, ...rest]; plain = before;
    root.querySelector(".zoom-bar").hidden = false;
    show(0);
  }
  range.oninput = () => { user(); show(+range.value); };
  range.onchange = () => go(Math.round(at)); // settle on a whole frame, where the text is sharp
  range.onkeydown = (e) => {
    const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: LAST }[e.key];
    if (to === undefined) return;
    e.preventDefault(); user(); go(Math.min(LAST, Math.max(0, Math.round(to))));
  };
  root.querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => { user(); go(Math.min(LAST, Math.max(0, Math.round(at + 2 * b.dataset.z)))); }));
  levels.forEach((b) => (b.onclick = () => { user(); go(+b.dataset.l); }));

  // One quiet pass when the map first comes into view: highlight, zoom in, zoom out. Any control ends it.
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function intro() {
    if (calm.matches || touched) return;
    plain.style.opacity = 1;
    await wait(1500); if (touched) return;
    plain.style.opacity = 0;
    await wait(1700);
    for (const [to, ms, rest] of [[4, 1700, 900], [9, 1900, 1100], [11, 1000, 1600], [0, 2600, 0]]) {
      if (touched) return;
      await go(to, ms); await wait(rest);
    }
  }
  const near = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    near.disconnect();
    load().then(() => {
      const seen = new IntersectionObserver((s) => { if (s.some((x) => x.isIntersecting)) { seen.disconnect(); intro(); } }, { threshold: 0.5 });
      seen.observe(view);
    }).catch(() => {}); // the picture alone still tells the story
  }, { rootMargin: "500px" });
  near.observe(root);
})();
