const $ = (id) => document.getElementById(id);

const speed = $("speed");
const custom = $("custom");
const delay = $("delay");
let site = "netflix"; // which site's settings are shown
speed.max = PRESETS.length - 1;

for (const [i, p] of PRESETS.entries()) {
  $("dots").append(document.createElement("span"));
  const b = document.createElement("button");
  b.textContent = `${p}×`;
  b.onclick = () => setSpeed(p, true);
  $("labels").append(b);
}

const setFill = (input) =>
  input.parentElement.style.setProperty("--p", (input.value - input.min) / (input.max - input.min));

function setSpeed(m, save) {
  const exact = PRESETS.indexOf(m);
  // Non-preset value: park the thumb on the nearest stop and mark it as custom.
  const idx = exact >= 0 ? exact : PRESETS.reduce((b, p, i) => (Math.abs(p - m) < Math.abs(PRESETS[b] - m) ? i : b), 0);
  speed.value = idx;
  setFill(speed);
  $("speedCard").classList.toggle("is-custom", exact < 0);
  $("dots").querySelectorAll("span").forEach((d, i) => d.classList.toggle("on", exact >= 0 && i <= idx));
  $("labels").querySelectorAll("button").forEach((b, i) => b.classList.toggle("sel", i === exact));
  $("speedOut").textContent = `${m}×`;
  if (document.activeElement !== custom) custom.value = m;
  if (save) saveSetting(site, "multiplier", m);
}

function setDelay(ms, save) {
  delay.value = ms;
  setFill(delay);
  $("delayOut").textContent = `${ms} ms`;
  if (save) saveSetting(site, "delay", ms);
}

async function showSite(name) {
  site = name;
  $(name).checked = true;
  const s = await loadSettings(name);
  if (site !== name) return; // switched again while loading
  setSpeed(s.multiplier, false);
  setDelay(s.delay, false);
  $("autoSkip").checked = s.autoSkip;
}

for (const r of document.querySelectorAll('[name="site"]')) r.addEventListener("change", () => showSite(r.id));

// Open on the site in the current tab (activeTab lets us read its URL).
chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) =>
  showSite(siteOf(new URL(tab?.url || "about:blank").hostname) ?? site)
);

speed.addEventListener("input", () => setSpeed(PRESETS[speed.value], true));
$("autoSkip").addEventListener("change", (e) => saveSetting(site, "autoSkip", e.target.checked));
delay.addEventListener("input", () => setDelay(+delay.value, true));
custom.addEventListener("input", () => {
  const v = Math.round(parseFloat(custom.value) * 100) / 100;
  // Chrome rejects playbackRate outside 0.0625–16.
  if (v >= 0.25 && v <= 16) setSpeed(v, true);
});
custom.addEventListener("blur", () => (custom.value = parseFloat($("speedOut").textContent)));
