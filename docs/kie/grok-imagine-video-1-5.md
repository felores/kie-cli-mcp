# Grok Imagine Video 1.5 Preview, Extend, and Segment Map

> **Official API Docs**: https://docs.kie.ai/market/grok-imagine/1-5-preview, https://docs.kie.ai/market/grok-imagine/extend, https://docs.kie.ai/market/grok-imagine-image-2-0/segment-map
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `grok-imagine-video-1-5-preview`, `grok-imagine/extend`, `grok-imagine-image-2-0/segment-map`
> **MCP Tool**: `grok_imagine` with `generation_mode`: `video-1.5-preview`, `extend`, or `segment-map`

## Video 1.5 Preview

- `image_urls` up to 7 references, or `first_frame_url`, `last_frame_url`, or `loop_url`.
- `loop_url` cannot combine with first or last frames.
- `keyframes` up to 4 items of `{ url, timestamp_s }`.
- `aspect_ratio`: auto, 1:1, 16:9, 9:16, 3:2, 2:3.
- `resolution`: 480p, 720p, 1080p.
- `duration`: 1-15 seconds, default 8; `enable_audio` defaults true; `nsfw_checker`.

## Extend

- `task_id`, `prompt`, `extend_at` (at least 2 seconds), `extend_times` (6 or 10).

## Segment Map

- Provide `task_id` of an Image 2.0 task or an `image_url`.