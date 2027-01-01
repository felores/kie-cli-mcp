# LongCat Avatar 1.6

Verified on 2027-01-01 against the official [LongCat Avatar 1.6](https://docs.kie.ai/market/longcat/avatar-1-6.md) contract.

`longcat_avatar` turns one subject image and one audio clip into a talking or singing video with `model: "longcat/avatar-1-6"`. It posts `{ model, input, callBackUrl }` to `POST /api/v1/jobs/createTask`. Poll via `/jobs/recordInfo`.

## Endpoint

- Method: `POST`
- Path: `/api/v1/jobs/createTask`
- Model: `longcat/avatar-1-6` (fixed, not a tool parameter)
- Authentication: Bearer token
- Status endpoint: unified job task detail endpoint (`/jobs/recordInfo`)

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `image_url` | URL | Required. One image of a single speaking subject (person, cartoon, or 3D character). JPG, PNG, or WEBP, up to 20 MB, width and height at least 256 px. |
| `audio_url` | URL | Required. Speech or singing clip, 1 to 180 seconds, up to 50 MB (MP3, WAV, M4A, OGG, or FLAC). |
| `prompt` | string | Optional, up to 2,000 characters. English is recommended. Describes expression, head and hand movement, and camera. |
| `resolution` | string | `480p` or `720p` (lowercase). Default `720p`. Output is 25 fps. |
| `seed` | integer | Optional, 0 to 2147483647. The same seed with the same inputs gives the same video. Random when omitted. |
| `nsfw_checker` | boolean | Optional flag. Prompt and image are reviewed before generation regardless of its value. |
| `callBackUrl` | URL | Optional completion webhook. Falls back to `KIE_AI_CALLBACK_URL`. |

## Behavior

- The video length equals the audio length and keeps the audio as the soundtrack.
- The output follows the image aspect ratio, center-cropped to the nearest supported size. Ratios between 0.4 and 2.5 work best.
- An image without a face still produces a video, and silent audio still produces a video with a closed mouth. Both are billed normally.
- The provider rejects `resolution` values other than lowercase `480p` or `720p` at submission with code 422.
- A request flagged by content review fails with `failCode` 400 and is not charged.
- Billing follows the actual video length, which equals the audio length, at a rate set by `resolution`. Failed tasks are not charged.

## Response

Successful task creation returns code `200` and `data.taskId`. Result video links are MP4 and valid for 14 days. Task detail returns `resultJson` as a JSON string with `resultUrls`.
