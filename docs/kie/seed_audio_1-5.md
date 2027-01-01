# Seed Audio 1.5

Verified on 2027-01-01 against official [text-to-audio](https://docs.kie.ai/market/bytedance/seed-audio-1-5-text-to-audio), [video-to-audio](https://docs.kie.ai/market/bytedance/seed-audio-1-5-video-to-audio), [video-dubbing](https://docs.kie.ai/market/bytedance/seed-audio-1-5-video-dubbing), and [audio-separation](https://docs.kie.ai/market/bytedance/seed-audio-1-5-audio-separation) contracts.

`seed_audio` creates tasks with `POST /api/v1/jobs/createTask` and polls with `GET /api/v1/jobs/recordInfo?taskId=...`. The provider model is selected from the input fields.

| Mode | Model | Required input | Optional input |
| --- | --- | --- | --- |
| Text-to-audio | `bytedance/seed-audio-1-5-text-to-audio` | `prompt` | `reference_audio_urls`, `reference_image_url`, `output_format` |
| Video-to-audio | `bytedance/seed-audio-1-5-video-to-audio` | `prompt`, `video_url` | `reference_audio_urls`, `output_format` |
| Video-dubbing | `bytedance/seed-audio-1-5-video-dubbing` | `video_url`, `target_language` | `output_format` |
| Audio separation | `bytedance/seed-audio-1-5-audio-separation` | `audio_url` | `output_format` |

Routing order:

1. `audio_url` with no `prompt`, `video_url`, or `target_language` selects audio separation.
2. `target_language` selects video dubbing.
3. `video_url` selects video-to-audio.
4. Otherwise text-to-audio is selected.

Fields that belong to another mode are rejected before the provider call, including empty-string values. Sending `prompt` together with `audio_url` is rejected because it falls through to text-to-audio; the separation contract lists an optional `prompt`, but the shared routing rule selects separation only when `prompt` is absent.

Input details:

- `prompt` is required for text-to-audio and video-to-audio, up to 10000 characters, and must contain the spoken words in quotes.
- `reference_audio_urls` accepts up to 6 MP3 or WAV URLs (2-30 seconds each, 180 seconds total) for text-to-audio and video-to-audio only.
- `reference_image_url` is one image URL for text-to-audio only and cannot be combined with `reference_audio_urls`.
- `video_url` is an MP4 or MOV URL (4-360 seconds, 12-60 fps, up to 1080p) for video-to-audio and video-dubbing.
- `target_language` is required for video-dubbing. Values: `zh`, `en`, `ja`, `ko`, `de`, `fr`, `pt-BR`, `th`, `id`, `vi`, `ms`, `fil`, `it`, `ru`, `nl`, `pl`, `tr`, `sv`, `es-ES`, `es-MX`, `ar`, `pt-PT`, `fi`, `da`, `no`, `cs`, `hu`, `el`, `ro`, `hi`.
- `audio_url` is an MP3 or WAV URL (2-360 seconds, up to 90 MB) for audio separation.
- `output_format` is `mp3` (default) or `wav`.
- `callBackUrl` is optional with the `KIE_AI_CALLBACK_URL` fallback.

No paid generation was performed; pricing remains unknown.
