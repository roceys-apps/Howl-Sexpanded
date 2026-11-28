# Howl XToys Fork

Activities: **XToys.app Scripts**, **Slow Burn**, **Heaven / Hell**.

## Android
`eas build --platform android --profile preview` (APK) or `--profile production` (AAB).

## Windows
Expo has no native Windows target. Build the web bundle and wrap it as a desktop app:

```
yarn build:web          # outputs ./dist
```
Then wrap `dist/` with Tauri (`npx tauri init`, point `frontendDist` at `../dist`, `npx tauri build`) or Electron.

## Hardware output
All activities emit 0–100 values per channel through `sendOutput` in `lib/store.tsx`. Add a Coyote Bluetooth driver there.
