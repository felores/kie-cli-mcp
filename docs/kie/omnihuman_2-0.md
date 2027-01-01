# ByteDance OmniHuman 2.0

> **Official API Docs**: https://docs.kie.ai/market/omnihuman-2-0
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model ID**: `omnihuman-2-0`
> **MCP Tool**: `omnihuman_video` with `version: "2-0"`

## Inputs

| Parameter | Type | Notes |
| --- | --- | --- |
| `image_urls` | string[] | Required, exactly one image URL |
| `audio_url` | string | Required; audio 4-300 seconds |
| `prompt` | string | Optional, max 300 characters; Chinese, English, Japanese, Korean, Spanish, Indonesian |
| `enable_watermark` | boolean | Default true |

OmniHuman 2.0 outputs 720P video and bills 14 credits per second. The model uses `image_urls` (array), not the OmniHuman 1.5 `image_url` field.