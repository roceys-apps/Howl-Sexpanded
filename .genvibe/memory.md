<!-- genvibe-memory covers:icOKAo2mk2F5D641 -->
## What this app is
- Intended as a Windows- and Android-buildable fork of Howl, adding three activities: “Xtoys.app scripts,” a pleasure activity, and “Heaven/Hell.” The agent reports the current project is a new Expo app, not a Howl fork; Howl was not imported. (claimed, not confirmed)

## Working (confirmed)
- TypeScript check passed: `npx tsc --noEmit` (check: `npx tsc --noEmit`)

## Claimed, not yet confirmed
- The agent says it built a new dark-plum Expo app with an Activities hub and the three activities; it has not been run on a phone.
- “XToys.app Scripts” is claimed to have Patterns, Audio, and Funscripts tabs, search, favorites, speed control (0.5×–2×), loop, live output preview, and funscript import by link.
- “Slow Burn” is claimed to run for about 7½ minutes through six phases—Awakening, Rising Tide, Tease, Rolling Deep, Crescendo, and Afterglow—with Gentle, Balanced, and Intense options.
- The agent describes Heaven/Hell as based on Slow Burn, but the implementation details are incomplete in the available summary.
- The agent says it added Android/Windows build configuration. Files changed include `app.json`, `eas.json`, and `README.md`.

## Open bugs
—

## Design
- Agent-described dark deep-plum palette with soft glowing accents; Manrope font package was added (`@expo-google-fonts/manrope`).

## Structure
- `app/`: `_layout.tsx`, `index.tsx`, `activity/pleasure.tsx`, `activity/heaven-hell.tsx`, `activity/xtoys.tsx`, `settings.tsx`
- `lib/`: `theme.ts`, `funscript.ts`, `store.tsx`, `engine.ts`, `pleasure.ts`, `heavenHell.ts`, `catalog.ts`
- `components/`: `ui.tsx`, `Visualizer.tsx`, `PhaseTimeline.tsx`

## User preferences & rules
- Wants a fork of `https://github.com/Amethyst-Sysadmin/Howl`, compiled for Windows and Android.
- Wants the original Howl interface and setup retained, with added features under the Activities tab.
- Wants three activities in the Activities section: “Xtoys.app scripts” for selecting patterns, audio, and funscripts from the XToys repository; two activities inspired by XToys.app user ratings; the final activity should be called “heaven/hell” and include random 1–5 second blank sections.
