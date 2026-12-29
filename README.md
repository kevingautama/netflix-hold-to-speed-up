# Netflix Hold to Speed

A Chromium extension that temporarily speeds up Netflix and Disney+ while you hold a key or the mouse button — like the hold-to-fast-forward gesture on mobile video apps.

- **Hold Space** or **hold left click** on the player to speed up; release to return to normal speed.
- While holding, **scroll up/down** to step the speed through the presets; the new speed is saved.
- **Lock the speed**: while holding Space, click the video (or while holding click, tap Space). It stays fast after you let go, including into the next episode. Hold and release again to unlock; leaving the player unlocks too.
- A quick tap / click still plays and pauses as usual.
- Pick the speed from presets (1.25×–4×) or enter a custom value (0.25×–16×).
- While speeding up, the badge shows when the episode will end at that speed.
- Auto-skip intro, recap and credits (jumps to the next episode); toggle it in the popup.
- Netflix and Disney+ each keep their own settings; switch between them at the top of the popup.
- Advanced: adjust the hold delay (how long to hold before the speed-up starts).

## Install (Chrome, Edge, Brave, Opera, other Chromium browsers)

1. Download this repo: **Code → Download ZIP**, then extract it (or `git clone` it).
2. Open the extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted folder (the one containing `manifest.json`).
5. Open Netflix or Disney+, start a video, and hold Space or left click.

Click the extension icon in the toolbar to change the speed and hold delay.

To update, replace the folder contents with the new version and click the reload icon on the extension card.
