# Catppuccin Companion

A small pixel cat for LastWave Desktop. Built to match Catppuccin TUI · Mocha, and usable with any theme.

![Playing, paused, and idle component previews](previews/companion.png)

Version **0.1.0** · plugin API **1** · LastWave Desktop **2.6.0+**.

- Playing: the cat dances beside the current track and an ASCII progress bar.
- Paused: the cat closes its eyes and rests.
- Empty queue: a sleeping cat waits for music.
- Track changes, pause, and resume update a short terminal message.
- Mocha colors, square corners, local monospace fonts, and reduced-motion support.

## Install locally

Open LastWave's plugin Store and choose **Install Local**. Select **manifest.json and widget.js together**, then choose **Install & Activate**. If your version offers folder installation, choose this folder instead. The widget is named **Catppuccin Companion**.

The installed widget uses only these two files. It receives playback information through LastWave's read-only widget API; it makes no network requests, loads no external assets, and uses no storage. Controls shown in the preview belong to the development page, not the installed widget.

The card fits a 280×74px widget viewport and adapts to different host widths. The app controls the surrounding widget frame and placement. Long titles truncate visually; the full title is available on hover.

## Development

Requires Node.js 22+ and Chromium for browser checks. No npm dependencies are needed.

```sh
npm run preview
# Open http://127.0.0.1:5193; Ctrl+C stops the server.

npm run check
npm run check -- --capture
```

Set `CHROMIUM_BIN` if Chromium is not available as `chromium`; set `PORT` to change the preview port. Browser checks use temporary profiles under `/tmp/opencode` (create that directory if it does not exist).

The preview uses sandboxed `allow-scripts` iframes and a development reproduction of LastWave's playback bridge. Its fictional tracks exercise the display without playing audio.

Validation: all 14 sandbox scenarios passed with normal motion and again with reduced motion. Checks cover initial idle, playing, pause/resume, seeking, position clamping, duration fallback, unknown duration, literal metadata, metadata updates, long text, and 200/280/420px widths. The 1280×800 preview was visually inspected. Test servers and browsers shut down after checks.

The maintainer reported a successful local app test before marketplace submission. Automated checks use the sandbox preview; they do not independently verify packaged-app playback or disable/re-enable behavior.

## Marketplace updates

The community registry entry points to this repository at an exact 40-character commit SHA. Future updates require a new version and update date in the manifest, a public commit, and a registry pull request updating the pinned SHA and matching metadata.

## Credits

Original pixel cat and widget implementation by **NONDEADER**. Uses the [Catppuccin Mocha palette](https://github.com/catppuccin/catppuccin). Independent community project; not an official Catppuccin port. MIT licensed; see [LICENSE](LICENSE).
