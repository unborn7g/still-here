# Credits

- **Ojuju** (`phone/fonts/display.woff2`), Copyright 2024 The Ojuju Project Authors (https://github.com/jobosonchisa/ojuju), SIL Open Font License 1.1. Fixed at its heaviest weight and cut down to the letters the page needs, including those for Yoruba, Igbo and Hausa names. Licence: `phone/fonts/OJUJU-LICENSE.txt`.
- **Hanken Grotesk** (`phone/fonts/text.woff2`), Copyright 2021 The Hanken Grotesk Project Authors (https://github.com/marcologous/hanken-grotesk), SIL Open Font License 1.1. Cut down in the same way. Licence: `phone/fonts/HANKEN-LICENSE.txt`.
- **MediaPipe canonical face model** (`madeup/face-model.js`), Copyright The MediaPipe Authors, Apache License 2.0. Cut down to 76 points, with two eye centres added. Used only for the made-up movement. Licence: `madeup/MEDIAPIPE-LICENSE.txt`.
- **MediaPipe Tasks Vision** (`@mediapipe/tasks-vision`) and its **face landmarker model** (`phone/face/face.task`), Copyright The MediaPipe Authors, Apache License 2.0. Finds the face points on the phone. The model file was changed: the expression model was removed to make it smaller. Licence: `madeup/MEDIAPIPE-LICENSE.txt`.
- **SmartSpectra Node SDK** (`@smartspectra/node-sdk`), by Presage Technologies. Reads the camera. Installed from npm, not copied here.
- **ws**, Copyright (c) 2011 Einar Otto Stangvik and contributors, MIT License.
- **opus-decoder**, by Ethan Halsall, MIT License. It contains **libopus**, Copyright Xiph.Org and contributors, BSD 3-Clause License. Plays the voice on the phone.
- **libopus-wasm**, Copyright (c) 2026 openclaw, MIT License. It contains **libopus**, Copyright Xiph.Org and contributors, BSD 3-Clause License. Records the voice on phones that can't do it themselves.
- **qrcode-generator**, Copyright (c) 2009 Kazuhiko Arase, MIT License. "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.
- **MediaPipe Selfie Segmentation** (`phone/face/cutout.bin`), Copyright The MediaPipe Authors, Apache License 2.0. The model's numbers, repacked into a smaller file. `src/cutout.js` runs them. Licence: `madeup/MEDIAPIPE-LICENSE.txt`.
