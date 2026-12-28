# Awaaz Studio v1.0.0

Paste a script and get a voice track with original music and sound effects. It runs in the browser on PC and phone. There are no charges, accounts or limits.

**Open the app:** https://pranshulayek057.github.io/awaaz-studio/

The first audio downloads the voice engine and model once (about 105 MB). After that the app also works offline. Updates install by themselves.

## Script format
```
title: file-name
music: funny
0-5 | female, happy | Words to speak
5-7 | kid | Words to speak
7 | sfx | sneeze
```
- **Voices:** female, female 2, british lady, male, young man, kid, kid boy, grandpa, giant, tiny, whisper, robot
- **Moods:** happy, excited, sad, scared, angry, slow, fast, loud, soft
- **Music:** funny, happy, calm, tech, lullaby, suspense, adventure, none
- **Effects:** pop, boing, whoosh, sneeze, ding, sparkle, click, thud, drum, slide up, slide down, wrong
- Write Hindi in Devanagari.

## Copyright
© Pranshu Layek. All rights reserved. This covers the app's own files: `index.html`, `engine.js`, `sw.js`, `manifest.json` and the icons.

Other parts keep their own licences:
- Kokoro-82M voice model and voice files: Apache 2.0
- ONNX Runtime Web: MIT
- eSpeak NG (`espeak-ng.js` and its engine file), used for pronunciation: GPL 3.0 or later, source at https://github.com/espeak-ng/espeak-ng
- Baloo 2 font: SIL Open Font License 1.1

If you give or sell this app to others, the GPL terms of eSpeak NG apply, so check them first. Using the audio you create is not affected.
