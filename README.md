# Talk to TJ

**[Talk to TJ live](https://teejmcgovern.com/work/talk-to-tj#ask-anything)** · [Try the browser demo](https://thomasjmcgovern.github.io/talk-to-tj/) · [Read the story](https://teejmcgovern.com/work/talk-to-tj)

I built a portfolio you could interview. It helped me land my first AI engineering internship. On my site, type a question or choose **Start voice** to talk to the AI version of me.

[![Open the live Talk to TJ interview](https://teejmcgovern.com/studio/media/grid-talk-to-tj.webp)](https://teejmcgovern.com/work/talk-to-tj#ask-anything)

## Try interrupting a reply

The [standalone demo](https://thomasjmcgovern.github.io/talk-to-tj/) isolates one part of that experience. What happens if you ask another question while the first answer is still playing?

1. Turn on **Device voice** if your browser offers a local English voice. The voice comes from your device.
2. Ask “How did you start coding?” and pick “What was the app?” halfway through the reply.
3. Press **Stop** or Escape. The full answer stays on screen. **Replay** starts that answer over.

Typing and suggested questions work without audio. This example uses short written answers and simulated text streaming. It never asks for microphone access. Your questions stay in the tab and only the prepared answer text can reach the speech engine.

## Why the order matters

When a second question comes in, I retire the current turn **before** cancelling its speech and timers. A browser can send an error during cancellation or an end event well after the next answer starts. Each callback checks which turn it belongs to before touching the interface.

- [player.mjs](./player.mjs) handles turn ownership, speech errors and a timeout for stalled playback.
- [replies.mjs](./replies.mjs) maps a few topics to written examples.
- [ribbon.mjs](./ribbon.mjs) draws the waveform while a reply is active. It stays still for reduced motion.
- [player.test.mjs](./player.test.mjs) simulates late callbacks, interruptions and voice failures.

## Run locally

From the repository root, serve the static files with a local web server.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080/). Run the tests with Node.js 22 or newer.

```sh
node --test
```

No dependencies to install or accounts to set up.

The [Outfit typeface](./assets/outfit-OFL.txt) is included under the SIL Open Font License.
