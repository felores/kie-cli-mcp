# MAGI-2 video

Verified on 2027-01-01 against official [text-to-video](https://docs.kie.ai/market/magi-2/text-to-video.md), [image-to-video](https://docs.kie.ai/market/magi-2/image-to-video.md), and [reference-to-video](https://docs.kie.ai/market/magi-2/reference-to-video.md) contracts.

`magi_video` routes by input:

| Mode | Condition | Model |
| --- | --- | --- |
| Reference-to-video | Any `reference_*_urls` field present | `magi-2/reference-to-video` |
| Image-to-video | `first_frame_url` or `last_frame_url` present | `magi-2/image-to-video` |
| Text-to-video | Otherwise | `magi-2/text-to-video` |

Creation uses `POST /api/v1/jobs/createTask`; polling uses the unified `/jobs/recordInfo` endpoint. Task `api_type` is `magi-video`.

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `prompt` | string | Required in every mode, 1-15,000 characters. Put dialogue in quotes. |
| `first_frame_url` | URL | Image-to-video first-frame image (JPG/PNG/WEBP). Output follows its aspect ratio. |
| `last_frame_url` | URL | Optional last-frame image; requires `first_frame_url`. |
| `reference_image_urls` | URL[] | Up to 10 reference images (JPG/PNG/WEBP). |
| `reference_video_urls` | URL[] | Up to 5 reference videos (MP4/MOV, 2-30 s each, 30 s total). |
| `reference_audio_urls` | URL[] | Up to 5 reference audio clips (MP3/WAV, 2-30 s each, 30 s total). |
| `duration` | integer | 4-30 seconds, default 5. |
| `aspect_ratio` | string | Text and reference modes only, default `16:9`. Values: `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`. |
| `resolution` | string | Only `1080p` is available. |
| `generate_audio` | boolean | Generate synchronized sound. Default `true`; false for silent video at the same price. |
| `seed` | integer | 0-2147483647, optional. |
| `callBackUrl` | URL | Optional; environment fallback applies. |

## Validation notes

- Reference mode requires at least one reference. Reference fields are rejected in image mode and frames are rejected with references.
- Image-to-video does not accept `aspect_ratio`; the output follows the first-frame image ratio.
- `last_frame_url` without `first_frame_url` is rejected.
- The jobs API image input fields are `first_frame_url` and `last_frame_url`. The playground-only `frame_key` upload field is not part of the API and is rejected by the strict schema.

Pricing remains unknown in the MCP catalog.
