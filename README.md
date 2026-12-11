# GHOST-OS

Hollywood-style hacker terminal simulator. Pure HTML, CSS and JavaScript. No frameworks, no build step.

> **Cinematic simulation. No real network activity.** Nothing is scanned, accessed or attacked.

[Live Demo](https://YOUR_USERNAME.github.io/ghost-os/) | [Report Bug](../../issues/new?template=bug_report.md) | [Request Feature](../../issues/new?template=feature_request.md)

![GHOST-OS screenshot](docs/screenshot.png)

## Features

- Matrix rain background and animated radar
- Boot sequence, mission timer and scrolling memory dump
- Cinematic hack sequence with trace alert and ACCESS GRANTED / DENIED screens
- Robot voice (Web Speech API) and typing / alarm sounds (Web Audio API)
- Any unknown command is "executed" with an animation, so the terminal never shows errors
- Command history (arrow up / down), fullscreen, 5 colour themes
- Fully static, works offline from a local file

## Quick start

```bash
git clone https://github.com/YOUR_USERNAME/ghost-os.git
cd ghost-os
```

Open `index.html` in your browser. Click the screen once to start (browsers need a click before playing audio).

## Commands

| Command | What it does |
|---|---|
| `hack <name>` | Full cinematic breach sequence |
| `scan` | Lists network devices |
| `crack` | Password cracking animation |
| `decrypt` | Decryption progress |
| `trace` | Route masking through world cities |
| `download` | File download bars |
| `tree` | Shows project structure |
| `color` / `sound` / `voice` / `clear` | Settings |
| anything else | Runs a generic execution animation |

## Project structure

```
ghost-os/
├── index.html
├── css/style.css
├── js/app.js
└── docs/ARCHITECTURE.md
```

## Browser support

Latest Chrome, Edge, Firefox and Safari. Voice quality is best in Chrome and Edge.

## Contributing

Pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).