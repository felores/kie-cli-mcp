# Kie.ai Endpoints & MCP Tools Mapping

> **Last Updated**: 2027-01-01
> **Purpose**: Track Kie.ai API endpoints and their MCP/CLI tool implementation status.

## Overview

This document maps Kie.ai platform endpoints to the tools exposed by the server. It is maintainer-facing (the end-user tool reference is the generated [TOOLS.md](./TOOLS.md)). Use this to:

- See which Kie.ai endpoints are implemented vs pending
- Track new endpoints worth adding
- Understand the routing and the grouping strategy (multiple models, one unified tool)

The tools below are shared by both surfaces (`@felores/kie-ai-mcp-server` and the `kie-cli` CLI), generated from one registry.

---

## Endpoint routing

Almost every tool talks to the same two Kie.ai "market" endpoints, so the routing is simple:

| Purpose | Endpoint |
|---------|----------|
| Create a task (most tools) | `POST /api/v1/jobs/createTask` |
| Poll a task (most tools) | `GET /api/v1/jobs/recordInfo?taskId=...` |

Exceptions (handled in `packages/core/src/kie-ai-client.ts`):

| Tool | Create | Poll |
|------|--------|------|
| `veo3_generate_video`, `veo3_extend_video`, `veo3_get_1080p_video`, `veo3_get_4k_video` | `POST /api/v1/jobs/createTask` (models `veo-3-1`, `veo/extend`, `veo/get-1080p-video`, `veo/get-4k-video`) | `GET /api/v1/jobs/recordInfo` |
| Legacy tasks stored as `api_type: "veo3"` | `POST /api/v1/veo/generate` (historical) | `GET /api/v1/veo/record-info`, `GET /api/v1/veo/get-1080p-video` |
| `suno_generate_music` | `POST /api/v1/jobs/createTask` with model `ai-music-api/generate` | `GET /api/v1/jobs/recordInfo` |
| `runway_aleph_video` | `POST /api/v1/aleph/generate` | `GET /api/v1/aleph/record-info` |
| `midjourney_generate` | `POST /api/v1/mj/generate` | `GET /api/v1/mj/record-info` |
| `flux_kontext_image` | legacy Flux Kontext route | `GET /api/v1/flux/kontext/record-info` |

Veo 3.1 moved to the unified jobs endpoint on 2026-12-09. `veo3_lite` is the only available tier; `veo3_fast` and `veo3` were retired. Historical tasks stored with `api_type: "veo3"` keep polling the legacy route.

The server only treats `code === 200` in the response body as success (HTTP 200 with `code !== 200` is an application-level failure).

---

## Implementation Status Legend

| Status | Meaning |
|--------|---------|
| ✅ | Implemented |
| 🔄 | Needs update (pricing, parameters, or features changed) |
| ❌ | Not implemented, needs a new tool |
| 📋 | Planned |

---

## Current tools

### Utility
| Tool | Description |
|------|-------------|
| `list_tasks` | List recent tasks (local cache) with status filter |
| `get_task_status` | Check status of a generation task (single poll) |
| `wait_for_task` | Block until a task finishes (polls Kie directly, streams `notifications/progress`); optional callback rendezvous |
| `list_models` | Search source-backed model catalog metadata by capability or text |
| `prepare_media_generation` | Persist a resolved, quoted plan, then request host form approval when supported without provider calls |
| `submit_media_generation` | Submit one approved plan once, with at most four concurrent creates. Clients without form elicitation may pass `approve` equal to `planId` after the user confirms the shown plan in chat |
| `upload_file` | Upload validated Base64 directly or read a CLI local path beneath `KIE_CLI_UPLOAD_ROOTS` |
| `get_upload_url` | Mint bounded temporary HTTP capability URLs when the remote MCP transport is explicitly configured |
| `finalize_upload` | App-only server-side resolution of an opaque `media_id` into a temporary Kie URL |
| `upload_widget` | Open the minimal `ui://kie/upload.html` MCP Apps file picker |
| `seed3d` | Seed3D 3.0 image-to-3D and mesh-to-texture generation |
| `video_upscaler` | Kie Video Upscaler (1080P/2K/4K) and Topaz Video Upscale (1x-4x) |
| `nsfw_moderation` | KIE NSFW Moderation for text, images, and both |

