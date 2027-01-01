# Kling Motion Control

Verified on 2027-01-01 against the official [Kling 3.0 Motion Control](https://docs.kie.ai/market/kling/motion-control-v3) and [Kling 2.6 Motion Control](https://docs.kie.ai/market/kling/motion-control) contracts.

`kling_motion_control` selects `model`: `"3.0"` (default) or `"2.6"`. It posts `model: kling-3.0/motion-control` or `kling-2.6/motion-control` to `POST /api/v1/jobs/createTask`; polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `callBackUrl` is optional with the environment fallback.

| Parameter | Type | Constraints |
| --- | --- | --- |
| `model` | string | `3.0` (default) or `2.6`. |
| `input_urls` | URL[] | Required. Exactly one reference image URL. |
| `video_urls` | URL[] | Required. Exactly one motion reference video URL, 3-30 seconds. |
| `prompt` | string | Optional, max 2500 characters. |
| `mode` | string | `720p` (default) or `1080p`. Required for Kling 2.6; the default supplies it. |
| `character_orientation` | string | `image` (max 10 second video) or `video` (max 30 second video). Required for `2.6`; optional for `3.0` and defaults to `video`. |
| `callBackUrl` | URL | Optional completion callback. |

Kling 2.6 requires `character_orientation`. Kling 3.0 defaults it to `video`. Pricing remains unknown; no paid generation was performed.
