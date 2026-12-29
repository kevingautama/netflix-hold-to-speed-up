// Run: node content.test.js
const assert = require("node:assert");
const fs = require("node:fs");
const { setTimeout: sleep } = require("node:timers/promises");

const handlers = {};
class Element {
  closest = () => null;
  remove() {}
  append() {}
  animate = () => ({ cancel() {} });
  style = {};
}
class HTMLElement extends Element {}
const videos = [];
let skipButton = null;
let domChanged, urlChanged;
const video = { playbackRate: 1, paused: false, currentTime: 60, duration: 600, play() { this.paused = false; }, pause() { this.paused = true; } };
videos.push(video);
Object.assign(globalThis, {
  Element,
  HTMLElement,
  location: { hostname: "www.netflix.com", pathname: "/watch/1" },
  window: { addEventListener: (type, fn) => (handlers[type] ??= []).push(fn) },
  document: { querySelectorAll: () => videos, querySelector: () => skipButton, createElement: () => new Element(), body: new Element() },
  navigation: { addEventListener: (_, fn) => (urlChanged = fn) },
  MutationObserver: class { constructor(fn) { domChanged = fn; } observe() {} },
  chrome: { storage: { sync: { get: async () => ({ delay: 10 }), set: async () => {}, onChanged: { addListener() {} } } } },
});

const target = new Element();
// Returns whether the event was kept from the player.
function fire(type, props) {
  let blocked = false;
  const e = { target, isTrusted: true, button: 0, code: "Space", preventDefault() {}, stopImmediatePropagation: () => (blocked = true), ...props };
  e.composedPath = () => [e.target];
  for (const h of handlers[type]) h(e);
  return blocked;
}
const click = () => ["mousedown", "pointerup", "mouseup", "click"].map((t) => fire(t));
const hold = async (type) => (fire(type), await sleep(40));

new Function(fs.readFileSync(`${__dirname}/settings.js`, "utf8") + fs.readFileSync(`${__dirname}/content.js`, "utf8"))();

(async () => {
  await sleep(10); // settings load

  // Plain hold still ends on release.
  await hold("keydown");
  assert.equal(video.playbackRate, 2);
  fire("keyup");
  assert.equal(video.playbackRate, 1);

  // Hold Space + click locks, and the player never sees the click.
  await hold("keydown");
  assert.deepEqual(click(), [true, true, true, true]);
  fire("keyup");
  assert.equal(video.playbackRate, 2);

  // The lock survives losing focus, a play/pause tap, a normal click and the next episode.
  fire("blur");
  fire("keydown"), fire("keyup");
  assert.equal(video.paused, true);
  video.paused = false;
  assert.deepEqual(click(), [false, false, false, false]);
  assert.equal(video.playbackRate, 2);
  video.playbackRate = 1;
  fire("loadeddata", { target: video });
  assert.equal(video.playbackRate, 2);

  // Holding again unlocks on release.
  await hold("mousedown");
  fire("mouseup"), fire("click");
  assert.equal(video.playbackRate, 1);

  // Hold click + Space locks without pausing; blur mid-hold keeps the lock.
  await hold("mousedown");
  fire("keydown"), fire("keyup");
  fire("blur");
  assert.equal(video.paused, false);
  assert.equal(video.playbackRate, 2);

  // Unlocked holds still end on blur, back at the original speed.
  await hold("keydown");
  fire("blur");
  assert.equal(video.playbackRate, 1);

  // Unlocking also resets an episode that preloaded in a second <video> while locked.
  const next = { ...video, paused: true, currentTime: 0 };
  await hold("keydown");
  click(), fire("keyup");
  videos.push(next);
  fire("loadeddata", { target: next });
  assert.equal(next.playbackRate, 2);
  await hold("keydown");
  fire("keyup");
  assert.deepEqual(videos.map((v) => v.playbackRate), [1, 1]);
  videos.pop();

  // Auto-skip mid-hold: our own click gets through, the release click still doesn't.
  await hold("mousedown");
  let skipBlocked;
  skipButton = { click: () => (skipBlocked = fire("click", { isTrusted: false })) };
  domChanged();
  skipButton = null;
  assert.equal(skipBlocked, false);
  assert.deepEqual(["pointerup", "mouseup", "click"].map((t) => fire(t)), [true, true, true]);

  // The lock carries over between episodes but ends on leaving the player.
  await hold("keydown");
  click(), fire("keyup");
  location.pathname = "/watch/2";
  urlChanged();
  assert.equal(video.playbackRate, 2);
  location.pathname = "/browse";
  urlChanged();
  assert.equal(video.playbackRate, 1);
  location.pathname = "/watch/3";
  fire("loadeddata", { target: video });
  assert.equal(video.playbackRate, 1);

  // Space presses a button reached with Tab, but still holds to speed on one that was clicked with the mouse.
  const button = new Element();
  button.closest = () => button;
  fire("keydown", { code: "Tab" });
  assert.deepEqual(["keydown", "keyup"].map((t) => fire(t, { target: button })), [false, false]);
  assert.equal(video.paused, false);
  fire("pointerdown", { target: button });
  assert.equal(fire("keydown", { target: button }), true);
  await sleep(40);
  assert.equal(video.playbackRate, 2);
  fire("keyup", { target: button });
  assert.equal(video.playbackRate, 1);
  console.log("ok");
})();
