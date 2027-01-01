# Kling O3 (Kling 3.0 Omni) video

Verified on 2027-01-01 against the official [text-to-video](https://docs.kie.ai/market/kling/v3-omni-text-to-video), [image-to-video](https://docs.kie.ai/market/kling/v3-omni-image-to-video), [reference-to-video](https://docs.kie.ai/market/kling/v3-omni-reference-to-video), and [transformation](https://docs.kie.ai/market/kling/v3-omni-transformation) contracts. Playground: <https://kie.ai/kling-o3>.

`kling_o3_video` requires `mode`: `text-to-video`, `image-to-video`, `reference-to-video`, or `transformation`. It posts `model: kling-3.0-omni/<mode>` and `input` to `POST /api/v1/jobs/createTask`; polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `callBackUrl` is optional with the environment fallback. The playground `shots` editor maps to the provider `multi_prompt` array.

## Common input

| Parameter | Type | Constraints |
| --- | --- | --- |
| `mode` | string | Required: `text-to-video`, `image-to-video`, `reference-to-video`, or `transformation`. |
| `prompt` | string | Required in every mode; 1-3072 characters and not blank. |
| `resolution` | string | `720p` (default), `1080p`, or `4k`. |
| `aspect_ratio` | string | Mode-dependent; see below. |
| `duration` | integer or string | 3-15 seconds. Integer for text, image, and reference modes; string for transformation. |
| `audio` | boolean | Optional. Must be `false` when a reference video is provided. |
| `elements` | array | Optional subjects: `name`, `description`, `element_input_urls` (1-4 URLs), optional `element_input_audio_urls`, `start_time`, and `end_time`. |
| `customize_multi_shots` | boolean | Custom multi-shot mode. Requires 1-6 `multi_prompt` shots and cannot both be true with `prefer_multi_shots`. |
| `prefer_multi_shots` | boolean | Intelligent shot planning. Cannot both be true with `customize_multi_shots`. |
| `multi_prompt` | array | Shots with `prompt` (max 512 characters) and `duration` (1-12 seconds). 1-6 shots, total at most 15 seconds. Omit or pass an empty array unless `customize_multi_shots` is true. |
| `callBackUrl` | URL | Optional completion callback. |

## Mode rules

- `text-to-video`: requires `prompt`. Accepts multi-shot fields, `elements`, `audio`, `resolution`, `aspect_ratio` (`16:9`, `9:16`, `1:1`), and `duration`. Rejects `image_urls` and `video_urls`.
- `image-to-video`: requires `prompt` and 1-2 `image_urls` (one first frame, or first and last frames). Rejects `video_urls`. When `customize_multi_shots` is omitted or false, `aspect_ratio` must be `auto`; when it is true, `aspect_ratio` must be `16:9`, `9:16`, or `1:1`.
- `reference-to-video` without a video requires `prompt` and 1-7 `image_urls`; `aspect_ratio` is `16:9`, `9:16`, or `1:1`; multi-shot fields and `duration` are accepted. With `video_urls` (exactly 1), `audio` must be `false` and multi-shot fields are rejected. Video-only requires `aspect_ratio: "auto"` and rejects `duration`. Video plus 1-4 `image_urls` accepts `aspect_ratio` `16:9`, `9:16`, or `1:1` and `duration`.
- `transformation`: requires `prompt` and exactly one `video_urls` entry. Video-only requires `aspect_ratio: "auto"` and rejects `duration`. Adding 1-4 `image_urls` allows `aspect_ratio` `16:9`, `9:16`, or `1:1` and `duration` (string). Transformation rejects multi-shot fields.

Pricing remains unknown; no paid generation was performed.
