// Run: node settings.test.js
const assert = require("node:assert");
const store = { multiplier: 3 }; // saved by a version without per-site settings
globalThis.chrome = {
  storage: { sync: { get: async () => ({ ...store }), set: async (o) => void Object.assign(store, o) } },
};
const src = require("node:fs").readFileSync(`${__dirname}/settings.js`, "utf8");
const { siteOf, loadSettings, saveSetting } = new Function(`${src}; return { siteOf, loadSettings, saveSetting }`)();

(async () => {
  assert.equal(siteOf("www.netflix.com"), "netflix");
  assert.equal(siteOf("www.disneyplus.com"), "disney");
  assert.equal(siteOf("notnetflix.com"), null);

  await saveSetting("disney", "multiplier", 1.5);
  await saveSetting("disney", "autoSkip", false);
  assert.deepEqual(await loadSettings("disney"), { multiplier: 1.5, delay: 200, autoSkip: false });
  assert.deepEqual(await loadSettings("netflix"), { multiplier: 3, delay: 200, autoSkip: true });
  console.log("ok");
})();
