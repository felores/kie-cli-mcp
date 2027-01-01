# FLUX 3 Klein image generation and editing

Verified on 2027-01-01 against official [text-to-image](https://docs.kie.ai/market/flux3/klein-text-to-image.md) and [edit](https://docs.kie.ai/market/flux3/klein-edit-image.md) contracts. Playground: <https://kie.ai/flux-3>.

`flux3_image` routes by `image_urls`. Creation uses `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`.

| Mode | Model | Contract |
| --- | --- | --- |
| Text-to-image | `flux-3/klein-text-to-image` | Prompt only, aspect ratio 1:1 to 21:9 (no `auto`) |
| Image editing | `flux-3/klein-edit-image` | Requires 1-10 `image_urls`, aspect ratio adds `auto` (default) |

`prompt` is required, 1-5000 characters. In edit mode, `aspect_ratio: "auto"` matches the first input image. Text-to-image defaults to `1:1`.

`resolution` is 1K, 2K or 4K (default 1K). `width` and `height` must be sent together, 256-4096 each, ratio between 1:2.5 and 2.5:1; when set, `aspect_ratio` and `resolution` are ignored by the provider.

`output_format` is png (default), jpeg or webp. `num_images` is 1-4 (default 1). `seed` is 0-2147483647. `enhance_prompt` defaults to true in both modes. `nsfw_checker` defaults to false. `callBackUrl` is optional with the environment fallback.

Callback examples list 1.6, 2.5 and 6.5 credits per output image for 1K, 2K and 4K. No paid generation was performed and no rate card is configured here. Latency measured by Kie.ai: P50 56s, P90 189s.
