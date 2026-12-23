# Still Here

A call that shows you're there when the network can't carry video.

You call from a laptop. The other person opens a link on their phone and sees you on video. When their network gets too weak for video, the call doesn't freeze or drop. You turn into a living drawing that moves as you do, and when the network recovers, the video comes back.

| Their network | What reaches them |
|---|---|
| Good | You, on video |
| Weak | Your voice, and a drawing that talks, smiles, nods and blinks |
| Weaker | Your breathing |
| Almost nothing | Your heartbeat, and the words "still here" |
| Nothing, or you left the camera | The drawing stops, and the phone says how long ago it last heard from you |

The light follows the network. It's bright day while your face gets through, sunset when only your breathing does, and night when all that's left is your heartbeat.

It never fakes you. Every movement in the drawing is a reading that arrived. When readings stop, the drawing stops. You choose the hair, skin tone, glasses and beard yourself; the camera doesn't guess them.

## Try it without a camera

You need [Node.js](https://nodejs.org) 22.12 or newer.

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
4. Send the link. When they answer, they hear you and see the drawing.

The call uses about 2 Presage credits a minute while the camera is on. It stops by itself after 10 minutes with nobody on it.

Without a hosted relay, the link works only on the same Wi-Fi, and the phone can listen but not talk back, because phones allow the microphone only on secure pages. `wrangler.toml` holds the setup for hosting the relay on Cloudflare. Put its address in `STILL_HERE_RELAY`.

## How it works

1. Presage reads the webcam on the laptop, at 640x480 and 30 frames a second. It hands this app the readings, and the picture for the video.
2. `src/readings.js` decides what to believe. A face that never moves is not a person, and a chest line is held back while you talk or shift about.
3. `src/line.js` watches how fast the phone confirms what it got, and sends only what fits.
4. The phone draws what arrived. The laptop draws the same packets, so you see what they see.
5. `src/video.js` sends real video straight to the phone while it fits. The phone shows it only while pictures really arrive, and the drawing runs underneath the whole time, so the switch takes about a second.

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
- Presage's SDK processes the camera, and contacts Presage's servers during the call. Its optional telemetry is turned off here.
- While their network can carry it, the other person sees your camera picture. The video goes straight from your laptop to their phone, encrypted, and nothing stores it. You can turn it off and send only the drawing. To find each other, both devices ask Cloudflare's STUN server for their internet address, and each learns the other's.
- The other person also gets face points, breathing, heartbeat times and your voice. The laptop shows which of these are being sent. You can hide the heartbeat and mute the voice.
- The relay passes a call along and doesn't store it.
- The laptop holds the last minute in memory. The last minute is your voice and readings, never video. It's saved only if you press **Keep the last minute**. Then anyone with the link can play it, voice included, until you press **Delete**.

This is not a medical device. Don't use it to judge anyone's health.

Credits for other people's work are in [NOTICES.md](NOTICES.md).
