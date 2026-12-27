# Practice Any Encounter GUI

A web interface for selecting encounters in the [Practice Any Encounter](https://steamcommunity.com/sharedfiles/filedetails/?id=3433886304) mod for Rabbit & Steel.

## Usage

1. Click **Select SheetList.csv** and select `SheetList.csv` in the mod folder.
2. Grant read/write permission and choose an encounter, or click **Random**.

The app overwrites `SheetList.csv`; back it up first if needed. The default Windows mod folder is `C:\Program Files (x86)\Steam\steamapps\workshop\content\2132850\3433886304`.

**Repeat random** selects a different encounter every 10 seconds for up to 24 hours. Previously selected encounters appear in the history.

## Development

```sh
npm install
npm run dev
```

```sh
npm run build
npm run test:unit
npm run lint # Automatically fixes lint issues
```
