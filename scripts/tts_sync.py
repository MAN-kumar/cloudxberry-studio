import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import soundfile as sf


def clean_narration(text: str) -> str:
    cleaned = re.sub(r"[`*#_~]+", "", text)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def run_ffmpeg_loudnorm_to_flac(input_wav: Path, output_flac: Path, mastering: Dict[str, Any]) -> None:
    target_i = mastering.get("targetLUFS", -14)
    target_tp = mastering.get("truePeakDB", -1.5)
    target_lra = mastering.get("lra", 11)

    measure = f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:print_format=json"
    p1 = subprocess.run(
        ["ffmpeg", "-y", "-i", str(input_wav), "-af", measure, "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    matches = re.findall(r"\{[\s\S]*?\"input_i\"[\s\S]*?\}", p1.stderr or "")
    if matches:
        stats = json.loads(matches[-1])
        af = (
            f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}"
            f":measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}"
            f":measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}"
            f":offset={stats['target_offset']}:linear=true"
        )
    else:
        af = f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}"

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(input_wav),
            "-af", af, "-ar", "48000", "-ac", "1",
            "-c:a", "flac", "-compression_level", "5",
            str(output_flac),
        ],
        check=True,
    )


def build_synthetic_words(narration: str, duration_sec: float) -> List[Dict[str, Any]]:
    tokens = clean_narration(narration).split()
    if not tokens:
        return []
    usable = max(0.5, duration_sec - 0.5)
    step = usable / len(tokens)
    words: List[Dict[str, Any]] = []
    for i, tok in enumerate(tokens):
        s = round(i * step, 3)
        e = round(min(usable, (i + 1) * step), 3)
        words.append({"word": tok, "start": s, "end": e})
    return words


