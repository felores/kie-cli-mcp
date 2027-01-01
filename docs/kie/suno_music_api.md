# Suno Music API operations

Verified on 2027-01-01 against the Kie Music API documents for [extend](https://docs.kie.ai/suno-api/extend-music.md), [upload-and-extend-audio](https://docs.kie.ai/suno-api/upload-and-extend-audio.md), [cover-generate](https://docs.kie.ai/suno-api/cover-suno.md), [upload-and-cover-audio](https://docs.kie.ai/suno-api/upload-and-cover-audio.md), [add-vocals](https://docs.kie.ai/suno-api/add-vocals.md), [add-instrumental](https://docs.kie.ai/suno-api/add-instrumental.md), [replace-section](https://docs.kie.ai/suno-api/replace-section.md), [separate-vocals](https://docs.kie.ai/suno-api/separate-vocals.md), [remove-fx](https://docs.kie.ai/suno-api/remove-fx.md), [convert-to-wav-format](https://docs.kie.ai/suno-api/convert-to-wav.md), [get-timestamped-lyrics](https://docs.kie.ai/suno-api/get-timestamped-lyrics.md), [generate-lyrics](https://docs.kie.ai/suno-api/generate-lyrics.md), [generate-midi-from-audio](https://docs.kie.ai/suno-api/generate-midi.md), [create-music-video](https://docs.kie.ai/suno-api/create-music-video.md), [boost-music-style](https://docs.kie.ai/suno-api/boost-music-style.md), [generate-sounds](https://docs.kie.ai/suno-api/generate-sounds.md), [generate-speech](https://docs.kie.ai/suno-api/generate-speech.md), [generate-mashup](https://docs.kie.ai/suno-api/generate-mashup.md), [generate-persona](https://docs.kie.ai/suno-api/generate-persona.md), [validation-phrase](https://docs.kie.ai/suno-api/suno-voice-validate.md), [regenerate-phrase](https://docs.kie.ai/suno-api/suno-voice-regenerate.md), [create-voice](https://docs.kie.ai/suno-api/suno-voice-generate.md), and [check-voice](https://docs.kie.ai/suno-api/suno-voice-check-voice.md) contracts.

`suno_music_api` maps a required `operation` to the exact provider model ID and sends only that operation's documented input fields. `suno_generate_music` keeps the `ai-music-api/generate` operation. Every call uses `POST /api/v1/jobs/createTask`.

| Operation | Provider model | Required input | Notes |
| --- | --- | --- | --- |
| `extend` | `ai-music-api/extend` | `audio_id`, `model` | Optional prompt, lyrics, style, title, continue_at, negative_tags, vocal_gender, style_weight, weirdness_constraint, audio_weight, variety, persona_id, persona_model, instrumental, max_mode. |
| `upload-and-extend-audio` | `ai-music-api/upload-and-extend-audio` | `upload_url`, `model` | Same optional controls and defaults as extend. |
| `cover-generate` | `ai-music-api/cover-generate` | `task_id` | Creates cover images for a music task. |
| `upload-and-cover-audio` | `ai-music-api/upload-and-cover-audio` | `instrumental`, `model`, and `upload_url` or `task_id` + `audio_id` | `upload_url` is mutually exclusive with `task_id` and `audio_id`. Title max 80 characters. |
| `add-vocals` | `ai-music-api/add-vocals` | `upload_url`, `title`, `negative_tags`, `style` | Model defaults to `V6`. |
| `add-instrumental` | `ai-music-api/add-instrumental` | `upload_url`, `title`, `negative_tags`, `tags` | Model defaults to `V6`. Uses `tags` instead of `style`. |
| `replace-section` | `ai-music-api/replace-section` | `prompt`, `tags`, `title`, `infill_start_s`, `infill_end_s`, `full_lyrics`, and `task_id` + `audio_id` or `upload_url` + `model` | Replacement range must be at least 10 seconds. `infill_end_s` must exceed `infill_start_s`. |
| `separate-vocals` | `ai-music-api/separate-vocals` | `task_id` + `audio_id`, or `audio_url` alone | `type` defaults to `separate_vocal`; `split_stem_advanced` requires `stem_name`. |
| `remove-fx` | `ai-music-api/remove-fx` | `task_id` + `audio_id`, or `audio_url` alone | Returns two dry tracks. |
| `convert-to-wav-format` | `ai-music-api/convert-to-wav-format` | `task_id`, `audio_id` | Converts a track or separated stem to WAV. |
| `get-timestamped-lyrics` | `ai-music-api/timeStamped-lyrics` | `task_id`, `audio_id` | Synchronous. Returns provider `data`; no task is persisted. |
| `generate-lyrics` | `ai-music-api/generate-lyrics` | `prompt` | Prompt max 200 characters. |
| `generate-midi-from-audio` | `ai-music-api/generate-midi-from-audio` | `task_id` | Optional `audio_id` selects one stem. |
| `create-music-video` | `ai-music-api/create-music-video` | `task_id`, `audio_id` | Optional `author` and `domain_name`, max 50 characters each. |
| `boost-music-style` | `ai-music-api/boost-music-style` | `content` | Returns style text in provider data. |
| `generate-sounds` | `ai-music-api/sounds` | `prompt`, `model` | Prompt max 500 characters. Optional sound_loop, sound_tempo 1-300, sound_key, grab_lyrics. |
| `generate-speech` | `ai-music-api/speech` | `customMode` | Simple (`false`) requires `prompt` max 3000 and rejects Advanced fields. Advanced (`true`) requires `script` max 5000 and rejects `prompt`. Model defaults to `V6_MINI`. |
| `generate-mashup` | `ai-music-api/mashup` | `upload_url_list` (min 2), `model`, `style`, `title` | Duration default 20 seconds, range 10-360. |
| `generate-persona` | `ai-music-api/generate-persona` | `task_id`, `audio_id`, `name`, `description` | `vocal_start` defaults to 0, `vocal_end` to 30; the difference must be 10-30 seconds. |
| `validation-phrase` | `ai-music-api/validation-phrase` | `voice_url`, `vocal_start_s`, `vocal_end_s` | `vocal_end_s` must exceed `vocal_start_s`. Optional `language`: en, zh, es, fr, pt, de, ja, ko, hi, ru. |
| `regenerate-phrase` | `ai-music-api/regenerate-phrase` | `task_id` | Regenerates a validation phrase for an existing voice task. |
| `create-voice` | `ai-music-api/create-voice` | `task_id`, `verify_url` | Optional voice_name, description, style, singer_skill_level (default beginner). |
| `check-voice` | `ai-music-api/check-voice` | `task_id` | Synchronous. Returns `data.isAvailable`; no task is persisted. |

Shared rules:

- Top-level `model` always comes from the operation. `model` in the tool input is the Suno music model version for operations that document it: `V6`, `V6_MINI`, `V6_WILD`, `V6_1`, or `V6_1_WILD`. Discontinued versions (`V4` family, `V5`, `V5_5`) are rejected.
- Fields belonging to another operation are rejected before the provider call. `image_urls`, `video_urls`, and `midi_urls` belong to `suno_generate_music` and are rejected here.
- `generate-speech` uses the provider's camelCase input fields: `customMode`, `model`, `prompt`, `script`, `tone`, `variety`, `vocalGender`, `backgroundMusic`.
- Task operations persist `api_type: "suno-music-api"` with status `pending` and poll with `GET /api/v1/jobs/recordInfo?taskId=...`.
- `get-timestamped-lyrics` succeeds only when outer `code` and `data.code` are 200. `check-voice` returns `data.isAvailable`. Both call the provider directly and create no local task row.
- `callBackUrl` is optional on every operation with the `KIE_AI_CALLBACK_URL` fallback.

No paid generation was performed; pricing remains unknown.
