# Still Here

A call that shows you're there when the network can't carry video.

You call from a laptop. The other person taps a link on their phone and you see each other on video. When the network gets too weak for video, the call doesn't freeze or drop. Each of you turns into a picture made of dots that moves as you do, and when the network recovers, the video comes back.

| Their network | What reaches them |
|---|---|
| Good | You, on video |
| Weak | Your voice, and thousands of dots that talk, smile, nod and blink |
| Weaker | Your breathing, in a few hundred bigger dots |
| Almost nothing | One dot, your heartbeat, between the words "Still" and "Here" |
| Nothing, or you left the camera | The dots stop and lose their colour, and the phone says how long ago it last heard from you |

It works the other way too. When their network is weak, you get their voice and a drawing that moves with their face, then a pale dot and the words "Still Here", then how long ago you last heard from them. Their phone finds the face points itself. You don't get their breathing or heartbeat, because those need Presage, which runs on the laptop.

The dots are laid out from the heart, like seeds in a sunflower. The weaker the network, the fewer and bigger they get, until only the one at the heart is left. That dot is orange, and orange means one thing on every screen: a heartbeat that's being read. The light follows the network too, from bright blue down to night.

The dots look like you because one small picture (at most 15 KB) is taken at the start of the call, cut out of its background on your own device, and sent once. After that, only numbers travel. You can turn the picture off and choose a drawing instead. You can also turn your video off before the call and keep the picture: they only ever see your dots, and your camera is never sent or shown on either screen.

Every device gets every dot and the full glass; only a phone that's really struggling (under 15 frames a second for a few seconds) switches itself, and nobody else, to fewer dots and simpler glass.

It never fakes you. Every movement is a reading that arrived. When readings stop, the picture stops.

## For the judges

**Try it now:** https://still-here.stillherecall.workers.dev

The demo is on the front page, with no sign-up, no key and no camera. It weakens the network by itself once, then it's yours: drag the slider, or press a level. Below it, the same moment plays on four networks at once. The demo's movement is made up for now, and the page says so.

| Criterion | Where to look |
|---|---|
| Use of underlying technology | `app/presage.js` starts the SmartSpectra SDK and asks for face points, breathing and pulse. `src/readings.js` decides which readings to believe. `src/sender.js` picks what fits the network. Each signal has its own job: the face moves the drawing, breathing moves the chest, and the pulse is what's left when nothing else gets through. |
| Usability and user experience | The other person taps a link, with nothing to install. The caller always sees what is reaching them (`app/window.js`), and can hide the heartbeat, mute the voice or turn off the video. |
| Originality and creativity | The readings carry the call when the video can't. The drawing stops when the person leaves or the readings stop, and the page says how long it has been. `src/receiver.js` holds those rules, and `test/receiver.test.js` and `test/core.test.js` check them. |

**Prize categories:** Best Overall Human-Sensing App, Best Accessibility or Wellbeing Use, and Best Game or Interactive Experience.

**Accessibility or wellbeing:** it's for people whose network can't carry a video call: they can still see that someone is there, moving and breathing. It needs very little data, the other person has nothing to install, and there's a way to be seen without showing your camera. It respects a phone's "reduce motion" setting, and what's on screen is also described in words for screen readers. It makes no health claims.

**Interactive experience:** live signals decide everything on the other person's screen: what moves, what stops, and how much of you is left. On the demo page you play with the network speed yourself.

## What has been tested so far

- **Live, on a laptop webcam (24 December 2026):** with a window behind me, Presage found my face after 11 seconds, my breathing after 16 and my heartbeat after 23.
- **A first real call, the same day:** from a laptop to an Android phone on the same Wi-Fi. The drawing moved, the heartbeat showed, and the call dropped and recovered on a very weak network. The drawing leaned while I sat straight, and it didn't look like me, so that look was replaced.
- **Live, on a small, older laptop (27 December 2026):** the app read a friend through its webcam, heartbeat included. That is the live clip in the demo video. The webcam's brightness kept changing and the laptop's internet dropped several times, and both can stop Presage.
- **The main minute in the demo video** was filmed on a phone and read from the file by the same SDK: 60 seconds, 42 heartbeats.
- **The weak network:** `npm run measure` prints the results in my DEV post. It runs the call's own sender, a simulated weak network and the call's own receiver, with made-up movement.

A real call with the picture made of dots, over mobile data, hasn't been measured yet.

## Try it without a camera

