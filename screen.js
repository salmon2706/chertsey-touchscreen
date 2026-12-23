"use strict";

const BUSINESSES = ["Eurest", "Restaurant Associates", "ESS", "Chartwells", "Levy", "Medirest"];
const ALL_SITES = [...LONDON, ...OUTSIDE];

const mercator = (lat) => Math.log(Math.tan((45 + lat / 2) * Math.PI / 180));
const ukPoint = (lon, lat) => [
  (lon + 10.6) / 12.45 * 654,
  (mercator(58.75) - mercator(lat)) / (mercator(58.75) - mercator(49.9)) * 800,
];
/* London close-up: 442 x 260 units, same distance per unit across and down. */
const londonPoint = (lon, lat) => [(lon + 0.235) * 1579, (51.556 - lat) * 2536];
const byId = (id) => document.getElementById(id);

function shape(parent, tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  byId(parent).appendChild(el);
  return el;
}

function pin(parent, [cx, cy], r) {
  return shape(parent, "circle", { class: "pin", cx, cy, r });
}

shape("london", "path", { class: "river", d: "M" + THAMES.map((p) => londonPoint(...p).join(" ")).join("L") });

const marks = {};
OUTSIDE.forEach(([, place, lon, lat]) => { marks[place] = pin("pins", ukPoint(lon, lat), 9); });
LONDON.forEach(([, place, lon, lat]) => { marks[place] = pin("london", londonPoint(lon, lat), 8); });

/* One ring on the big map stands for all of London. */
const [lx, ly] = ukPoint(-0.12, 51.51);
const londonRing = shape("pins", "circle", { class: "city", cx: lx, cy: ly, r: 17 });

const halos = {
  pins: shape("pins", "circle", { class: "ping", r: 14 }),
  london: shape("london", "circle", { class: "ping", r: 12 }),
};

/* Turns the latest site's pin green. */
function light([business, place, lon, lat]) {
  const inLondon = LONDON.some((site) => site[1] === place);
  Object.values(marks).forEach((mark) => mark.classList.remove("live"));
  marks[place].classList.add("live");
  marks[place].parentNode.appendChild(marks[place]);
  londonRing.classList.toggle("live", inLondon);
  const [x, y] = inLondon ? londonPoint(lon, lat) : ukPoint(lon, lat);
  halos.london.style.display = inLondon ? "" : "none";
  halos.pins.style.display = inLondon ? "none" : "";
  const halo = inLondon ? halos.london : halos.pins;
  halo.setAttribute("cx", x);
  halo.setAttribute("cy", y);
  const short = business === "Restaurant Associates" ? "RA" : business;
  byId("now-site").textContent = `${short}, ${place}`;
}

/* Simulated rinses for the mock-up. The live screen must only count real ones. */
const BASE = 111304;
let total = BASE;
let current = ALL_SITES[0];
let last = Date.now();

function showAge() {
  const seconds = Math.floor((Date.now() - last) / 1000);
  byId("now-when").textContent = seconds < 5 ? "Just now" : `Last rinse ${seconds} seconds ago`;
}

function replay(el, name) {
  el.classList.remove(name);
  void el.getBoundingClientRect();
  el.classList.add(name);
}

function rinse() {
  const others = ALL_SITES.filter((site) => site !== current);
  current = others[Math.floor(Math.random() * others.length)];
  total = total >= BASE + 40 ? BASE : total + 1; // never drift far from the real total
  last = Date.now();
  byId("total").textContent = total.toLocaleString("en-GB");
  replay(byId("plus"), "show");
  light(current);
  showAge();
  setTimeout(rinse, 7000 + Math.random() * 9000);
}

const counts = BUSINESSES.map((name) => [name, ALL_SITES.filter((site) => site[0] === name).length]);
byId("sites").innerHTML = counts.map(([name, count]) =>
  `<li class="${count ? "" : "empty"}"><span>${name}</span>` +
  `<b>${count ? `${count} ${count === 1 ? "site" : "sites"}` : "Be the first"}</b></li>`).join("");

function fit() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  // On the portrait panel, fill it so the bezel is measured from the physical edge.
  // In any other shape of window, keep the proportions and leave a surround.
  const panel = Math.abs(w / h / (1170 / 2085) - 1) < 0.12;
  const sx = panel ? w / 1170 : Math.min(w / 1170, h / 2085);
  const sy = panel ? h / 2085 : sx;
  document.body.style.background = panel ? "#000" : "#d8dade";
  byId("screen").style.transform = `translate(${(w - 1170 * sx) / 2}px, ${(h - 2085 * sy) / 2}px) scale(${sx}, ${sy})`;
}

light(current);
showAge();
setInterval(showAge, 1000);
setTimeout(rinse, 6000);
window.addEventListener("resize", fit);
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
fit();
