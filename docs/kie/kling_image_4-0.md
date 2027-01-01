# Kling Image 4.0 and Long Image

Verified on 2027-01-01 against official [Kling 4.0 Image](https://docs.kie.ai/market/kling-4-0/image.md) and [Kling 4.0 Long Image](https://docs.kie.ai/market/kling-4-0/long-image.md) contracts. Playground: <https://kie.ai/kling-image-4-0>.

`kling_image` routes to `kling-4-0/long-image` when `skill` is present and to `kling-4-0/image` otherwise. Creation uses `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `prompt` is required, max 20000 characters.

| Route | Model | Contract |
| --- | --- | --- |
| `skill: "ecommerce"` | `kling-4-0/long-image` | Requires 1-3 `image_urls`; `length` short/medium/long (default medium); resolution 1k or 2k (default 2k) |
| `skill: "webpage"` | `kling-4-0/long-image` | Optional `style_image` and `subject_image`; rejects `image_urls` and `length`; resolution 1k or 2k (default 2k) |
| No `skill` | `kling-4-0/image` | Optional up to 10 `image_urls` and up to 10 `elements`; resolution 2k/4k/8k (default 2k); `aspect_ratio` default auto |

For the long-image model, `@image_1` onward refer to `image_urls`; `@style` and `@subject` refer to the webpage reference images. Fields from one skill sent with the other are rejected. Each long-image task returns one image.

For `kling-4-0/image`, `image_urls` and `elements` together cannot exceed 10 items. Each element has a unique case-insensitive `name` (1-20 characters, not `image_N` or `object_N`), 2-4 `image_urls`, and optional `tag` and `description` (max 100 characters). `mode: "default"` takes `count` 1-9 (default 1); `mode: "series"` requires `count` 2-10. `aspect_ratio` is auto, 9:16, 2:3, 3:4, 1:1, 4:3, 3:2, 16:9 or 21:9. The provider usually returns PNG for 2k and 4k and JPEG for 8k.

Callback URL is optional with the environment fallback. No paid generation was performed. Latency measured by Kie.ai: P50 156.5s, P90 258.6s.