You need [Node.js](https://nodejs.org). Take the newest long-term version (LTS), because older ones miss the December 2026 security fixes.

```
npm install
npm run practice
```

A window opens with a practice call. It uses made-up movement, needs no key, and both screens say so. Open the link it gives you on a phone that's on the same Wi-Fi.

## Make a real call

You need a webcam, steady internet on the laptop, and a [Presage](https://physiology.presagetech.com) key.

1. Run `npm start`.
2. Type your name, paste your key and pick your hair. The key stays on this computer, in `still-here-settings.json`, which is kept out of the repository.
3. Turn on the camera. Presage can take half a minute to start.
4. Send the link. When they answer, they fill your screen and you move to a small box in the corner. The box shows what is reaching them.

The call uses about 2 Presage credits a minute while the camera is on. It stops by itself after 10 minutes with nobody on it.

## Make the link work anywhere

Without a hosted relay, the link works only on the same Wi-Fi, and the other person can see and hear you but not talk back, because phones allow the camera and microphone only on secure pages.

`wrangler.toml` holds the setup for Cloudflare's free plan. Build with `npm run build`, deploy with `npx wrangler deploy`, and put the address you get in the app, under your name and hair. The Presage key never goes there.

## How it works

1. Presage reads the webcam on the laptop, at 640x480 and 30 frames a second. It hands this app the readings, and the picture for the video.
2. `src/readings.js` decides what to believe. A face that never moves is not a person, and a chest line is held back while you talk or shift about.
3. `src/line.js` watches how fast the phone confirms what it got, and sends only what fits.
4. The phone draws what arrived. The laptop draws the same packets, so you see what they see.
5. `src/video.js` sends real video straight between the two while it fits. If they can't connect directly, `src/film.js` sends a smaller video through the relay. Video shows only while pictures really arrive, and the drawing runs underneath the whole time, so the switch takes about a second.
6. On the phone, `src/tracker.js` finds the face points with MediaPipe. They travel back through the same steps.

The front page plays one kept minute, with a slider that weakens the network. The front page moves that slider by itself once; it only ever moves the network, never the person. It plays a made-up minute, and says so, until you give it a real one: `npm run demo -- <the kept minute's link>`, then `npm run build`. `npm run demo -- made-up` goes back.

| Folder | What it does |
|---|---|
| `app/` | The laptop side: camera, window, and a relay for the same Wi-Fi |
| `phone/` | The page the other person opens |
| `relay/` | The hosted relay |
| `src/` | The drawing, the packets, and the rules for what gets sent and shown |
| `madeup/` | The made-up movement used for practice |
| `test/` | Checks. Run them with `npm test` |

## Consent and data

- The camera and microphone turn on only when you press the button. Closing the window or ending the call turns them off.
- **What Presage gets:** its SDK reads the camera on the caller's laptop. During every session it also sends the caller's derived measurements, such as heart rate, breathing rate and heart rate variability, to Presage, with session details. Presage passes the measurements to Anthropic, an AI company, to write its automatic "Insights". Pictures, video, audio and face points aren't part of that. **Neither this app nor the caller can turn it off.** Still Here never asks for an Insight, shows one or sends any text with it, and says all this on screen before the camera starts.
- **How long Presage keeps it:** Insights for as long as the developer's Presage account is open, then up to 60 days. Usage records for up to 365 days. The SDK also signs in and counts usage. Its optional telemetry is turned off here. To see, correct or delete data, write to support@presagetech.com. The details are in [Presage's privacy policy](https://presagetech.com/legal/privacy-policy#b), as read on 25 December 2026.
- The other person's phone asks before using its camera and microphone. The call still works if they say no. Presage gets nothing about them: their face points are worked out on their own phone.
- One small picture of each of you is sent at the start of a call, with the background removed, so the dots look like the person. Both screens say so before the call, and either of you can turn it off. It goes through the relay, which doesn't store it. Neither side keeps it after the call, and the picture is never part of a kept minute.
- While the network can carry it, you see each other's camera picture. The video goes straight between the two devices, encrypted. If they can't connect directly, it goes through the relay instead, encrypted on the way there and back but readable by the relay. Nothing stores it. Either of you can turn it off, before the call or during it. With it off, no video is sent, your own screen shows only your dots, and turning it on in a call takes two presses.
- To find each other, both devices ask Cloudflare's STUN server for their internet address, and each learns the other's.
- The other person also gets face points, breathing, heartbeat times and your voice. The laptop shows which of these are being sent. You can hide the heartbeat and mute the voice.
- The relay passes a call along and doesn't store it.
- **Where a kept minute is stored:** on the hosted relay if you filled in a web address, and only on your laptop, in the `minutes` folder, if you didn't.
- The laptop holds the last minute in memory. The last minute is your voice and readings, never video, and never anything of the other person's. It's saved only if you press **Keep the last minute**, and you choose what it holds. Then anyone with the link can play it, and save it as a video on their own device, until you press **Delete**. A video someone has already saved can't be deleted from here.
- **Without your voice:** every reading in the file is the same, byte for byte.
- **With your dots:** this is off unless you tick it. The file then holds the colour of about 44 dots across your face, and nothing in between: the picture's own pixels aren't in it, and only a rough copy could be made from the dots. They still look like you, so people who know you may recognise you.

This is not a medical device. Don't use it to judge anyone's health.

Credits for other people's work are in [NOTICES.md](NOTICES.md).
