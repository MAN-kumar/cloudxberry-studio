import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import soundfile as sf
import torch

if not hasattr(torch.jit, "script"):
    def _noop_jit_script(obj: Any, *args: Any, **kwargs: Any) -> Any:
        return obj

    torch.jit.script = _noop_jit_script  # type: ignore[attr-defined]

if not hasattr(torch.jit, "script_method"):
    def _noop_jit_script_method(fn: Any, *args: Any, **kwargs: Any) -> Any:
        return fn

    torch.jit.script_method = _noop_jit_script_method  # type: ignore[attr-defined]

from faster_whisper import WhisperModel
from kokoro import KPipeline


def clean_narration(text: str) -> str:
    cleaned = re.sub(r"[`*#_~]+", "", text)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def synthesize_kokoro(
    pipeline: KPipeline,
    text: str,
    voice: str,
    speed: float,
) -> np.ndarray:
    chunks: List[np.ndarray] = []
    for _, _, audio in pipeline(text, voice=voice, speed=speed, split_pattern=r"\n+"):
        if audio is not None and len(audio) > 0:
            chunks.append(np.asarray(audio, dtype=np.float32))
    if not chunks:
        return np.zeros(24000, dtype=np.float32)
    return np.concatenate(chunks, axis=0)


def align_words(model: WhisperModel, wav_path: Path) -> List[Dict[str, Any]]:
    segments, _ = model.transcribe(
        str(wav_path),
        language="en",
        word_timestamps=True,
        vad_filter=True,
    )
    words: List[Dict[str, Any]] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            token = w.word.strip()
            if not token:
                continue
            words.append(
                {
                    "word": token,
                    "start": round(float(w.start), 3),
                    "end": round(float(w.end), 3),
                }
            )
    return words


def main() -> None:
    root = Path.cwd()
    project_cfg = json.loads((root / "project.json").read_text(encoding="utf-8"))
    blueprint_path = root / project_cfg["blueprintPath"]
    blueprint = json.loads(blueprint_path.read_text(encoding="utf-8"))

    fps = int(blueprint["meta"].get("fps", project_cfg["video"]["fps"]))
    sample_rate = int(project_cfg["tts"].get("sampleRate", 24000))
    voice = str(blueprint["meta"].get("voice") or project_cfg["tts"].get("voice", "am_adam"))
    speed = float(project_cfg["tts"].get("speed", 1.02))
    scene_pause_sec = float(project_cfg["tts"].get("scenePauseSec", 0.45))

    audio_dir = root / project_cfg["audioDir"]
    audio_dir.mkdir(parents=True, exist_ok=True)

    master_rel = str(project_cfg["masterAudioRelPath"]).lstrip("/")
    master_wav_path = root / "public" / master_rel
    master_wav_path.parent.mkdir(parents=True, exist_ok=True)

    lang_code = voice[0].lower() if voice else "a"
    print(f"[TTS] Loading Kokoro pipeline (lang='{lang_code}', voice='{voice}', speed={speed})")
    tts_pipeline = KPipeline(lang_code=lang_code, repo_id="hexgrad/Kokoro-82M")

    align_cfg = project_cfg["alignment"]
    print(
        f"[ALIGN] Loading faster-whisper ({align_cfg['model']}, {align_cfg['device']}, {align_cfg['computeType']})"
    )
    whisper_model = WhisperModel(
        align_cfg["model"],
        device=align_cfg["device"],
        compute_type=align_cfg["computeType"],
    )

    cursor_frames = 0
    scenes = blueprint["scenes"]

    with sf.SoundFile(
        str(master_wav_path),
        mode="w",
        samplerate=sample_rate,
        channels=1,
        subtype="PCM_16",
    ) as master_sf:
        if not scenes:
            master_sf.write(np.zeros(sample_rate, dtype=np.float32))
        else:
            for idx, scene in enumerate(scenes):
                scene_id = scene["id"]
                narration = clean_narration(scene["narration"])
                scene_wav_path = audio_dir / f"{scene_id}.wav"

                print(f"[{idx + 1}/{len(scenes)}] Synthesizing {scene_id}...")
                raw_audio = synthesize_kokoro(tts_pipeline, narration, voice=voice, speed=speed)

                raw_duration_sec = len(raw_audio) / float(sample_rate)
                target_duration_sec = max(2.0, raw_duration_sec + scene_pause_sec)
                duration_frames = max(15, round(target_duration_sec * fps))
                exact_duration_sec = duration_frames / float(fps)
                exact_samples = int(round(exact_duration_sec * sample_rate))

                if len(raw_audio) < exact_samples:
                    padded = np.concatenate(
                        [raw_audio, np.zeros(exact_samples - len(raw_audio), dtype=np.float32)],
                        axis=0,
                    )
                else:
                    padded = raw_audio[:exact_samples]

                sf.write(str(scene_wav_path), padded, sample_rate, subtype="PCM_16")
                master_sf.write(padded)

                words = align_words(whisper_model, scene_wav_path)

                scene["startInSeconds"] = round(cursor_frames / float(fps), 6)
                scene["durationInSeconds"] = round(exact_duration_sec, 6)
                scene["audioFile"] = f"audio/{scene_id}.wav"
                scene["words"] = words

                cursor_frames += duration_frames
                print(
                    f"    -> {exact_duration_sec:.2f}s ({duration_frames} frames, {len(words)} synced words)"
                )

    blueprint["meta"]["masterAudioFile"] = master_rel
    blueprint_path.write_text(json.dumps(blueprint, indent=2, ensure_ascii=False), encoding="utf-8")

    total_sec = cursor_frames / float(fps)
    print(
        f"[OK] Master voiceover streamed to {master_wav_path} | Total: {total_sec / 60:.2f} min ({cursor_frames} frames)"
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"[ERROR] tts_sync.py failed: {exc}", file=sys.stderr)
        sys.exit(1)