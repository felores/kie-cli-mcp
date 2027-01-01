# Kling 3.0 Turbo video

Verified on 2027-01-01 against the official [text-to-video](https://docs.kie.ai/market/kling/v3-turbo-text-to-video) and [image-to-video](https://docs.kie.ai/market/kling/v3-turbo-image-to-video) contracts. Playground: <https://kie.ai/kling-3-0-turbo>.

`kling_3_turbo_video` routes `image_urls` to `kling/v3-turbo-image-to-video` and otherwise to `kling/v3-turbo-text-to-video`. Creation uses `POST /api/v1/jobs/createTask`; polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `callBackUrl` is optional with the environment fallback. Output videos always include an audio track.

| Parameter | Type | Constraints |
| --- | --- | --- |
| `prompt` | string | Required; max 2500 characters. |
| `image_urls` | URL[] | Optional; exactly one image selects image-to-video. Omit for text-to-video. |
| `duration` | string or integer | Required; 3-15 seconds. Sent as the provider string value. |
| `aspect_ratio` | string | Required only for text-to-video; `1:1`, `9:16`, or `16:9`. Rejected when `image_urls` is provided. |
| `resolution` | string | Required; `720p` or `1080p`. |
| `callBackUrl` | URL | Optional completion callback. |

Pricing remains unknown; no paid generation was performed.
