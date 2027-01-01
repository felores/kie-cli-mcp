# ElevenLabs V4 and V3 Dialogue

> **Official API Docs**: https://docs.kie.ai/market/elevenlabs/text-to-speech-v4 and https://docs.kie.ai/market/elevenlabs/text-to-dialogue-v3
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `elevenlabs/text-to-speech-v4`, `elevenlabs/text-to-speech-v4-turbo`, `elevenlabs/text-to-dialogue-v3`
> **MCP Tool**: `elevenlabs_tts` with `model: "v4" | "v4-turbo" | "v3-dialogue"`

## V4 and V4 Turbo

- Single speaker: `text` up to 10,000 characters plus `voice`.
- Multi-speaker: `dialogue` array of `{ text, voice }`, up to 3 different voices, 10,000 combined characters.
- `stability` (default 0.5), `similarity_boost` (default 0.75), optional `language_code`.
- `audio_effects`: `filter_preset_id`, `background_noise_id`, `environment_id`, `distance`, `send_level`, `pan`.
- When dialogue is provided, top-level text and voice are not needed.

## V3 Dialogue

- `dialogue` array of `{ text, voice }`; combined text max 5000 characters; up to 3 voices.
- `stability`: 0, 0.5, or 1; optional `language_code`.
- Model ID `elevenlabs/text-to-dialogue-v3`.