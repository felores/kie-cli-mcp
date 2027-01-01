# PixVerse V7 and V6 Max video

Verified on 2027-01-01 against official [V7 text-to-video](https://docs.kie.ai/market/pixverse/v7-text-to-video.md), [V7 image-to-video](https://docs.kie.ai/market/pixverse/v7-image-to-video.md), [V7 reference-to-video](https://docs.kie.ai/market/pixverse/v7-reference-to-video.md), [V6 Max text-to-video](https://docs.kie.ai/market/pixverse/v6-max-text-to-video.md), and [V6 Max image-to-video](https://docs.kie.ai/market/pixverse/v6-max-image-to-video.md) contracts.

`pixverse_video` selects `model: "pixverse-v7"` (default) or `"pixverse-v6-max"` and routes by input:

| Mode | Condition | V7 model | V6 Max model |
| --- | --- | --- | --- |
| Reference-to-video | Any reference field | `pixverse-v7/reference-to-video` | Not available |
| Image-to-video | `image_urls` present | `pixverse-v7/image-to-video` | `pixverse-v6-max/image-to-video` |
| Text-to-video | Otherwise | `pixverse-v7/text-to-video` | `pixverse-v6-max/text-to-video` |

Creation uses `POST /api/v1/jobs/createTask`; polling uses the unified `/jobs/recordInfo` endpoint. Task `api_type` is `pixverse-video`.

## Shared fields

| Parameter | Type | Constraints |
| --- | --- | --- |
| `model` | string | `pixverse-v7` (default) or `pixverse-v6-max`. |
| `prompt` | string | Required for text and reference modes. V7 max 20,000 characters; V6 Max 1-5000. Optional for V7 image-to-video. |
| `image_urls` | URL[] | Exactly one first-frame image. Selects image-to-video. |
| `aspect_ratio` | string | Text and reference modes only. V7 text and reference default `16:9`; V6 Max text requires it. V7 accepts `16:9`, `4:3`, `3:2`, `21:9`, `1:1`, `9:16`, `3:4`, `2:3`; V7 reference also accepts `auto`. Image-to-video does not accept it. |
| `duration` | integer | V7: 3-60, default 10. V6 Max: 1-15, required. |
| `quality` | string | V7: `480p`, `720p`, `1080p` (default) or `2k`. V6 Max: `360p`, `540p`, `720p` or `1080p`, required. |
| `generate_audio_switch` | boolean | Defaults to `true` on V7 and `false` on V6 Max. |
| `seed` | integer | 0-2147483647. V6 Max only. |
| `callBackUrl` | URL | Optional; environment fallback applies. |

## V7 reference-to-video fields

| Field | Shape | Limits |
| --- | --- | --- |
| `image_references` | `[{ image_url, ref_name? }]` | Up to 30 images (JPG/JPEG/PNG/WEBP, 10 MB, 4096 px per side). |
| `video_references` | `[{ video_url, ref_name? }]` | Up to 5 videos (MP4/MOV, 3-30 s each, 50 MB, 1920 px per side, 30 s total). |
| `audio_references` | `[{ audio_url, ref_name? }]` | Up to 5 clips (MP3/M4A/WAV, 3-30 s each, 15 MB, 30 s total); optional. |

- Provide at least one image reference or one video reference. Audio references alone are rejected.
- `ref_name` values must be unique across all references in the request. Call a reference in `prompt` as `@name` followed by a space.
- Reference fields are rejected on `pixverse-v6-max`, and `image_urls` cannot be combined with reference fields.
- V7 rejects `seed`; V6 Max rejects reference fields and `aspect_ratio` in image-to-video.

Prices vary by model, quality and seconds; the MCP catalog keeps pricing unknown.
