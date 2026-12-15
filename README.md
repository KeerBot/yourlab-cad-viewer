# YourLab CAD Viewer for Claude

By [YourLab Robotics](https://www.yourlab-robotics.com) — lab automation, retrofitted.

A Claude Code plugin that shows 3D CAD files in an interactive viewer right beside the chat. When Claude reads, writes or sends you a CAD file, it opens on its own in the side Browser pane of the Claude desktop app. Everything runs on your own computer: files are never uploaded.

Using the ChatGPT desktop app instead? The ChatGPT version is at [KeerBot/yourlab-cad-viewer-chatgpt](https://github.com/KeerBot/yourlab-cad-viewer-chatgpt).

**Formats:** STEP (.step, .stp), IGES (.iges, .igs), BREP, STL, OBJ, glTF/GLB, PLY, 3MF.
Native SolidWorks, Inventor, Fusion, Creo and CATIA files are not supported: export them to STEP first.

**In the viewer:** rotate, pan and zoom; iso, front, top and right views; wireframe and edge lines; a section cut along X, Y or Z; the bounding-box size in millimetres; a parts list to hide or show each part; drag and drop another file onto it.

## What you need

- Claude Code: the Claude desktop app (Code tab), or Claude Code in a terminal.
- **Node.js** 18 or later, from <https://nodejs.org>. The plugin uses it to run a small local web server for the viewer.

## Install

**In a terminal Claude Code session**, type at the prompt:

```
/plugin install yourlab-cad-viewer --marketplace KeerBot/yourlab-cad-viewer
```

Answer `y` to add the marketplace, then pick the user scope (press Enter). The viewer is active right away, and in every project after that.

**From a shell** (PowerShell, Terminal):

```
claude plugin install yourlab-cad-viewer --marketplace KeerBot/yourlab-cad-viewer
```

**In the Claude desktop app** (Code tab): click **+** next to the prompt box, then **Plugins**, **Add marketplace**, enter `KeerBot/yourlab-cad-viewer`, then add **yourlab-cad-viewer**.

**Without GitHub access:** download `yourlab-cad-viewer-<version>.zip` from the [Releases page](https://github.com/KeerBot/yourlab-cad-viewer/releases), unzip it to a folder you will keep, then run:

```
claude plugin marketplace add "C:\path\to\yourlab-cad-viewer"
claude plugin install yourlab-cad-viewer@yourlab-robotics --scope user
```

## Use

- **Automatic:** ask Claude to open, read or create a CAD file, or to send you one; the viewer opens beside the chat.
- **`/cad <path>`** opens a file, for example `/cad C:\Parts\gripper.step`. `/cad` alone opens an empty viewer to drop a file on.
- **Right-click** a CAD file link, path or selected path text in the chat, then choose **Open in 3D viewer**.

Outside the desktop app (terminal or VS Code) the viewer opens in your default web browser instead.

## Update or remove

```
claude plugin update yourlab-cad-viewer@yourlab-robotics
claude plugin uninstall yourlab-cad-viewer@yourlab-robotics
```

## How it works and privacy

The plugin starts a small web server with Node.js on first use. It listens only on your own computer (127.0.0.1), every address needs a random key made for that session, and it serves only files with a CAD extension. It stops when the Claude session ends. The 3D libraries are included, so the viewer works offline; only the font loads from Google Fonts when online.

## Licence

MIT, copyright © 2026 YourLab Robotics. See `LICENSE`. Third-party components and their licences are listed in `THIRD_PARTY_NOTICES.md`.

Questions or ideas: [yourlab-robotics.com](https://www.yourlab-robotics.com).
