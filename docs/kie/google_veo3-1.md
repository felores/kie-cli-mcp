# Google Veo 3.1 - Video Generation, Extend, and Upgrades

> **Official API Docs**: https://docs.kie.ai/veo3-api/generate-veo-3-video
> **Endpoint**: `POST /api/v1/jobs/createTask`
> **Model IDs**: `veo-3-1`, `veo/extend`, `veo/get-1080p-video`, `veo/get-4k-video`
> **MCP Tools**: `veo3_generate_video`, `veo3_extend_video`, `veo3_get_1080p_video`, `veo3_get_4k_video`

## Overview

Veo 3.1 moved from `/api/v1/veo/generate` to the unified `/api/v1/jobs/createTask` route with top-level model `veo-3-1`. The tier is selected with `input.model`: `veo3_lite` is the default and the only available tier since 2026-12-09; `veo3_fast` and `veo3` were retired.

## Generate inputs

| Parameter | Type | Notes |
| --- | --- | --- |
| `prompt` | string | Required, max 2000 characters |
| `imageUrls` | string[] | 1-2 images for first/last frames; 1-3 reference images for REFERENCE_2_VIDEO |
| `model` | enum | `veo3_lite` |
| `generationType` | enum | TEXT_2_VIDEO, FIRST_AND_LAST_FRAMES_2_VIDEO, REFERENCE_2_VIDEO. Inferred from imageUrls when omitted |
| `aspectRatio` | enum | 16:9 (default), 9:16, Auto |
| `resolution` | enum | 720p (default), 1080p, 4k |
| `duration` | 4, 6, 8 | Default 8. REFERENCE_2_VIDEO supports 8 seconds only |
| `watermark` | string | Optional, max 100 characters |
| `enableTranslation` | boolean | Translate the prompt to English |
| `callBackUrl` | string | Optional callback URL |

REFERENCE_2_VIDEO takes 1-3 reference images and only generates 8 seconds.

## Extend and upgrades

- Extend: model `veo/extend`, input `task_id`, `prompt`, `model` (`lite`), optional `seeds` and `watermark`.
- 1080P upgrade: model `veo/get-1080p-video`, input `taskId` and optional `index`.
- 4K upgrade: model `veo/get-4k-video`, input `taskId` and optional `index`.
- Upgrade and extension tasks return a new task_id and poll through `/api/v1/jobs/recordInfo`.