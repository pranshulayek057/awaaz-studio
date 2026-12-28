# Awaaz Studio v1.1.2

Paste a script and get a voice track with original music and sound effects. It runs in the browser on PC and phone. There are no charges, accounts or limits.

**Open the app:** https://pranshulayek057.github.io/awaaz-studio/

The first audio downloads the voice engine and model once (about 105 MB). After that the app also works offline. Updates install by themselves.

## New in v1.1.2
- **A drawn, moving scene for every theme:** forest, moonlit village, neon city, candy land and desert sunrise. The scene reacts to the audio.
- **New player:** drag on the timeline to move through the audio. The voices talk while they speak.
- **History** shows the shape of every audio.

## New in v1.1.1
- **Bold Dark theme:** black with bright colours.
- **Theme button** with a preview of all five themes: Forest, Midnight, Dark, Candy and Sunrise.

## New in v1.1.0
- **Automatic mode:** the app reads the script and chooses voices, moods and music. Manual choices always win.
- **Hinglish:** Hindi in English letters is converted to Devanagari and spoken as Hindi.
- **History:** every audio and script is saved on the page.
- **Sync:** sign in with the same Google account on the phone and PC. Data is kept in a private Firebase space (free plan, Mumbai).
- **PIN lock**, **forced updates** with a message shown once for each version, a moving background, MP3 and WAV downloads.

The PIN keeps other people who use the device out of the page. It does not encrypt the data.

## Release a new version
Change the version in `version.json`, in `VERSION` and `NEWS` (`app.js`), in `V` (`sw.js`) and in this title. Every open copy then updates by itself.

## Script format
```
title: file-name
music: funny
0-5 | female, happy | Words to speak
5-7 | "Nobody can see me!" whispered the elephant.
7 | sfx | sneeze
```
- **Voices:** female, female 2, british lady, male, young man, kid, kid boy, grandpa, giant, tiny, whisper, robot
- **Moods:** happy, excited, sad, scared, angry, slow, fast, loud, soft, bold, calm
- **Music:** auto, funny, happy, calm, tech, lullaby, suspense, adventure, epic, sad, none
- **Effects:** pop, boing, whoosh, sneeze, ding, sparkle, click, thud, drum, slide up, slide down, wrong
- Leave out the voice to let the app choose it.

## Copyright
© Pranshu Layek. All rights reserved. This covers the app's own files: `index.html`, `app.js`, `app.css`, `auto.js`, `scene.js`, `engine.js`, `signin.html`, `sw.js`, `manifest.json` and the icons.

Other parts keep their own licences:
- Kokoro-82M voice model and voice files: Apache 2.0
- ONNX Runtime Web: MIT
- Firebase SDK (`cloud.js`): Apache 2.0
- lamejs MP3 encoder (`lamejs.js`): LGPL 3.0, source at https://github.com/zhuker/lamejs
- eSpeak NG (`espeak-ng.js` and its engine file), used for pronunciation: GPL 3.0 or later, source at https://github.com/espeak-ng/espeak-ng
- Baloo 2 font: SIL Open Font License 1.1

If you give or sell this app to others, the GPL terms of eSpeak NG and the LGPL terms of lamejs apply, so check them first. Using the audio you create is not affected.
