# Kling 4.x video

Verified on 2027-01-01 against the official [Kling 4.5 Preview text-to-video](https://docs.kie.ai/market/kling/v4-5-preview-text-to-video), [image-to-video](https://docs.kie.ai/market/kling/v4-5-preview-image-to-video), [reference-to-video](https://docs.kie.ai/market/kling/v4-5-preview-reference-to-video), [draft-to-video](https://docs.kie.ai/market/kling/v4-5-preview-draft-to-video), [Kling 4.0 keyframe-to-video](https://docs.kie.ai/market/kling/v4-keyframe-to-video), [reference-to-video](https://docs.kie.ai/market/kling/v4-reference-to-video), [Kling 4.0 Flash keyframe-to-video](https://docs.kie.ai/market/kling/v4-flash-keyframe-to-video), and [reference-to-video](https://docs.kie.ai/market/kling/v4-flash-reference-to-video) contracts.

`kling_video_4` selects `model`: `4.5-preview` (default), `4.0`, or `4.0-flash`. Creation uses `POST /api/v1/jobs/createTask` with `model` and `input`; polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `callBackUrl` is optional with the environment fallback.

## Model routing

| Model | Inputs | Provider model |
| --- | --- | --- |
| `4.5-preview` | `draft_task_id` | `kling-4.5-preview/draft-to-video` |
| `4.5-preview` | `image_urls` | `kling-4.5-preview/reference-to-video` |
| `4.5-preview` | `first_frame_url` | `kling-4.5-preview/image-to-video` |
| `4.5-preview` | none of the above | `kling-4.5-preview/text-to-video` |
| `4.0` | `image_urls`, `video_urls`, `elements`, or `voices` | `kling-4.0/reference-to-video` |
| `4.0` | otherwise | `kling-4.0/keyframe-to-video` |
| `4.0-flash` | `image_urls`, `video_urls`, or `elements` | `kling-4.0/flash-reference-to-video` |
| `4.0-flash` | otherwise | `kling-4.0/flash-keyframe-to-video` |

## Common input

| Parameter | Type | Constraints |
| --- | --- | --- |
| `model` | string | `4.5-preview`, `4.0`, or `4.0-flash`. Default `4.5-preview`. |
| `prompt` | string | Required for `4.0`, `4.0-flash`, and Kling 4.5 text and reference modes. Kling 4.5 max 52,000 characters for text and image modes and 20,000 for reference; Kling 4.0 and Flash max 8,000. |
| `callBackUrl` | URL | Optional completion callback. |

## Kling 4.5 Preview

- Text-to-video requires `prompt`; optional `aspect_ratio` (`auto`, `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`), `resolution` (`480p` or `1080p`, default `1080p`), `duration` (integer 3-45), and `draft`.
- Image-to-video requires `first_frame_url`; `prompt` and `last_frame_url` are optional (`last_frame_url` requires `first_frame_url`). `aspect_ratio` is not accepted.
- Reference-to-video requires `prompt` (max 20,000) and 1-9 `image_urls`; `aspect_ratio` must be `16:9`, `9:16`, `1:1`, `21:9`, `4:3`, or `3:4` (`auto` is not supported).
- `draft: true` generates a 480p draft; `resolution: "1080p"` with `draft: true` is rejected. Use `draft_task_id` with `kling-4.5-preview/draft-to-video` within 14 days to render a 1080p final video. Draft-to-video accepts only `draft_task_id`.

## Kling 4.0

- Keyframe-to-video accepts `prompt` (required), optional `first_frame_url`, `keyframe_urls` (max 8), `last_frame_url`, `duration` (integer 3-30), `resolution` (`720p`, `1080p`, or `4k`), `dynamic_range` (`sdr` or `hdr`), and `aspect_ratio`.
- Reference-to-video accepts `image_urls` (max 10), `video_urls` (max 5), `keep_original_sound`, `elements` (max 7, at most 3 video subjects), and `voices` (max 3). Reference videos plus video subjects cannot exceed 5, and all materials together cannot exceed 15.
- An element requires `name` and either 2-4 `image_urls` or one `video_url`. `tag` is one of `character`, `animal`, `prop`, `costume`, `scene`, `effect`, or `others`. Video subjects must be `character`. Element and voice names are 1-20 characters of letters, digits, underscore, or Chinese characters, must be unique case-insensitively, and reserved names are rejected.
- `dynamic_range: "hdr"` requires `resolution` `1080p` or `4k`; `720p` with `hdr` is rejected. `aspect_ratio` supports `auto`, `16:9`, `9:16`, `1:1`, `21:9`, `4:3`, and `3:4`.

## Kling 4.0 Flash

- Keyframe-to-video accepts `prompt` (required), optional `first_frame_url`, `duration` (integer 3-20), `resolution` (`720p` only), and `aspect_ratio` (`16:9`, `9:16`, `1:1`, `21:9`, `4:3`, `3:4`; `auto` is rejected).
- Reference-to-video accepts `image_urls` (max 10), `video_urls` (max 5), `keep_original_sound`, `elements`, and `aspect_ratio` including `auto`.
- Flash elements include optional `type` (`image` default or `video`). An image subject requires 2-4 `image_urls`; a video subject requires `video_url` and is always `character`. Standalone `voices`, `keyframe_urls`, `last_frame_url`, `dynamic_range`, and `draft` are rejected.

Pricing remains unknown; no paid generation was performed.
