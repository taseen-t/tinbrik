"""python3 enc.py <framesdir> <out.mp4>
Screencast frames arrive only when the screen changes, so each frame is held for its real duration
(from times.json), then the clip is resampled to a constant 60 fps."""
import json, pathlib, subprocess, sys
d, out = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2]
t = json.loads((d / 'times.json').read_text())
files = sorted(d.glob('*.jpg'))
lines = []
for i, f in enumerate(files):
    dur = (t[i + 1] - t[i]) if i + 1 < len(t) else 0.5
    lines += [f"file '{f.resolve()}'", f'duration {max(dur, 0.001):.4f}']
lines.append(f"file '{files[-1].resolve()}'")
(d / 'list.txt').write_text('\n'.join(lines) + '\n')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(d / 'list.txt'),
                '-vf', 'fps=60,scale=1440:960:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow',
                '-crf', '23', '-profile:v', 'high', '-movflags', '+faststart', '-an', out], check=True)
