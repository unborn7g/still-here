# Still Here

A call that shows you're there when the network can't carry video.

You call from a laptop. The other person opens a link on their phone. No picture is sent, only what the camera reads from you, and they see you as one living line drawing.

| Their network | What reaches them |
|---|---|
| Weak | A drawing that talks, smiles, nods and blinks |
| Weaker | Your breathing |
| Almost nothing | Your heartbeat, and the words "still here" |
| Nothing, or you left the camera | The drawing stops, and the phone says how long ago it last heard from you |

It never fakes you. Every movement in the drawing is a reading that arrived. When readings stop, the drawing stops.

## Where this is up to

**Everything you can see so far uses made-up movement.** Nobody was filmed or measured, and the page says so. The camera, the voice and the live call are not connected yet.

## Try it

You need Node.js 22.12 or newer.

```
npm install
npm start
```

Open the address it prints. Add `#call` to the end for a practice call. Run the checks with `npm test`.

## What's where

| Folder | What it does |
|---|---|
| `src/` | The drawing, the small packets, and the rules for what gets sent and shown |
| `phone/` | The page the other person opens |
| `madeup/` | The made-up movement used while building |
| `test/` | Checks, including that nothing moves once readings stop |

Credits for other people's work are in [NOTICES.md](NOTICES.md).
