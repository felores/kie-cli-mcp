# ByteDance Seedream 5.5 and 4.5

> **Official API Docs**: https://docs.kie.ai/market/seedream/5-5-text-to-image
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `seedream/5-5-text-to-image`, `seedream/5-5-image-to-image`, `seedream/5-5-layer-decomposition`, `seedream/4-5-text-to-image`, `seedream/4-5-edit`
> **MCP Tool**: `bytedance_seedream_image`

## Seedream 5.5

- Versions: `5-5` in the tool.
- Generation: `prompt`, `aspect_ratio`, `size` (1K, 1.5K, 2K, 3K), `output_format` (png/jpeg), `background` (auto/transparent/opaque), `nsfw_checker`.
- Editing: same fields with `image_urls` up to 10 references.
- Layer decomposition: `image_url`, optional `prompt`, `size` (auto, 1K, 1.5K, 2K), `output_format`, `max_images` (1-30), `text_recognition`, `nsfw_checker`.

## Seedream 4.5

- Text-to-image and edit with `prompt`, `aspect_ratio`, `quality` (basic 2K, high 4K), `nsfw_checker`.
- Editing takes up to 14 `image_urls` and uses model `seedream/4-5-edit`.