### Image
| Tool | Kie.ai Models | Status |
|------|---------------|--------|
| `nano_banana_image` | Nano Banana 2 / 2 Lite, [Nano Banana 2.1](kie/google_nano-banana-3.md), [Nano Banana 3](kie/google_nano-banana-3.md) (+ layer decomposition, segment, upscale), Nano Banana Pro | ✅ |
| `bytedance_seedream_image` | [Seedream 5 Pro / 5 Flash](kie/seedream_5-pro.md), [Seedream 5.5 and 4.5](kie/seedream_5-5.md), text/edit/layers | ✅ |
| `qwen_image` | [Qwen3 / Pro](kie/qwen3_image.md), [Qwen Image 3.5 and 2.1](kie/qwen_image-3-5.md), text/edit | ✅ |
| `gpt_image` | GPT Image 2.5 Flare / Sunburst, [GPT Image 2.6 Flare / Sunburst / Economy](kie/gpt_image-2-6.md), text/edit | ✅ |
| `flux3_image` | [Flux 3 Klein](kie/flux3_image.md) text-to-image and edit | ✅ |
| `kling_image` | [Kling Image 4.0](kie/kling_image_4-0.md) generation, series, ecommerce and webpage long images | ✅ |
| `minimax_h3_image` | [MiniMax H3 Image](kie/minimax_h3_image.md) text-to-image and edit | ✅ |
| `ideogram_image` | [Ideogram V3, Character, and 4.6 Dev](kie/ideogram_image.md) generation, edit, remix | ✅ |
| `muse_image` | [Muse Image 2.0](kie/muse_image_2_0.md) generation, editing, and combination | ✅ |
| `wan_image` | [Wan 2.7 Image / Image Pro](kie/wan_2-7-image.md), generation/editing/sequential/bboxes | ✅ |
| `flux_kontext_image` | Flux Kontext Pro/Max | ✅ |
| `flux2_image` | Flux 2 Pro/Flex (text/image-to-image) | ✅ |
| `z_image` | Tongyi-MAI Z-Image (photorealistic) | ✅ |
| `topaz_upscale_image` | Topaz Image Upscale (1x-4x) | ✅ |
| `image_upscaler` | [Kie Image Upscaler and Recraft Crisp Upscale](kie/image_upscaler_kie_recraft.md) | ✅ |
| `ideogram_reframe` | Ideogram V3 Reframe (not listed in the current Kie market docs; verify) | 🔄 |
| `recraft_remove_background` | Recraft Remove Background | ✅ |
| `midjourney_generate` | Midjourney (image and video modes) | ✅ |

### Video
| Tool | Kie.ai Models | Status |
|------|---------------|--------|
| `veo3_generate_video` | [Veo 3.1](kie/google_veo3-1.md) `veo-3-1`, `veo3_lite` tier, text/frames/reference-to-video | ✅ |
| `veo3_extend_video` | Veo 3.1 `veo/extend` | ✅ |
| `veo3_get_1080p_video` | Veo 3.1 `veo/get-1080p-video` | ✅ |
| `veo3_get_4k_video` | Veo 3.1 `veo/get-4k-video` | ✅ |
| `bytedance_seedance_video` | Seedance 2.5 (text, frame, or multimodal reference-to-video) | ✅ |
| `runway_aleph_video` | Runway Aleph (video-to-video, discontinued) | ✅ |
| `wan_video` | [Wan 3.0 / Prime](kie/wan_3-0-video.md) multimodal video | ✅ |
| `wan_27_video` | [Wan 2.7 Video](kie/wan_27_video.md) text, image, reference-to-video, video edit | ✅ |
| `wan_animate` | Wan Animate (animation/character replace) | ✅ |
| `happyhorse_video` | [HappyHorse 1.1](kie/happyhorse_1-1.md) | ✅ |
| `happywan_video` | [HappyWan and HappyWan Prime](kie/happywan_video.md) | ✅ |
| `hailuo_video` | [MiniMax H3](kie/minimax-h3.md) and [Hailuo 2.3](kie/hailuo_2-3.md) | ✅ |
| `kling_video` | [Kling 3.0](kie/kling-3.0.md) | ✅ |
| `kling_video_4` | [Kling 4.5 Preview, 4.0, 4.0 Flash](kie/kling_video_4.md) | ✅ |
| `kling_o3_video` | [Kling O3 / 3.0 Omni](kie/kling_o3_video.md) | ✅ |
| `kling_motion_control` | [Kling 3.0 and 2.6 Motion Control](kie/kling_motion_control.md) | ✅ |
| `kling_3_turbo_video` | [Kling 3.0 Turbo](kie/kling_3_turbo_video.md) | ✅ |
| `ltx_video` | [LTX 2.5 Fast and Pro](kie/ltx_video.md) | ✅ |
| `pixverse_video` | [PixVerse V7 and V6 Max](kie/pixverse_video.md) | ✅ |
| `vidu_video` | [Vidu Q4](kie/vidu_video.md) | ✅ |
| `magi_video` | [MAGI-2](kie/magi_video.md) | ✅ |
| `muse_video` | [Muse Video 2.0](kie/muse_video.md) | ✅ |
| `grok_imagine` | Grok Imagine Image 2.0, Grok Imagine video, [Video 1.5 Preview, extend, segment map](kie/grok-imagine-video-1-5.md) | ✅ |
| `infinitalk_lip_sync` | MeiGen-AI InfiniTalk | ✅ |
| `kling_avatar` | Kuaishou Kling AI Avatar | ✅ |
| `longcat_avatar` | [LongCat Avatar 1.6](kie/longcat_avatar.md) | ✅ |
| `volcengine_lip_sync` | [Volcengine video-to-video lip sync](kie/volcengine_lip_sync.md) | ✅ |
| `omnihuman_video` | [OmniHuman 1.5 and 2.0](kie/omnihuman_2-0.md) | ✅ |
| `gemini_omni` | Gemini Omni base and [Flash 1.1/1.2 plus extend](kie/gemini_omni-1-2.md) | ✅ |

