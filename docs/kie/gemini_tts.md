# Gemini TTS

Verified on 2027-01-01 against official [Gemini 2.5 Pro TTS](https://docs.kie.ai/market/google/gemini-2-5-pro-tts), [Gemini 3.1 Flash TTS](https://docs.kie.ai/market/google/gemini-3-1-flash-tts), [Gemini 3.8 Flash TTS](https://docs.kie.ai/market/google/gemini-3-8-flash-tts), and [Gemini 3.8 Flash Lite TTS](https://docs.kie.ai/market/google/gemini-3-8-flash-lite-tts) contracts.

`gemini_tts` creates tasks with `POST /api/v1/jobs/createTask` and polls with `GET /api/v1/jobs/recordInfo?taskId=...`. Output is WAV (16-bit PCM, 24 kHz, mono).

| Model | Default | Model-specific controls |
| --- | --- | --- |
| `google/gemini-2-5-pro-tts` | | `scene`, `sample_context`, legacy speaker fields, 30 preset voices |
| `google/gemini-3-1-flash-tts` | | `scene`, `sample_context`, legacy speaker fields, 30 preset voices |
| `google/gemini-3-8-flash-tts` | default | `filler_words`, voice `replica`, per-turn `style`, 70 preset voices |
| `google/gemini-3-8-flash-lite-tts` | | `filler_words`, voice `replica`, per-turn `style`, 70 preset voices |

Common input:

| Field | Required | Notes |
| --- | --- | --- |
| `speakers` | yes | Speaker configuration array. Each `speaker_id` must use the `Speaker N` format. |
| `dialogue_turns` | yes | Array of `{ speaker_id, text }`. `text` is limited to 10000 characters. |
| `temperature` | no | Number from 0 to 2, default 1. |
| `scene` | no | Gemini 2.5 and 3.1 only. |
| `sample_context` | no | Gemini 2.5 and 3.1 only. |
| `filler_words` | no | Gemini 3.8 models only. Effective for two-speaker dialogue. |
| `callBackUrl` | no | Optional callback with `KIE_AI_CALLBACK_URL` fallback. |

Speaker item shapes:

- Gemini 2.5 and 3.1: `speaker_id` required, `voice_name` required from the 30 legacy voices, `accent` required from `Neutral`, `American (Gen)`, `American (Valley)`, `American (South)`, `British (RP)`, `British (Brixton)`, `Transatlantic`, `Australian`. Optional `audio_profile`, `style` (`Vocal Smile`, `Newscaster`, `Whisper`, `Empathetic`, `Promo/Hype`, `Deadpan`), and `pace` (`Natural`, `Rapid Fire`, `The Drift`, `Staccato`). Dialogue turns accept `speaker_id` and `text` only.
- Gemini 3.8 Flash and Flash Lite: `speaker_id` required. Either `voice_name` from the 70 voices or a `replica` object with `source_audio_url` and `consent_audio_url`; the two are mutually exclusive. If neither is sent the provider defaults to `Fola`. Dialogue turns accept an optional per-turn `style` string.

Fields from another model family are rejected before the provider call. `voice_name` values outside the legacy 30 are rejected on Gemini 2.5 and 3.1.

No paid generation was performed; pricing remains unknown.
