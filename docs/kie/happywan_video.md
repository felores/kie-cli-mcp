# HappyWan video

Verified on 2027-01-01 against official [HappyWan Video](https://docs.kie.ai/market/happywan/video.md) and [HappyWan Video Prime](https://docs.kie.ai/market/happywan/video-prime.md) contracts.

`happywan_video` selects `happywan/video` (default) or `happywan/video-prime` through `model` and posts `{ model, input, callBackUrl }` to `POST /api/v1/jobs/createTask`. Poll via `/jobs/recordInfo`.

## Endpoint

- Method: `POST`
- Path: `/api/v1/jobs/createTask`
- Models: `happywan/video`, `happywan/video-prime`
- Authentication: Bearer token
- Status endpoint: unified job task detail endpoint (`/jobs/recordInfo`)

## Input modes

One endpoint covers every mode. The `reference_task_type` field tells the provider how media inputs are used.

| Mode | What to send |
| --- | --- |
| Text to video | `prompt` |
| First frame / last frame | `first_frame_url`, `last_frame_url`, or both |
| Reference | Any of `reference_image_urls`, `reference_video_urls`, `reference_audio_urls`; address them in the prompt as Image1, Video1, Audio1, and so on |
| Edit a video | `reference_task_type: "edit"` plus `reference_video_urls` |
| Extend a video | `reference_task_type: "extend"` plus `reference_video_urls` |

## Input contract

| Parameter | Type | Constraints |
| --- | --- | --- |
| `model` | string | `happywan/video` or `happywan/video-prime`. Default `happywan/video`. |
| `prompt` | string | Up to 20,000 characters. Optional when at least one image, video, or audio input is provided. |
| `first_frame_url` | URL | One first-frame image. Cannot be combined with `reference_image_urls`, `reference_video_urls`, or `reference_audio_urls`. |
| `last_frame_url` | URL | One last-frame image. Can be sent alone, with `first_frame_url`, or not at all. Same exclusions as `first_frame_url`. |
| `reference_image_urls` | URL[] | Up to 50 images, addressed as Image1, Image2, and so on. Cannot be combined with frame inputs. |
| `reference_video_urls` | URL[] | Up to 10 clips, 2 to 45 seconds each. Required for `edit` and `extend`. Input duration is billed. Cannot be combined with frame inputs. |
| `reference_audio_urls` | URL[] | Up to 10 clips, 2 to 45 seconds each. Cannot be combined with frame inputs. |
| `reference_task_type` | string | `auto` (default), `reference`, `edit`, or `extend`. |
| `resolution` | string | `480P`, `720P`, `1080P`, or `4K`. Default `1080P`. `4K` requires `happywan/video-prime`. |
| `dynamic_range` | string | `sdr` or `hdr`. Only available with `happywan/video-prime` at `resolution: "4K"`. Provider default `sdr`. |
| `aspect_ratio` | string | `adaptive` (default), `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, or `9:16`. `happywan/video-prime` also accepts `UHD` (16:9) and `DCI` (17:9) at `4K`. |
| `duration` | integer | `-1` (default, model picks a length) or 2 to 45 seconds. |
| `audio` | boolean | Include an audio track. Default `true`. |
| `output_format` | string | `mp4` (default) or `mov`. `4K` only supports `mp4`. |
| `return_last_frame` | boolean | Also return the last frame as a JPEG image (`lastFrameUrl`). Default `false`. |
| `nsfw_checker` | boolean | Provider content filter flag. API default `false`. |
| `callBackUrl` | URL | Optional completion webhook. Falls back to `KIE_AI_CALLBACK_URL`. |

Image inputs accept JPG, PNG, BMP, WEBP, HEIC, HEIF, TIFF, and GIF, up to 30 MB. Video inputs accept MP4 and MOV. Audio inputs accept MP3 and WAV.

## Validation enforced by the tool

- Provide a `prompt` or at least one frame or reference input.
- Frame inputs (`first_frame_url`, `last_frame_url`) cannot be combined with any `reference_*_urls` array.
- `edit` and `extend` require `reference_video_urls` and only accept `aspect_ratio: "adaptive"`.
- `edit` only accepts `duration: -1`.
- `resolution: "4K"`, `dynamic_range`, `aspect_ratio: "UHD"`, and `aspect_ratio: "DCI"` require `model: "happywan/video-prime"`. `UHD` and `DCI` also require `4K`, and are rejected with frame inputs.
- `dynamic_range` is rejected unless the model is `happywan/video-prime` at `4K`.
- `output_format: "mov"` is rejected at `4K`.

## Billing and result

Billing is per second: the output duration is billed, and when `reference_video_urls` is provided the total input video duration is billed too. Failed tasks are not charged. Result video links are valid for 14 days. Successful callbacks and task detail responses expose `resultJson` as a JSON string with `resultUrls`.