### Audio
| Tool | Kie.ai Models | Status |
|------|---------------|--------|
| `suno_generate_music` | [Suno V6 / Mini / Wild / V6_1 / V6_1 Wild](kie/suno_v6.md), MIDI refs, Max Mode | ✅ |
| `suno_music_api` | [Suno Music API operations](kie/suno_music_api.md): extend, cover, vocals, stems, lyrics, MIDI, music video, sounds, speech, mashup, persona, voice | ✅ |
| `elevenlabs_tts` | [ElevenLabs Turbo 2.5, Multilingual v2, V4, V4 Turbo, V3 dialogue](kie/elevenlabs_tts-v4.md) | ✅ |
| `elevenlabs_ttsfx` | ElevenLabs Sound Effects v2 | ✅ |
| `seed_audio` | [Seed Audio 1.5](kie/seed_audio_1-5.md) text-to-audio, video-to-audio, dubbing, separation | ✅ |
| `gemini_tts` | [Gemini TTS](kie/gemini_tts.md) 2.5 Pro, 3.1 Flash, 3.8 Flash, 3.8 Flash Lite | ✅ |
| `nemotron_transcribe` | [Nemotron 3.5 Transcribe](kie/nemotron_transcribe.md) | ✅ |

---

## Endpoints needing implementation

| Endpoint | Provider | Type | Kie.ai URL |
|----------|----------|------|------------|
| ElevenLabs Speech-to-Text | ElevenLabs | Speech-to-Text | https://kie.ai/elevenlabs-speech-to-text |
| Seedance 1.0 Pro Fast | ByteDance | Video | https://kie.ai/seedance-1-0-pro-fast |

Not live yet on Kie.ai: MAGI-2.5 and Wan Animate 2 are marked Coming Soon.

---

## Tool grouping strategy

The server groups related Kie.ai models into unified tools for better UX, using smart parameter detection instead of one tool per model variant:

```text
prompt only                  -> text-to-image / text-to-video
prompt + image_urls          -> edit / image-to-video
image only                   -> upscale / transform
video_url + image_url        -> animation / character replace
```

Examples: `nano_banana_image` (generate/edit plus Nano Banana 3 tasks), `wan_video` (text/keyframe/multimodal/file/link-to-video), `kling_video_4` (Kling 4.5/4.0/4.0 Flash), `suno_music_api` (23 Music API operations).

To add a model: `npm run add-tool -- <name> <category>`, then fill the schema + client method. Add source-backed metadata to `model-catalog.ts`; add a rate-card formula only when every price dimension is officially verified. Both surfaces and [TOOLS.md](./TOOLS.md) (`npm run docs`) pick it up.

---

## API documentation links

| Resource | URL |
|----------|-----|
| Kie.ai Docs Home | https://docs.kie.ai |
| Market API (jobs/createTask) | https://docs.kie.ai/market-api/quickstart |
| Veo 3.1 API | https://docs.kie.ai/veo3-api/quickstart |
| Suno API | https://docs.kie.ai/suno-api/quickstart |
| File Upload Base64 | https://docs.kie.ai/file-upload-api/upload-file-base-64 |
| File Upload URL | https://docs.kie.ai/file-upload-api/upload-file-url |
| File Upload Stream | https://docs.kie.ai/file-upload-api/upload-file-stream |
| Flux Kontext API | https://docs.kie.ai/flux-kontext-api/quickstart |
| Runway API | https://docs.kie.ai/runway-api/quickstart |
| File Upload API | https://docs.kie.ai/file-upload-api/quickstart |

