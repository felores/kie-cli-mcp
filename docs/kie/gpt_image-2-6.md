# OpenAI GPT Image 2.6

> **Official API Docs**: https://docs.kie.ai/market/gpt/gpt-image-2-6-flare-text-to-image
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `gpt-image-2-6/flare-text-to-image`, `gpt-image-2-6/flare-image-to-image`, `gpt-image-2-6/sunburst-text-to-image`, `gpt-image-2-6/sunburst-image-to-image`, `gpt-image-2-6/economy-text-to-image`, `gpt-image-2-6/economy-image-to-image`
> **MCP Tool**: `gpt_image` with `version: "2.6"`

## Overview

GPT Image 2.6 routes through the unified jobs endpoint. Flare and Sunburst accept text-to-image or image-to-image with up to 16 `input_urls`. Economy is a flat-priced channel with a smaller parameter set.

## Flare and Sunburst inputs

| Parameter | Type | Notes |
| --- | --- | --- |
| `prompt` | string | Required |
| `input_urls` | string[] | 1-16 images for image-to-image |
| `aspect_ratio` | enum | auto, 1:1, 3:2, 2:3, 4:3, 3:4, 5:4, 4:5, 16:9, 9:16, 2:1, 1:2, 21:9, 9:21, 3:1, 1:3 |
| `resolution` | enum | 1K (default), 2K, 4K |
| `quality` | enum | low, medium, high, xhigh, max, auto |
| `background` | enum | transparent, opaque, auto (1K only) |
| `output_format` | enum | png, jpeg, webp, gif, svg |
| `complexity` | enum | low, medium, high |
| `moderation` | enum | auto, low |
| `output_compression` | integer | 0-100 |
| `size` | string | requested size |
| `frame_count` | integer | animation frame count |
| `frame_duration_ms` | integer | 20-2000 |
| `svg` | object | SVG output options |
| `mask_url` | URL | image-to-image mask, requires input_urls |

## Economy inputs

- `prompt` required.
- `aspect_ratio`: auto, 1:1, 16:9, 9:16, 3:2, 2:3, 21:9, 4:3.
- `background`: transparent, opaque, auto.
- `output_format`: png or gif.
- `frame_count`: auto, 4, 9, 16, 25, 36, 64.
- `frame_duration_ms`: frame duration in milliseconds.
- `input_urls` optional for image-to-image.