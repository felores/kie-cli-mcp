# Gemini Omni Flash 1.1 and 1.2

> **Official API Docs**: https://docs.kie.ai/market/google/gemini-omni-flash-1-2 and https://docs.kie.ai/market/google/gemini-omni-flash-1-2-extend
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `google/gemini-omni-flash-1-1`, `google/gemini-omni-flash-1-2`, `google/gemini-omni-flash-1-2-extend`
> **MCP Tool**: `gemini_omni`

## Flash 1.1

- `prompt` and `duration` required; durations 4, 6, 8, or 10.
- `image_urls` (up to 7 slots), `video_list` object, `audio_ids` up to 3, `character_ids` up to 3.
- `first_frame_url`, `last_frame_url`, `aspect_ratio` 16:9 or 9:16.
- `resolution`: 360p, 720p, 1080p, 4k.
- `seed` integer.

## Flash 1.2

- `prompt` required; `duration` integer 3-15 unless `video_list` is provided (video edit follows input length).
- `seeds` integer 10000-99999.
- `image_urls` up to 6; `character_ids` up to 2; `video_list` accepts one URL string.
- First frame only: duration 3-15. First and last frames: duration 3-10; last_frame_url requires first_frame_url.
- `aspect_ratio`: 16:9, 9:16, auto.
- `resolution`: 360p, 720p, 1080p, 4k.

## Extend

- Model `google/gemini-omni-flash-1-2-extend`.
- Inputs: `task_id` of a successful 1.2 Flash video, `prompt`, `duration` integer 3-10, optional `image_urls` up to 3.