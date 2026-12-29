// Shared by content.js and popup.js.
const PRESETS = [1.25, 1.5, 1.75, 2, 2.5, 3, 4];
const DEFAULTS = { multiplier: 2, delay: 200, autoSkip: true };

const siteOf = (host) =>
  /(^|\.)netflix\.com$/.test(host) ? "netflix" : /(^|\.)disneyplus\.com$/.test(host) ? "disney" : null;

// One storage key per site + setting ("disney.delay"), so writes never clobber each other.
async function loadSettings(site) {
  const s = await chrome.storage.sync.get(null);
  // Un-prefixed keys are from before settings were per site; they act as the starting value for both.
  return Object.fromEntries(Object.entries(DEFAULTS).map(([k, d]) => [k, s[`${site}.${k}`] ?? s[k] ?? d]));
}

const saveSetting = (site, name, value) => chrome.storage.sync.set({ [`${site}.${name}`]: value });
