# Video upscalers (Kie and Topaz)

Verified on 2027-01-01 against the official [Kie Video Upscale](https://docs.kie.ai/market/kie/video-upscale.md) and [Topaz Video Upscale](https://docs.kie.ai/market/topaz/video-upscale.md) contracts. Market pages: <https://kie.ai/video-upscaler> and <https://kie.ai/topaz-video-upscaler>.

`video_upscaler` routes by `model`, which defaults to `"kie"`. Both models use `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `callBackUrl` is optional with the `KIE_AI_CALLBACK_URL` fallback.

| `model` | Provider model ID | Input fields |
| --- | --- | --- |
| `kie` (default) | `video/upscale` | `video_url`, `resolution` |
| `topaz` | `topaz/video-upscale` | `video_url`, `upscale_factor`, `nsfw_checker` |

## Kie Video Upscaler

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `video_url` | URL | required | Publicly downloadable HTTP(S) URL: MP4, MOV or MKV, up to 50 MB and 60 seconds |
| `resolution` | enum | `2K` | `1080P`, `2K` or `4K`. Output box, not a multiplier: landscape 1920x1080, 2560x1440, 3840x2160; portrait dimensions are rotated 90 degrees |

The source is fitted into the selected box with the aspect ratio preserved and nothing is cropped. Output is MP4 (H.264 + AAC) with even width and height; audio is preserved when present. Duration and size limits are validated after download, so over-limit jobs fail instead of being rejected at submission. Result URLs expire after about 14 days. `upscale_factor` and `nsfw_checker` are rejected in this mode.

## Topaz Video Upscale

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `video_url` | URL | required | Video URL: MP4, MOV or MKV, up to 50 MB |
| `upscale_factor` | string enum | `"2"` | `"1"`, `"2"` or `"4"` |
| `nsfw_checker` | boolean | provider playground default `true` | Optional provider NSFW filter setting listed on the Topaz market page; omitted unless provided |

`resolution` is rejected in this mode. Pricing remains unknown and no paid generation was performed.
