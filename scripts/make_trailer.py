#!/usr/bin/env python3
"""Build the Plasma Launcher short trailer (MP4 + GIF + poster) from real app screenshots.

Run from the site project root:  python scripts/make_trailer.py
Outputs: public/media/trailer.mp4, docs/media/trailer.mp4, docs/media/trailer.gif, docs/media/poster.jpg
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = Path(r"C:\AI-WORKSPACE\Tools\ffmpeg\ffmpeg-9.1-essentials_build\bin\ffmpeg.exe")
BUILD = ROOT / "design" / "trailer-build"
FONTS = Path(r"C:\Windows\Fonts")
TRAILER_AUDIO = Path(r"C:\AI-WORKSPACE\Plasma-Launcher-Sounds\trailer")
SOURCED_AUDIO = Path(r"C:\AI-WORKSPACE\Plasma-Launcher-Sounds\sourced")

SCENES = [
    dict(kind="title", image="public/brand/hero-fallout.jpg"),
    dict(image="public/media/app/room.png", kicker="WALK THE ROOM", title="Every station is the interface."),
    dict(image="public/media/app/store.png", kicker="SEARCH STEAM", title="Browse the catalog. Check FPS on your PC."),
    dict(image="public/media/app/game.png", kicker="FPS FORECAST", title="See how your PC would run it."),
    dict(image="public/media/app/pipboy.png", kicker="PIP-BOY 3000", title="Tab opens everything, anywhere."),
    dict(image="public/media/app/radio.png", kicker="RADIO", title="46 tracks on New Vegas Radio. Or bring your own."),
    dict(image="public/media/app/lightbox.png", kicker="TRAILERS & SCREENS", title="Clean art, full screen, sound that ducks itself."),
    dict(kind="outro", image="public/media/app/room.png"),
]
D = 3.2  # seconds per scene
XF = 0.5
FPS = 30


def run(args: list[str], cwd: Path = BUILD) -> None:
    p = subprocess.run(args, cwd=str(cwd), capture_output=True, text=True)
    if p.returncode != 0:
        print("CMD FAILED:", " ".join(args), file=sys.stderr)
        print(p.stderr[-2500:], file=sys.stderr)
        sys.exit(1)


def main() -> int:
    if not FFMPEG.exists():
        print("ffmpeg missing:", FFMPEG)
        return 1
    if BUILD.exists():
        shutil.rmtree(BUILD)
    (BUILD / "fonts").mkdir(parents=True)
    (BUILD / "captions").mkdir()
    (BUILD / "scenes").mkdir()
    for f in ("bahnschrift.ttf", "consola.ttf", "consolab.ttf"):
        shutil.copyfile(FONTS / f, BUILD / "fonts" / f)

    # copy images into build to use simple relative paths
    for i, sc in enumerate(SCENES):
        src = ROOT / sc["image"]
        ext = src.suffix.lower()
        shutil.copyfile(src, BUILD / f"scenes/img{i}{ext}")
        sc["src"] = f"scenes/img{i}{ext}"

    cap = {
        "title": ("PLASMA LAUNCHER", "A Steam catalog launcher set in a Fallout environment."),
        "outro": ("PLASMA LAUNCHER", "Free  ·  Windows 10 / 11  ·  updates from inside the app"),
        "footer": "github.com/XOJCODE/plasma-launcher",
    }
    for key, vals in cap.items():
        for j, text in enumerate(vals):
            (BUILD / "captions" / f"{key}{j}.txt").write_text(text, encoding="utf-8")
    (BUILD / "captions" / "footer.txt").write_text(cap["footer"], encoding="utf-8")
    (BUILD / "captions" / "brand.txt").write_text("PLASMA LAUNCHER", encoding="utf-8")
    (BUILD / "captions" / "outro1.txt").write_text("Free  ·  Windows 10 / 11  ·  updates from inside the app", encoding="utf-8")

    # ---- per scene clips ----
    for i, sc in enumerate(SCENES):
        vf = (
            "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,"
            "zoompan=z='min(zoom+0.00045,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=96:s=1280x720:fps=30"
        )
        if sc.get("kind") == "title":
            (BUILD / "captions" / "title0.txt").write_text("PLASMA LAUNCHER", encoding="utf-8")
            (BUILD / "captions" / "title1.txt").write_text("A Steam catalog launcher set in a Fallout environment.", encoding="utf-8")
            vf += (
                ",drawbox=x=0:y=0:w=iw:h=ih:color=black@0.58:t=fill"
                ",drawtext=fontfile=fonts/bahnschrift.ttf:textfile=captions/title0.txt:fontsize=104:fontcolor=0xF3E6C8:x=(w-text_w)/2:y=(h-text_h)/2-50:shadowcolor=black@0.9:shadowx=3:shadowy=3"
                ",drawtext=fontfile=fonts/consola.ttf:textfile=captions/title1.txt:fontsize=26:fontcolor=0xD8C9A8:x=(w-text_w)/2:y=(h-text_h)/2+70:shadowcolor=black@0.9:shadowx=2:shadowy=2"
            )
        elif sc.get("kind") == "outro":
            vf += (
                ",drawbox=x=0:y=0:w=iw:h=ih:color=black@0.66:t=fill"
                ",drawtext=fontfile=fonts/bahnschrift.ttf:textfile=captions/title0.txt:fontsize=92:fontcolor=0xF3E6C8:x=(w-text_w)/2:y=(h-text_h)/2-60:shadowcolor=black@0.9:shadowx=3:shadowy=3"
                ",drawtext=fontfile=fonts/consola.ttf:textfile=captions/outro1.txt:fontsize=25:fontcolor=0xD8C9A8:x=(w-text_w)/2:y=(h-text_h)/2+58:shadowcolor=black@0.9:shadowx=2:shadowy=2"
                ",drawtext=fontfile=fonts/consolab.ttf:textfile=captions/footer.txt:fontsize=24:fontcolor=0xFFB347:x=(w-text_w)/2:y=(h-text_h)/2+118:shadowcolor=black@0.9:shadowx=2:shadowy=2"
            )
        else:
            (BUILD / "captions" / f"k{i}.txt").write_text(sc["kicker"], encoding="utf-8")
            (BUILD / "captions" / f"t{i}.txt").write_text(sc["title"], encoding="utf-8")
            vf += (
                ",drawbox=x=0:y=h-176:w=iw:h=176:color=black@0.55:t=fill"
                ",drawtext=fontfile=fonts/consolab.ttf:textfile=captions/brand.txt:fontsize=15:fontcolor=0xFFB347@0.9:x=64:y=42:shadowcolor=black@0.8:shadowx=2:shadowy=2"
                f",drawtext=fontfile=fonts/consola.ttf:textfile=captions/k{i}.txt:fontsize=22:fontcolor=0xFFB347:x=64:y=h-134:shadowcolor=black@0.9:shadowx=2:shadowy=2"
                f",drawtext=fontfile=fonts/bahnschrift.ttf:textfile=captions/t{i}.txt:fontsize=40:fontcolor=0xF7F1E3:x=64:y=h-98:shadowcolor=black@0.9:shadowx=2:shadowy=2"
            )
        vf += ",format=yuv420p"
        out = BUILD / "scenes" / f"clip{i}.mp4"
        run([
            str(FFMPEG), "-y", "-hide_banner", "-loglevel", "error",
            "-i", sc["src"], "-vf", vf, "-frames:v", "96", "-r", str(FPS),
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", str(out),
        ])

    # ---- xfade chain ----
    inputs: list[str] = []
    for i in range(len(SCENES)):
        inputs += ["-i", f"scenes/clip{i}.mp4"]
    parts = []
    prev = "[0:v]"
    for i in range(1, len(SCENES)):
        off = round(i * (D - XF), 2)
        outl = f"[x{i}]"
        parts.append(f"{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={off}{outl}")
        prev = outl
    total = round(len(SCENES) * D - (len(SCENES) - 1) * XF, 2)
    parts.append(f"{prev}fade=t=in:st=0:d=0.4,fade=t=out:st={total-0.8:.2f}:d=0.8,format=yuv420p[v]")
    fg = BUILD / "xfade.txt"
    fg.write_text(";\n".join(parts), encoding="utf-8")
    silent = BUILD / "trailer_silent.mp4"
    run([
        str(FFMPEG), "-y", "-hide_banner", "-loglevel", "error", *inputs,
        "-/filter_complex", "xfade.txt", "-map", "[v]",
        "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", "-r", str(FPS), str(silent),
    ])

    # ---- layered trailer score + Fallout-style SFX ----
    final = BUILD / "trailer.mp4"
    layers: list[dict] = []

    def add_layer(path: Path, start: float = 0.0, gain: float = 1.0, trim_start: float = 0.0,
                  dur: float | None = None, fade_in: float = 0.0, fade_out: float = 0.0,
                  fade_out_start: float | None = None) -> None:
        if path.exists():
            layers.append(dict(path=path, start=start, gain=gain, trim_start=trim_start, dur=dur,
                               fade_in=fade_in, fade_out=fade_out, fade_out_start=fade_out_start))

    # Lyria score (generated via Soundza): 44-66.1 s has a quiet intro then a driving build.
    add_layer(TRAILER_AUDIO / "music_lyria.wav", 0.0, 1.0, trim_start=44.0, dur=total,
              fade_in=0.35, fade_out=1.2, fade_out_start=total - 1.2)
    # Low room-tone bed (CC0 recorded ambience) under the score.
    add_layer(SOURCED_AUDIO / "room_ambience.wav", 0.0, 0.13, dur=total,
              fade_in=1.0, fade_out=2.0, fade_out_start=total - 2.0)
    # Deep impacts on title and outro.
    add_layer(TRAILER_AUDIO / "impact_dark_boom.wav", 0.15, 0.55)
    add_layer(TRAILER_AUDIO / "impact_dark_boom.wav", 19.0, 0.62)
    # Fast whooshes on scene cuts; longer sweeps build into the bigger transitions.
    for t in (2.48, 7.88, 13.28, 15.98):
        add_layer(TRAILER_AUDIO / "whoosh_fast_chop.wav", t, 0.38)
    for t in (3.2, 8.6, 16.7):
        add_layer(TRAILER_AUDIO / "whoosh_cinematic_sweep.wav", t, 0.42)
    # Terminal beeps for the store and Pip-Boy scenes.
    add_layer(TRAILER_AUDIO / "terminal_beep6.wav", 5.75, 0.22)
    add_layer(TRAILER_AUDIO / "terminal_beep7.wav", 5.98, 0.20)
    add_layer(TRAILER_AUDIO / "terminal_beep6.wav", 11.0, 0.25)
    add_layer(TRAILER_AUDIO / "terminal_beep7.wav", 11.22, 0.22)
    # Radio static under the Radio scene; mechanical relay clicks on Game and Trailers.
    add_layer(TRAILER_AUDIO / "radio_static_transition.wav", 13.7, 0.28, dur=2.8,
              fade_out=0.8, fade_out_start=2.0)
    add_layer(TRAILER_AUDIO / "relay_switch_click.wav", 8.35, 0.35)
    add_layer(TRAILER_AUDIO / "relay_switch_click.wav", 16.28, 0.45)

    if layers:
        inputs: list[str] = ["-i", str(silent)]
        for layer in layers:
            inputs += ["-i", str(layer["path"])]
        parts = []
        mix_inputs = []
        for i, layer in enumerate(layers, start=1):
            f = [f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo"]
            if layer["trim_start"] or layer["dur"]:
                trim = f"atrim=start={layer['trim_start']}"
                if layer["dur"]:
                    trim += f":duration={layer['dur']}"
                f.append(trim)
            f.append("asetpts=PTS-STARTPTS")
            if layer["gain"] != 1.0:
                f.append(f"volume={layer['gain']}")
            if layer["fade_in"]:
                f.append(f"afade=t=in:st=0:d={layer['fade_in']}")
            if layer["fade_out"]:
                f.append(f"afade=t=out:st={layer['fade_out_start']}:d={layer['fade_out']}")
            if layer["start"]:
                ms = int(round(layer["start"] * 1000))
                f.append(f"adelay={ms}|{ms}")
            out = f"[a{i}]"
            parts.append(",".join(f) + out)
            mix_inputs.append(out)
        parts.append(
            "".join(mix_inputs)
            + f"amix=inputs={len(layers)}:duration=longest:normalize=0,atrim=0:{total},"
            + "asetpts=PTS-STARTPTS,loudnorm=I=-14:TP=-1.0:LRA=7,aresample=48000[a]"
        )
        (BUILD / "audio_mix.txt").write_text(";\n".join(parts), encoding="utf-8")
        run([
            str(FFMPEG), "-y", "-hide_banner", "-loglevel", "error", *inputs,
            "-/filter_complex", "audio_mix.txt", "-map", "0:v", "-map", "[a]",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(final),
        ])
    else:
        shutil.copyfile(silent, final)

    # ---- outputs ----
    out_pub = ROOT / "public" / "media" / "trailer.mp4"
    out_doc = ROOT / "docs" / "media" / "trailer.mp4"
    out_doc.parent.mkdir(parents=True, exist_ok=True)
    out_pub.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(final, out_pub)
    shutil.copyfile(final, out_doc)

    # poster (room scene at ~4.5s)
    poster = ROOT / "docs" / "media" / "poster.jpg"
    run([str(FFMPEG), "-y", "-hide_banner", "-loglevel", "error", "-ss", "4.6", "-i", str(final), "-frames:v", "1", "-q:v", "2", str(poster)])
    shutil.copyfile(poster, ROOT / "public" / "media" / "trailer-poster.jpg")

    # Short looping GIF for the GitHub README: room, store, game page, Pip-Boy (~10 s, <6 MB)
    gif = ROOT / "docs" / "media" / "trailer.gif"
    run([
        str(FFMPEG), "-y", "-hide_banner", "-loglevel", "error", "-ss", "2.55", "-t", "10.2", "-i", str(final),
        "-vf", "fps=7,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=48:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4",
        "-loop", "0", str(gif),
    ])
    print("total_seconds", total)
    for p in (out_pub, gif, poster):
        print(p, p.stat().st_size)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
