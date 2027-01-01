# Volcengine video-to-video lip sync

Verified on 2027-01-01 against the official [Volcengine video to video lip sync](https://docs.kie.ai/market/volcengine/video-to-video-lip-sync.md) contract.

`volcengine_lip_sync` drives the lip movements of an existing video to match a target audio clip with `model: "volcengine/video-to-video-lip-sync"`. It posts `{ model, input, callBackUrl }` to `POST /api/v1/jobs/createTask`. Poll via `/jobs/recordInfo`.

## Endpoint

- Method: `POST`
- Path: `/api/v1/jobs/createTask`
- Model: `volcengine/video-to-video-lip-sync` (fixed, not a tool parameter)
- Authentication: Bearer token
- Status endpoint: unified job task detail endpoint (`/jobs/recordInfo`)

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `video_url` | URL | Required. Source video, 360p to 1080p, MOV, MP4, or HDR, max 500 MB, 24 to 60 fps, bitrate 1 to 30 Mbps. Recommended codec H.264. Above 1080p is compressed; below 360p is not supported. |
| `audio_url` | URL | Required. Pure vocal audio that drives lip movement. Over 1 second and up to 240 seconds in `lite` mode, or up to 210 seconds in `basic` mode. Max 10 MB. MP3, WAV, AAC, M4A, or OGG. |
| `mode` | string | `lite` (default) for single-person frontal videos, or `basic` for single-person complex scenes with scene segmentation and speaker identification. |
| `separate_vocal` | boolean | Enable vocal separation to suppress background noise. Default `false`. Valid in both modes. |
| `open_scenedet` | boolean | Enable scene segmentation and speaker identification. `basic` mode only. Provider default `false`. |
| `align_audio` | boolean | `lite` mode only. Loop the video when the audio is longer than the video. Provider default `true`. |
| `align_audio_reverse` | boolean | `lite` mode only. Loop the video in reverse (backward). Requires `align_audio` to be true. Provider default `false`. |
| `templ_start_seconds` | number | `lite` mode only. Start time of the template video in seconds, minimum 0. Provider default `0`. |
| `callBackUrl` | URL | Optional completion webhook. Falls back to `KIE_AI_CALLBACK_URL`. |

## Validation enforced by the tool

- `open_scenedet` is rejected unless `mode` is `basic`.
- `align_audio`, `align_audio_reverse`, and `templ_start_seconds` are rejected unless `mode` is `lite`.
- `align_audio_reverse: true` is rejected when `align_audio` is explicitly `false`.

Mode-restricted fields have no schema default so that omitting them leaves the provider default in effect.

## Output

The generated video is MP4 at 25 fps. Its duration follows the audio: a longer source video is trimmed, and a shorter source video is looped. Upload files through the Kie.ai File Upload API before calling the endpoint if they are not already public URLs.

## Response

Successful task creation returns code `200` and `data.taskId`. Task detail returns `resultJson` as a JSON string with `resultUrls`.
