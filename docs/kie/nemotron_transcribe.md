# Nemotron 3.5 Transcribe

Verified on 2027-01-01 against the official [Nemotron 3.5 Transcribe](https://docs.kie.ai/market/nvidia/nemotron-3-5-transcribe) contract.

`nemotron_transcribe` creates tasks with `POST /api/v1/jobs/createTask` using model `nvidia/nemotron-3-5-transcribe` and polls with `GET /api/v1/jobs/recordInfo?taskId=...`.

| Field | Required | Notes |
| --- | --- | --- |
| `audio_url` | yes | Public MP3, WAV, M4A/AAC, FLAC, OGG/Opus, WEBM, MP4, or MOV URL with audio. Up to 60 minutes and 200 MB. |
| `timestamps` | no | Boolean. Returns word-level start and end times plus speaker labels (`text_with_speakers`, `words`, `diarization`). Mutually exclusive with `target_language`. |
| `target_language` | no | Translate instead of transcribe. Mutually exclusive with `timestamps`. |
| `callBackUrl` | no | Optional callback with `KIE_AI_CALLBACK_URL` fallback. |

`target_language` values: `en`, `zh`, `ja`, `ko`, `fr`, `de`, `es`, `pt`, `it`, `ru`, `nl`, `pl`, `cs`, `sk`, `hi`, `bg`, `hr`, `da`, `et`, `fi`, `hu`, `lv`, `lt`, `ro`, `sl`, `sv`, `th`, `uk`, `ar`, `el`, `he`, `mt`. Translation is supported to or from English: non-English speech to English, or English speech to another listed language. Omitting both fields transcribes in the detected spoken language.

Sending `timestamps` and `target_language` together is rejected before the provider call, including `timestamps: false`.

Result: the task `resultJson` carries a `resultObject` with `text`, `duration`, `url`, and `expires_at`. The JSON file at `url` holds the full result, including word timestamps and speaker labels when enabled.

No paid generation was performed; pricing remains unknown.
