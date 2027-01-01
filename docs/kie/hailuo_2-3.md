# MiniMax Hailuo 2.3

> **Official API Docs**: https://docs.kie.ai/market/hailuo/2-3-image-to-video-pro
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `hailuo/2-3-image-to-video-standard`, `hailuo/2-3-image-to-video-pro`
> **MCP Tool**: `hailuo_video` with `model` set to either model ID

## Inputs

| Parameter | Type | Notes |
| --- | --- | --- |
| `prompt` | string | Required, max 5000 characters |
| `image_url` | string | Required first-frame image |
| `duration` | string | Required: "6" or "10"; 10 seconds is not supported at 1080P |
| `resolution` | enum | Required: 768P or 1080P |
| `nsfw_checker` | boolean | Optional content filtering |

Hailuo 2.3 is image-to-video only. MiniMax H3 text-to-video, image-to-video, and reference-to-video remain on the same tool with `model: "minimax-h3"`.