---

## Pricing reference

`packages/core/src/pricing/rate-card.ts` contains only verified credit formulas. Current routes: Nano Banana 2 Lite (4 credits per image), GPT Image 2.5 (6, 10, and 16 credits at 1K, 2K, and 4K per image), Qwen z-image (0.8), Recraft Remove Background (1), Wan 2.7 Image (4.8 standard and 12 Pro, per image), ByteDance Seedance 2.5 without reference video (28, 63, and 158 credits per second at 480p, 720p, and 1080p), and MiniMax H3 reference-to-video at 768p (16 credits per second). All other requests are `unknown`; USD is derived from verified credits at Kie's published $0.005 per credit (source: kie.ai/pricing) and shown labelled as a conversion; unknown prices have no USD. Run `npm run pricing:audit` for read-only coverage and staleness reporting.

Run `npm run pricing:refresh` for a read-only report of the source freshness recorded in `packages/core/src/pricing/evidence-manifest.json`; it does not fetch, scrape, or write. `npm run pricing:refresh -- --apply` is the only mutation boundary. With no proposal file, it reports an explicit no-op. With `--proposals <file>`, it validates every exact-credit proposal has an HTTPS source URL, fingerprint, ISO verification date, route scope, and existing test-file references before recording proposals in that manifest only. It never changes rate-card TypeScript or changes the USD conversion constant.

---

## Changelog

### 2027-01-01
- Integrated the 2026-12-31 Kie.ai market audit. Added 28 tools and updated the existing image, video, and audio tools for the models released since 2026-10-04. See `CHANGELOG.md` for the MCP 5.7.0, CLI 0.15.0, and OpenAI transport 0.12.0 release notes.
- Migrated Veo 3.1 to the unified jobs endpoint: top-level model `veo-3-1`, `veo3_lite` as the only tier, new resolution, duration, and generation type inputs, plus `veo3_extend_video`, `veo3_get_4k_video`, and the jobs-based `veo3_get_1080p_video`.
- Updated Nano Banana, Seedream, GPT Image, Qwen Image, Kling, ElevenLabs TTS, Suno, Gemini Omni, OmniHuman, Hailuo, and Grok Imagine routes.
- Added Flux 3, Kling Image 4.0, MiniMax H3 Image, Ideogram generation, Muse Image, LTX 2.5, PixVerse V7/V6 Max, Vidu Q4, MAGI-2, Muse Video 2.0, HappyWan, LongCat Avatar, Volcengine lip sync, Wan 2.7 Video, Seed Audio 1.5, Gemini TTS, Nemotron 3.5 Transcribe, Suno Music API, Seed3D 3.0, Kie and Topaz video upscalers, Kie and Recraft image upscalers, and KIE NSFW Moderation.
- Older gaps addressed: Kling 4.x, O3, 3.0 Turbo, motion control, Seedream 4.5, Qwen Image 2.1, Nano Banana Pro, Ideogram V3/Character/4.6, Grok Imagine Video 1.5 Preview/extend/segment map, Gemini Omni 1.1/1.2, ElevenLabs V3 dialogue, Hailuo 2.3, Topaz Video Upscaler, Recraft Crisp Upscale.

### 2026-10-04
- Integrated the six requested model families and removed retired provider creation routes and parameters. Added Wan image via the tool scaffold, extended Wan video with Prime, and retained historical status polling and OpenAI compatibility aliases. Wan 2.7 video editing/reference endpoints remain excluded.

### 2026-06-05 (later)
- `wait_for_task` now polls the Kie API directly by default and streams MCP
  `notifications/progress`, so it blocks in one call until the result is ready
  (the callback rendezvous is now an optional fallback). Added it to the Utility
  table, which had been undercounting it.

### 2026-06-05
- Refreshed to the current 28 tools; moved `grok_imagine`, `z_image`,
  `infinitalk_lip_sync` and `kling_avatar` from "needing implementation" to
  implemented; removed the retired `sora_video` and the old `openai_4o_image`
  (now `gpt_image`).
- Added the "Endpoint routing" section (most tools use `/jobs/createTask` +
  `/jobs/recordInfo`; veo3 and suno are the exceptions).

### 2025-12-06
- Initial document creation and endpoint mapping.
