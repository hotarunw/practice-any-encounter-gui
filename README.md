# Practice Any Encounter GUI

A Windows desktop app for selecting encounters in the [Practice Any Encounter](https://steamcommunity.com/sharedfiles/filedetails/?id=3433886304) mod for Rabbit & Steel.

Try the [web demo](https://hotarunw.github.io/practice-any-encounter-gui/).

## Usage

1. Click **Select SheetList.csv** and select `SheetList.csv` in the mod folder.
2. Choose an encounter, or click **Random**.
3. In the game, re-enable the mod and click **Apply**.

The app overwrites `SheetList.csv`; back it up first if needed. The default Windows mod folder is `C:\Program Files (x86)\Steam\steamapps\workshop\content\2132850\3433886304`.
The app requires Windows permission to read and write this file.
**The web demo uses the browser's File System Access API (`showOpenFilePicker()`). Browser security restrictions prevent this API from accessing protected folders such as Steam's `Program Files` Workshop folder, so the demo cannot update the mod's `SheetList.csv`. Use the Windows desktop app to change the mod.**

**Repeat random** selects a different encounter every 10 seconds for up to 24 hours. Previously selected encounters appear in the history.

## Development

```sh
npm install
npm run dev:desktop
npm run dev:web
```

```sh
npm run build:web
npm run build:desktop
npm run dist:win # Windows installer in release/
npm run test:unit
npm run lint # Automatically fixes lint issues
```

Pushing a Git tag builds the Windows installer and uploads it as a GitHub Actions artifact.
If the tag matches the `version` in `package.json` prefixed with `v` (for example, `v1.2.3`), the installer is also published in a GitHub Release. A mismatch produces a warning and skips the release.
Each push to `main` increments the patch version for the GitHub Pages build only; the change is not committed.
