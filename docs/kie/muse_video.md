# Muse Video 2.0

Verified on 2027-01-01 against the official [video-2-0](https://docs.kie.ai/market/muse/video-2-0.md) contract.

`muse_video` always uses model `muse/video-2-0` on `POST /api/v1/jobs/createTask`; polling uses the unified `/jobs/recordInfo` endpoint. Task `api_type` is `muse-video`. One endpoint covers four usages selected by the sent inputs:

| Usage | Inputs |
| --- | --- |
| Text-to-video | `prompt` only. |
| Image-to-video | `reference_images` plus a prompt such as "use @Image1 as the first frame". |
| Multimodal reference | Any mix of `reference_images`, `reference_videos` and `reference_audios`. |
| Continue a shot | `previous_video` plus a prompt describing only what happens next. |

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `prompt` | string | Required, 1-32,000 characters, not blank. Refer to media as `@ImageN`, `@VideoN`, `@AudioN` (numbered from 1 in array order, case-sensitive); call `previous_video` "the previous video". |
| `reference_images` | array | Up to 20 items; each a public URL or `{ image_url }`. |
| `reference_videos` | array | Up to 5 items (MP4/MOV, 30 seconds total); each a public URL or `{ video_url }`. |
| `reference_audios` | array | Up to 5 items (WAV/MP3/OGG/FLAC/M4A); each a public URL or `{ audio_url }`. |
| `previous_video` | URL or object | Public URL or `{ video_url }`. The result is a new clip, not the clips joined. |
| `ratio` | string | `16:9` (default), `9:16`, `1:1`, `4:3`, `3:4`, `21:9` or `auto`. |
| `resolution` | string | Only `720p` is supported. |
| `duration` | integer | 4-30 seconds, or `-1` to let the model decide. Default 10; the actual length may differ and is reported in the task result. |
| `nsfw_checker` | boolean | Optional provider content filter. Provider API default is false; omitted unless provided. |
| `callBackUrl` | URL | Optional; environment fallback applies. |

## Output sizes by ratio

| Ratio | Output |
| --- | --- |
| `16:9` / `9:16` | 1280x720 / 720x1280 |
| `1:1` | 720x720 |
| `4:3` / `3:4` | 960x720 / 720x960 |
| `21:9` | 1344x576 |
| `auto` | Not fixed; read width and height from the task result. |

## Validation notes

- All media must be public http(s) URLs. Data URLs, base64 and authenticated URLs are not accepted by the provider.
- `images`, `aspect_ratio` and `watermark` do not exist for this model and return 422 from the provider; the strict schema rejects them before any provider call.
- The provider contract marks the input `additionalProperties: false`.

Pricing remains unknown in the MCP catalog.
