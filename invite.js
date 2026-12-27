const root = document.documentElement;
const main = document.querySelector("main");
const opening = document.querySelector(".opening");

/* Envelope: tap, let the CSS sequence play out, then hand over to the page. */
history.scrollRestoration = "manual";
scrollTo(0, 0);
main.inert = true;

const card = document.querySelector(".card");
const timed = animations => animations.filter(animation => animation.timeline === document.timeline && !animation.effect.target.closest(".drift"));

opening.addEventListener("click", async () => {
  if (root.dataset.state === "opening") {
    // A second tap skips ahead.
    timed([...opening.getAnimations({ subtree: true }), ...card.getAnimations({ subtree: true })]).forEach(animation => animation.finish());
    return;
  }
  root.dataset.state = "opening";
  scatterLeaves();
  await Promise.allSettled(timed(opening.getAnimations({ subtree: true })).map(animation => animation.finished));
  root.dataset.state = "open";
  main.inert = false;
  card.focus({ preventScroll: true });
});

function scatterLeaves() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const count = 28;
  const between = (low, high) => low + Math.random() * (high - low);
  const either = () => (Math.random() < .5 ? -1 : 1);
  const drift = document.createElement("div");
  drift.className = "drift";
  drift.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i++) {
    const leaf = document.createElement("span");
    // Each leaf gets its own strip of the width, in shuffled order, so they never bunch up.
    const across = ((i * 11) % count + Math.random()) / count * 100 - 3;
    leaf.style.cssText = `left:${across}%;--size:${between(.9, 2.2)}rem;--wait:${2.3 + i * .16}s;--time:${between(5, 7.5)}s;--sway:${either() * between(1.2, 2.8)}rem;--turn:${either() * between(200, 380)}deg`;
    drift.append(leaf);
  }
  // Behind the text, so the verse and names stay readable.
  document.querySelector(".card-text").before(drift);
  Promise.allSettled(drift.getAnimations({ subtree: true }).map(animation => animation.finished)).then(() => drift.remove());
}

/* Countdown */
const target = new Date(document.querySelector("#nikah-time").dateTime).getTime();
const cells = document.querySelectorAll("[data-unit]");
const sizes = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

function tick() {
  let left = Math.floor((target - Date.now()) / 1000);
  if (left <= 0) {
    clearInterval(timer);
    document.querySelector("#plate").hidden = true;
    document.querySelector("#countdown-title").textContent = "The day has arrived";
    document.querySelector("#countdown-note").textContent = "Alhamdulillah";
    return;
  }
  for (const cell of cells) {
    const size = sizes[cell.dataset.unit];
    cell.textContent = Math.floor(left / size);
    left %= size;
  }
}
const timer = setInterval(tick, 1000);
tick();
