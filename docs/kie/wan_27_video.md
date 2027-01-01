# Wan 2.7 Video

Verified on 2027-01-01 against the official [text-to-video](https://docs.kie.ai/market/wan/2-7-text-to-video.md), [image-to-video](https://docs.kie.ai/market/wan/2-7-image-to-video.md), [reference-to-video](https://docs.kie.ai/market/wan/2-7-r2v.md), and [video edit](https://docs.kie.ai/market/wan/2-7-videoedit.md) contracts.

`wan_27_video` covers four provider endpoints through one tool. It posts `{ model, input, callBackUrl }` to `POST /api/v1/jobs/createTask`. Poll via `/jobs/recordInfo`.

## Endpoints

- Method: `POST`
- Path: `/api/v1/jobs/createTask`
- Authentication: Bearer token
- Status endpoint: unified job task detail endpoint (`/jobs/recordInfo`)

| Mode | Model |
| --- | --- |
| `text-to-video` | `wan/2-7-text-to-video` |
| `image-to-video` | `wan/2-7-image-to-video` |
| `reference-to-video` | `wan/2-7-r2v` |
| `video-edit` | `wan/2-7-videoedit` |

## Mode routing

`mode` is optional. When omitted, the tool infers it in this order:

1. `video_url` present: `video-edit`
2. `reference_image` or `reference_video` present: `reference-to-video`
3. `first_frame_url` or `first_frame` present: `image-to-video`
4. Otherwise: `text-to-video`

Image-to-video continuation (`first_clip_url`) and `driving_audio_url` do not trigger inference on their own. Pass `mode: "image-to-video"` with them.

## Shared fields

| Parameter | Type | Constraints |
| --- | --- | --- |
| `prompt` | string | Up to 5,000 characters. Required in `text-to-video`, `image-to-video`, and `reference-to-video`. Optional in `video-edit`. |
| `negative_prompt` | string | Up to 500 characters. All modes. |
| `resolution` | string | `720p` or `1080p`. Default `1080p`. All modes. |
| `prompt_extend` | boolean | Enable intelligent prompt rewriting. Default `true`. All modes. |
| `watermark` | boolean | Add the "AI generated" watermark. Default `false`. All modes. |
| `seed` | integer | 0 to 2147483647. All modes. |
| `nsfw_checker` | boolean | Provider content filter flag. API default `false`. All modes. |
| `callBackUrl` | URL | Optional completion webhook. Falls back to `KIE_AI_CALLBACK_URL`. |

## Mode fields

| Field | Modes | Constraints |
| --- | --- | --- |
| `audio_url` | `text-to-video` | Optional custom audio URL. |
| `ratio` | `text-to-video` | `16:9` (default), `9:16`, `1:1`, `4:3`, or `3:4`. |
| `first_frame_url` | `image-to-video` | First-frame image. Required unless `first_clip_url` is used. |
| `last_frame_url` | `image-to-video` | Last-frame image. Requires `first_frame_url`. |
| `first_clip_url` | `image-to-video` | Continuation clip. Cannot be combined with frame images. |
| `driving_audio_url` | `image-to-video` | Optional driving audio URL. |
| `reference_image` | `reference-to-video`, `video-edit` | Array of 1 to 5 URLs in `reference-to-video`; one URL string in `video-edit`. |
| `reference_video` | `reference-to-video` | Array of 1 to 5 URLs. With `reference_image`, combined count is at most 5. |
| `reference_voice` | `reference-to-video` | Audio URL (WAV or MP3, 1 to 10 seconds, up to 15 MB) for the subject voice timbre. Takes priority over audio inside `reference_video`. |
| `first_frame` | `reference-to-video` | Optional first-frame image, at most one. When set, `aspect_ratio` is ignored. |
| `video_url` | `video-edit` | Source video (MP4 or MOV, 2 to 10 seconds, max 100 MB). Required in `video-edit`. |
| `aspect_ratio` | `reference-to-video`, `video-edit` | `16:9`, `9:16`, `1:1`, `4:3`, or `3:4`. Default `16:9` in `reference-to-video` when `first_frame` is not set; `video-edit` follows the input ratio when omitted. |
| `audio_setting` | `video-edit` | `auto` (default, model decides whether to regenerate audio) or `origin` (keep original input audio). |
| `duration` | all | Integer seconds. `text-to-video` and `image-to-video`: 2 to 15, default 5. `reference-to-video`: 2 to 10, default 5. `video-edit`: 0 (full input, default) or 2 to 10. |

## Validation enforced by the tool

- Mode-specific fields are rejected in modes that do not support them.
- `text-to-video`, `image-to-video`, and `reference-to-video` require a non-empty `prompt`.
- `image-to-video` requires `first_frame_url` or `first_clip_url`. `last_frame_url` requires `first_frame_url`, and `first_clip_url` cannot be combined with frame images.
- `reference-to-video` requires an array `reference_image` or a `reference_video`. The combined item count cannot exceed 5.
- `video-edit` requires `video_url` and accepts `reference_image` only as a single URL string.
- Duration ranges follow the mode table above. `video-edit` also rejects 1.

## Defaults applied

`resolution` defaults to `1080p`, `prompt_extend` to `true`, and `watermark` to `false` in every mode. The tool fills the documented mode defaults `ratio` or `aspect_ratio`, `duration`, and `audio_setting` when they are omitted. For video continuation, `duration` is the total length including the input clip and the whole length is billed.

## Response

Successful task creation returns code `200` and `data.taskId`. Task detail returns `resultJson` as a JSON string with `resultUrls`.
