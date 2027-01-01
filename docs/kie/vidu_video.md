# Vidu Q4 video

Verified on 2027-01-01 against official [image-to-video](https://docs.kie.ai/market/vidu-q4/image-to-video.md) and [reference-to-video](https://docs.kie.ai/market/vidu-q4/reference-to-video.md) contracts.

`vidu_video` routes by input:

| Mode | Condition | Model |
| --- | --- | --- |
| Reference-to-video | `reference_image_urls` present | `vidu-q4/reference-to-video` |
| Image-to-video | `image_url` present, no reference images | `vidu-q4/image-to-video` |

Creation uses `POST /api/v1/jobs/createTask`; polling uses the unified `/jobs/recordInfo` endpoint. Task `api_type` is `vidu-video`.

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `prompt` | string | Max 20,000 characters. Optional for image-to-video; required for reference-to-video. |
| `image_url` | URL | Image-to-video first frame (JPG/JPEG/PNG/WEBP, up to 50 MB). The output inherits the image ratio. Cannot be combined with `reference_image_urls`. |
| `reference_image_urls` | URL[] | Reference-to-video only, 1-15 images. |
| `reference_audio_urls` | URL[] | Reference-to-video only, up to 3 MP3 clips of 3-12 seconds each. Optional. |
| `duration` | integer | 3-16 seconds, default 5. |
| `resolution` | string | `540p`, `720p` (default), `1080p`, `2k` or `4k`. |
| `aspect_ratio` | string | Reference-to-video only, default `16:9`. Values: `16:9`, `9:16`, `1:1`, `4:3`, `3:4`. |
| `audio` | boolean | Generate synchronized audio (dialogue and sound effects). Default `true`; false for silent video. |
| `callBackUrl` | URL | Optional; environment fallback applies. |

## Validation notes

- Provide exactly one mode: `image_url` or `reference_image_urls`. Passing both, or neither, is rejected before any provider call.
- Image-to-video rejects `aspect_ratio` and `reference_audio_urls`; the provider contract marks both endpoints `additionalProperties: false`, so the schema also rejects unknown fields.
- Reference-to-video requires a non-empty `prompt`.

Pricing remains unknown in the MCP catalog.
