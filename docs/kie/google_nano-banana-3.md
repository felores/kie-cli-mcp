# Google Nano Banana 3 and Nano Banana 2.1

> **Official API Docs**: https://docs.kie.ai/market/google/nano-banana-3
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `nano-banana-3`, `nano-banana-3-layer-decomposition`, `nano-banana-3-segment`, `nano-banana-3-upscale`, `nano-banana-2-1`
> **MCP Tool**: `nano_banana_image`

## Nano Banana 3

- Text-to-image and editing with `prompt` and up to 14 `image_input` references.
- Resolutions 1K, 2K, 4K, and 8K.
- `background`: auto, transparent, opaque.
- `output_format`: auto, png, jpeg, jpg, webp. Transparent backgrounds require png or webp.
- `video_url`: public YouTube link or MP4/MOV/WebM file reference.
- `mask_url`: PNG mask where white is editable. Requires `image_input` and `aspect_ratio: auto`; up to 13 references with a mask; incompatible with a fixed background or `video_url`.
- `nano-banana-3-layer-decomposition`: `image_url`, optional `prompt`, `resolution`, `aspect_ratio`, `num_layers` (auto, 3-6), `layer_prompts` (3-6 items).
- `nano-banana-3-segment`: `image_url`, `objects` (1-6 items), optional `marked_image_url`, `placement` (original/centered), `resolution`, `prompt` (max 500).
- `nano-banana-3-upscale`: `image_url`, `resolution` (2K, 4K, 8K), `output_format` (auto, jpeg, png, webp).

## Nano Banana 2.1

- Text-to-image and editing with up to 10 references, 1K/2K/4K resolution, png or jpg output.