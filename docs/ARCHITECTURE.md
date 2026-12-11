# Architecture

GHOST-OS is a static site with three source files and no build step.

| File | Role |
|---|---|
| `index.html` | Markup, SEO metadata, structured data |
| `css/style.css` | Theme (CSS variable `--c`), layout, overlays, animations |
| `js/app.js` | All behaviour |

## js/app.js sections

1. **Sound**: Web Audio oscillator beeps and alarm
2. **Voice**: `speechSynthesis` with a low-pitch English voice
3. **Matrix rain**: canvas animation (50 ms tick)
4. **Radar**: canvas with sweep line and random blips
5. **Panels**: meters, clock, mission timer, memory dump
6. **Helpers**: `print`, `type`, `bar`, `overlay`
7. **Sequences**: `hack()` and `execute()`
8. **Commands**: object `C` maps names to handlers
9. **Events and boot**

## Adding a command

```js
C.ping = async () => {
  if (busy) return;
  busy = true;
  await bar("Pinging host");
  print("reply from 10.0.0.1  time=12ms");
  busy = false;
};
```

Anything not found in `C` falls through to `execute()`, so no error is ever shown.

## Design rules

- No network requests of any kind
- No external dependencies
- Colours come from `--c` so themes switch instantly