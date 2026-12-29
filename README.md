# SceneLevel

**Hear the quiet lines. Soften sudden blasts.**

SceneLevel balances movie audio as it plays in your browser. Start with **Balanced** for everyday viewing or **Night** for the smallest volume swings.

[Try the 11-second demo](https://scenelevel.github.io/) · [Run locally](#run-locally) · [Reproduce the results](#reproduce-the-results) · [Report a problem](https://github.com/scenelevel/scenelevel.github.io/issues/new/choose)

## Hear the difference

[Listen to Original followed by Night](demo/comparison.mp3) · 23 seconds, with a one-second pause between versions. Both play at the same output trim.

Start at a low speaker volume. Play the demo in Original, then replay it in Night without changing the speaker setting. Listen for the quiet line at the start, the impact at four seconds and the voice returning at seven seconds.

| Listening mode | Speech to impact jump | Best for |
| --- | ---: | --- |
| Original | 24.85 dB | Reference playback |
| Cinema | 17.05 dB | Preserving more dramatic contrast |
| Balanced | 10.36 dB | Everyday viewing |
| Night | 5.32 dB | A quieter room |

These measurements apply to the included synthetic scene. They describe digital audio levels. Your speakers, room and movie mix affect what you hear.

## Watch a movie

1. Open a movie in another desktop Chrome tab. In SceneLevel, choose **Connect movie tab**.
2. Select that tab and enable **Share tab audio**. Keep SceneLevel open during playback.
3. To use a compatible TV, mirror the laptop desktop and select the TV as the sound output. Direct casting can bypass processing.
4. Pause the movie before disconnecting. Original volume can return immediately.

For a file on your device, choose **Open a local file**. Playback depends on browser codec support. Some services block capture or mirroring. If you hear an echo, disconnect.

## How it works

A Web Audio worklet measures the combined stereo signal, adjusts gain gradually and buffers about 25 ms to anticipate peaks. Both channels get the same gain. Total latency also depends on your browser and audio output. The processor adjusts the entire mix, so soft background sounds can rise along with voices.

The app does not upload audio, access the microphone or run analytics. Tab sharing requests a picture track, which the app disables. Listening preferences stay in browser storage. The host receives ordinary page requests.

## Run locally

From the repository root, run `python -m http.server 8080 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8080/). Use HTTPS for remote hosting. Keep `index.html` and `level.js` together.

## Reproduce the results

Install Node.js and FFmpeg, then run `node tests/check.cjs`. The test decodes the embedded clip at 48 kHz, compensates for lookahead and subtracts the speech RMS level (0.25–3.75 seconds) from the impact RMS level (4–4.5 seconds). It also checks bypass, peak ceilings, stereo balance and silence at common sample rates.

## Feedback

The most useful beta test is a real viewing session. Compare how often you reach for the volume control with Original and Balanced. Include any distortion, missed words or lip sync issues in your report. Keep personal details and copyrighted media out of public issues.
