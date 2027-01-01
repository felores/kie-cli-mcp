# Qwen Image 3.5 and Qwen Image 2.1

> **Official API Docs**: https://docs.kie.ai/market/qwen3-5/text-to-image
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `qwen3-5/text-to-image`, `qwen3-5/image-to-image`, `qwen2-1/text-to-image`, `qwen2-1/image-to-image`
> **MCP Tool**: `qwen_image`

## Qwen Image 3.5

- `model: "qwen3-5"`.
- `prompt` up to 5000 characters.
- `image_urls` up to 10 references for editing.
- `resolution` 1K or 2K; `image_size` accepts 1:1, 3:2, 2:3, 4:3, 3:4, 16:9, 9:16, 21:9, auto.
- `width` and `height` set together; area 512x512 to 2048x2048 and ratio 1:8 to 8:1.
- `n` generates 1 to 6 images.
- `prompt_extend`, `prompt_extend_mode` (agent/direct), `enable_thinking`.
- Editing adds `consistent_edit` (requires image_urls).
- `force_rgba`, `watermark`, `seed`, `nsfw_checker`.
- `force_rgba` cannot combine with `consistent_edit`.

## Qwen Image 2.1

- `model: "qwen2-1"`.
- `aspect_ratio` (sent from the tool's `image_size`): 1:1, 4:3, 3:4, 3:2, 2:3, 16:9, 9:16, 21:9, 9:21, and auto for editing.
- `image_urls` up to 10 references; optional `mask_url` for local editing.
- `resolution` 1K or 2K; `background` opaque or transparent; `output_format` png, webp, jpeg.
- `enhance_prompt`, `seed`, `nsfw_checker`.