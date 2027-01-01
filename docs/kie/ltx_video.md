# LTX 2.5 video (Fast and Pro)

Verified on 2027-01-01 against official [Fast text-to-video](https://docs.kie.ai/market/ltx/2-5-fast-text-to-video.md), [Fast image-to-video](https://docs.kie.ai/market/ltx/2-5-fast-image-to-video.md), [Fast audio-to-video](https://docs.kie.ai/market/ltx/2-5-fast-audio-to-video.md), [Pro text-to-video](https://docs.kie.ai/market/ltx/2-5-pro-text-to-video.md), and [Pro image-to-video](https://docs.kie.ai/market/ltx/2-5-pro-image-to-video.md) contracts.

`ltx_video` selects `quality: "fast"` (default) or `quality: "pro"`, then routes by input:

| Mode | Condition | Fast model | Pro model |
| --- | --- | --- | --- |
| Audio-to-video | `audio_url` present | `ltx/2-5-fast-audio-to-video` | Not available |
| Image-to-video | `image_url` present, no `audio_url` | `ltx/2-5-fast-image-to-video` | `ltx/2-5-pro-image-to-video` |
| Text-to-video | Neither media field | `ltx/2-5-fast-text-to-video` | `ltx/2-5-pro-text-to-video` |

Creation uses `POST /api/v1/jobs/createTask`; polling uses the unified `/jobs/recordInfo` endpoint. Task `api_type` is `ltx-video`.

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `quality` | string | `fast` (default) or `pro`. |
| `prompt` | string | Required in every mode, 1-5000 characters. |
| `image_url` | URL | First-frame image (JPG/PNG/WEBP, up to 10 MB). Selects image-to-video; optional first frame in Fast audio-to-video. Output keeps the image ratio. |
| `audio_url` | URL | Audio clip (speech, singing or music). Selects audio-to-video on Fast only. The output soundtrack is this audio. |
| `resolution` | string | Fast: `720p`, `1080p` (default) or `1440p`. Pro: `720p` or `1080p`. |
| `fps` | integer | `24` (default), `25`, `48` or `50`. |
| `duration` | number | Fast text/image: even integer 6-20, default 10. Pro: `6`, `8` or `10`. Audio: 2-20, decimals allowed; omit to match the audio length. |
| `aspect_ratio` | string | Text-to-video only, default `16:9`. Values: `16:9`, `9:16`, `1:1`, `3:2`, `2:3`. |
| `seed` | integer | 0-2147483647, optional. |
| `callBackUrl` | URL | Optional; environment fallback applies. |

## Limits and validation

- At Fast `1440p` or at `48`/`50` fps the maximum duration is 10 seconds. Pro durations are capped at 10 seconds by their enum.
- Audio-to-video has no `aspect_ratio`; image-to-video keeps the image ratio and does not accept `aspect_ratio`.
- Pro rejects `audio_url` and `resolution: "1440p"`.
- `duration: 2` to `20` is the shared outer bound; per-tier and per-mode rules above are enforced before any provider call.

Prices vary by resolution in the provider docs (Fast 720p/1080p/1440p; Pro 720p/1080p, frame rate does not change price). The MCP catalog keeps pricing unknown.
