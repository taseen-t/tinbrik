# Work-card recordings (portfolio/projects/<slug>.mp4)

Smooth 60 fps clips of a live site with its animations playing. Used for the Selected work cards.

1. Start Chrome (a visible window, not headless; these flags stop macOS throttling it when it's behind other windows):
   `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9333 --user-data-dir=/tmp/rec-chrome --window-size=1440,960 --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows`
2. `node tools/rec/rec.mjs /tmp/rec segwise=https://example.com` — scrolls in steps, waits at each stop until nothing on screen has changed for 450 ms (screencast at 1440 px, JPEG q72; higher settings drop frames).
3. `python3 tools/rec/enc.py /tmp/rec/segwise portfolio/projects/segwise.mp4` — holds each frame for its real time, then resamples to a constant 60 fps (H.264, crf 23, faststart).
