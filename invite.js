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

/* Scratch to reveal */
const scratch = document.querySelector("#scratch");
const pen = scratch.getContext("2d", { willReadFrequently: true });
let last = null;

function reveal() {
  scratch.classList.add("done");
  scratch.removeAttribute("tabindex");
  scratch.setAttribute("aria-hidden", "true");
}

async function coat() {
  await document.fonts.load('32px "Pinyon Script"');
  const { clientWidth: w, clientHeight: h } = scratch;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  scratch.width = w * ratio;
  scratch.height = h * ratio;
  pen.scale(ratio, ratio);
  pen.fillStyle = "#fffafa";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#54303b";
  pen.textAlign = "center";
  pen.font = `${w * 0.17}px "Pinyon Script"`;
  pen.fillText("Scratch", w / 2, h * 0.48);
  pen.fillText("to reveal", w / 2, h * 0.6);
  pen.globalCompositeOperation = "destination-out";
  pen.lineCap = "round";
  pen.lineWidth = w * 0.24;
}

function rub(event) {
  const box = scratch.getBoundingClientRect();
  const point = [event.clientX - box.left, event.clientY - box.top];
  pen.beginPath();
  pen.moveTo(...(last ?? point));
  pen.lineTo(...point);
  pen.stroke();
  last = point;
}

function clearedShare() {
  const { data } = pen.getImageData(0, 0, scratch.width, scratch.height);
  let clear = 0, total = 0;
  for (let i = 3; i < data.length; i += 160, total++) if (data[i] < 40) clear++;
  return clear / total;
}

scratch.addEventListener("pointerdown", event => {
  scratch.setPointerCapture(event.pointerId);
  last = null;
  rub(event);
});
scratch.addEventListener("pointermove", event => { if (last) rub(event); });
for (const end of ["pointerup", "pointercancel"]) {
  scratch.addEventListener(end, () => {
    last = null;
    if (clearedShare() > 0.35) reveal();
  });
}
scratch.addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    reveal();
  }
});
coat();