def synthesize_batch(
    scenes: List[Dict[str, Any]],
    start_idx: int,
    end_idx: int,
    fps: int,
    sample_rate: int,
    voice: str,
    speed: float,
    scene_pause_sec: float,
    align_cfg: Dict[str, Any],
    batch_wav: Path,
    synthetic: bool,
) -> List[Dict[str, Any]]:
    batch_updates: List[Dict[str, Any]] = []

    if synthetic:
        with sf.SoundFile(str(batch_wav), mode="w", samplerate=sample_rate, channels=1, subtype="PCM_16") as out_sf:
            for idx in range(start_idx, end_idx):
                scene = scenes[idx]
                dur_sec = max(2.0, float(scene.get("durationInSeconds", 15.0)))
                frames = max(12, round(dur_sec * fps))
                exact_sec = frames / float(fps)
                rem_samples = int(round(exact_sec * sample_rate))
                chunk_size = sample_rate * 10
                while rem_samples > 0:
                    take = min(chunk_size, rem_samples)
                    out_sf.write(np.zeros(take, dtype=np.float32))
                    rem_samples -= take
                batch_updates.append({
                    "sceneIndex": idx,
                    "id": scene["id"],
                    "durationFrames": frames,
                    "durationInSeconds": round(exact_sec, 6),
                    "words": build_synthetic_words(scene.get("narration", ""), exact_sec),
                })
        return batch_updates

    import torch

    if not hasattr(torch.jit, "script"):
        def _noop_script(obj: Any, *args: Any, **kwargs: Any) -> Any:
            return obj
        torch.jit.script = _noop_script  # type: ignore[attr-defined]
    if not hasattr(torch.jit, "script_method"):
        def _noop_script_method(fn: Any, *args: Any, **kwargs: Any) -> Any:
            return fn
        torch.jit.script_method = _noop_script_method  # type: ignore[attr-defined]

    from faster_whisper import WhisperModel
    from kokoro import KPipeline

    lang_code = voice[0].lower() if voice else "a"
    print(f"[TTS] Loading Kokoro (lang='{lang_code}', voice='{voice}', speed={speed})")
    tts_pipeline = KPipeline(lang_code=lang_code, repo_id="hexgrad/Kokoro-82M")
    whisper_model = WhisperModel(
        align_cfg["model"],
        device=align_cfg["device"],
        compute_type=align_cfg["computeType"],
    )

    tmp_scene_wav = batch_wav.parent / f"_tmp_{batch_wav.stem}.wav"
    with sf.SoundFile(str(batch_wav), mode="w", samplerate=sample_rate, channels=1, subtype="PCM_16") as out_sf:
        for idx in range(start_idx, end_idx):
            scene = scenes[idx]
            narration = clean_narration(scene["narration"])
            print(f"[TTS] Scene {idx + 1}/{len(scenes)} ({scene['id']})...")

            chunks: List[np.ndarray] = []
            for _, _, audio in tts_pipeline(narration, voice=voice, speed=speed, split_pattern=r"\n+"):
                if audio is not None and len(audio) > 0:
                    chunks.append(np.asarray(audio, dtype=np.float32))
            raw_audio = np.concatenate(chunks, axis=0) if chunks else np.zeros(sample_rate, dtype=np.float32)

            raw_sec = len(raw_audio) / float(sample_rate)
            target_sec = max(2.0, raw_sec + scene_pause_sec)
            frames = max(12, round(target_sec * fps))
            exact_sec = frames / float(fps)
            exact_samples = int(round(exact_sec * sample_rate))

            if len(raw_audio) < exact_samples:
                padded = np.concatenate([raw_audio, np.zeros(exact_samples - len(raw_audio), dtype=np.float32)], axis=0)
            else:
                padded = raw_audio[:exact_samples]

            sf.write(str(tmp_scene_wav), padded, sample_rate, subtype="PCM_16")
            out_sf.write(padded)

            segments, _ = whisper_model.transcribe(
                str(tmp_scene_wav), language="en", word_timestamps=True, vad_filter=True
            )
            words: List[Dict[str, Any]] = []
            for seg in segments:
                if not seg.words:
                    continue
                for w in seg.words:
                    tok = w.word.strip()
                    if tok:
                        words.append({"word": tok, "start": round(float(w.start), 3), "end": round(float(w.end), 3)})

            batch_updates.append({
                "sceneIndex": idx,
                "id": scene["id"],
                "durationFrames": frames,
                "durationInSeconds": round(exact_sec, 6),
                "words": words,
            })
            print(f"    -> {exact_sec:.2f}s ({frames} frames, {len(words)} synced words)")

    if tmp_scene_wav.exists():
        tmp_scene_wav.unlink()
    return batch_updates


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--batch-index", type=int, default=None)
    parser.add_argument("--start-scene", type=int, default=None)
    parser.add_argument("--end-scene", type=int, default=None)
    parser.add_argument("--synthetic", action="store_true")
    args = parser.parse_args()

    root = Path.cwd()
    project_cfg = json.loads((root / "project.json").read_text(encoding="utf-8"))
    blueprint_path = root / project_cfg["blueprintPath"]
    blueprint = json.loads(blueprint_path.read_text(encoding="utf-8"))

    meta = blueprint["meta"]
    scenes = blueprint["scenes"]
    fps = int(meta.get("fps", project_cfg["video"]["fps"]))
    sample_rate = int(project_cfg["tts"].get("sampleRate", 24000))
    voice = str(meta.get("voice") or project_cfg["tts"].get("voice", "am_adam"))
    speed = float(meta.get("voiceSpeed") or project_cfg["tts"].get("speed", 1.0))
    scene_pause_sec = float(meta.get("scenePauseSec") or project_cfg["tts"].get("scenePauseSec", 0.55))

    if args.batch_index is not None:
        start_i = args.start_scene if args.start_scene is not None else 0
        end_i = args.end_scene if args.end_scene is not None else len(scenes)
        batch_dir = root / project_cfg["outputDir"] / "audio_batches"
        batch_dir.mkdir(parents=True, exist_ok=True)
        pad = f"{args.batch_index:03d}"
        raw_wav = batch_dir / f"batch_{pad}_raw.wav"
        norm_flac = batch_dir / f"batch_{pad}.flac"
        meta_json = batch_dir / f"batch_{pad}.json"

        updates = synthesize_batch(
            scenes, start_i, end_i, fps, sample_rate, voice, speed, scene_pause_sec,
            project_cfg["alignment"], raw_wav, synthetic=args.synthetic
        )
        run_ffmpeg_loudnorm_to_flac(raw_wav, norm_flac, project_cfg["mastering"])
        if raw_wav.exists():
            raw_wav.unlink()
        meta_json.write_text(json.dumps({"batchIndex": args.batch_index, "updates": updates}, indent=2), encoding="utf-8")
        print(f"[OK] Batch {pad} complete: {norm_flac} ({len(updates)} scenes)")
        return

    master_rel = str(project_cfg["masterAudioRelPath"]).lstrip("/")
    master_wav = root / "public" / master_rel
    master_wav.parent.mkdir(parents=True, exist_ok=True)

    updates = synthesize_batch(
        scenes, 0, len(scenes), fps, sample_rate, voice, speed, scene_pause_sec,
        project_cfg["alignment"], master_wav, synthetic=args.synthetic
    )
    cursor_frames = 0
    for u in updates:
        s = scenes[u["sceneIndex"]]
        s["startInSeconds"] = round(cursor_frames / float(fps), 6)
        s["durationInSeconds"] = u["durationInSeconds"]
        s["words"] = u["words"]
        s["audioFile"] = ""
        cursor_frames += u["durationFrames"]

    blueprint["meta"]["masterAudioFile"] = master_rel
    blueprint_path.write_text(json.dumps(blueprint, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[OK] Local TTS complete: {master_wav} ({cursor_frames} frames)")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[ERROR] tts_sync.py failed: {exc}", file=sys.stderr)
        sys.exit(1)
