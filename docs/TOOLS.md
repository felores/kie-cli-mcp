# Kie.ai Tool Reference

> Generated from the tool registry. Do not edit by hand, run `npm run docs` to regenerate.

Every tool below is available in both the MCP server and the `kie-cli` CLI. Parameters are derived from each tool's schema, so this list always matches the code.

## Contents

- **Image:** [bytedance_seedream_image](#bytedance_seedream_image), [flux_kontext_image](#flux_kontext_image), [flux2_image](#flux2_image), [flux3_image](#flux3_image), [gpt_image](#gpt_image), [ideogram_image](#ideogram_image), [ideogram_reframe](#ideogram_reframe), [image_upscaler](#image_upscaler), [kling_image](#kling_image), [midjourney_generate](#midjourney_generate), [minimax_h3_image](#minimax_h3_image), [muse_image](#muse_image), [nano_banana_image](#nano_banana_image), [qwen_image](#qwen_image), [recraft_remove_background](#recraft_remove_background), [topaz_upscale_image](#topaz_upscale_image), [wan_image](#wan_image), [z_image](#z_image)
- **Video:** [bytedance_seedance_video](#bytedance_seedance_video), [gemini_omni](#gemini_omni), [grok_imagine](#grok_imagine), [hailuo_video](#hailuo_video), [happyhorse_video](#happyhorse_video), [happywan_video](#happywan_video), [infinitalk_lip_sync](#infinitalk_lip_sync), [kling_3_turbo_video](#kling_3_turbo_video), [kling_avatar](#kling_avatar), [kling_motion_control](#kling_motion_control), [kling_o3_video](#kling_o3_video), [kling_video](#kling_video), [kling_video_4](#kling_video_4), [longcat_avatar](#longcat_avatar), [ltx_video](#ltx_video), [magi_video](#magi_video), [muse_video](#muse_video), [omnihuman_video](#omnihuman_video), [pixverse_video](#pixverse_video), [runway_aleph_video](#runway_aleph_video), [veo3_extend_video](#veo3_extend_video), [veo3_generate_video](#veo3_generate_video), [veo3_get_1080p_video](#veo3_get_1080p_video), [veo3_get_4k_video](#veo3_get_4k_video), [vidu_video](#vidu_video), [volcengine_lip_sync](#volcengine_lip_sync), [wan_27_video](#wan_27_video), [wan_animate](#wan_animate), [wan_video](#wan_video)
- **Audio:** [elevenlabs_tts](#elevenlabs_tts), [elevenlabs_ttsfx](#elevenlabs_ttsfx), [gemini_tts](#gemini_tts), [nemotron_transcribe](#nemotron_transcribe), [seed_audio](#seed_audio), [suno_generate_music](#suno_generate_music), [suno_music_api](#suno_music_api)
- **Utility:** [finalize_upload](#finalize_upload), [get_task_status](#get_task_status), [get_upload_url](#get_upload_url), [list_models](#list_models), [list_tasks](#list_tasks), [nsfw_moderation](#nsfw_moderation), [prepare_media_generation](#prepare_media_generation), [seed3d](#seed3d), [submit_media_generation](#submit_media_generation), [upload_file](#upload_file), [upload_widget](#upload_widget), [video_upscaler](#video_upscaler), [wait_for_task](#wait_for_task)

---

## Image tools

### bytedance_seedream_image

Generate, edit, or decompose images into layers with Seedream 5 Pro, 5 Flash, 5.5, or 4.5. image_urls selects editing; image_url selects layer decomposition (5 Pro, 5 Flash, 5.5).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `version` | `5-pro` / `5-flash` / `5-5` / `4-5` | no | Seedream 5 Pro, 5 Flash, 5.5, or 4.5 (default: `"5-pro"`) |
| `operation` | `generate` / `layer-decomposition` | no | Defaults to layer-decomposition with image_url, otherwise generate/edit |
| `prompt` | string | no | 3-5000 characters for generation/editing; optional for layer decomposition |
| `image_urls` | array | no | Reference images for editing: up to 10 on Seedream 5 models, up to 14 on Seedream 4.5 |
| `image_url` | string | no | Single source image for layer decomposition; cannot be combined with image_urls |
| `aspect_ratio` | `1:1` / `4:3` / `3:4` / `16:9` / `9:16` / `2:3` / `3:2` / `21:9` | no | Generation/edit aspect ratio, default 1:1 |
| `quality` | `basic` / `high` | no | Pro generation/edit only: basic = 1K, high = 2K |
| `size` | `auto` / `1K` / `1.5K` / `2K` / `3K` | no | Seedream 5.5 output size 1K/1.5K/2K/3K; Flash 1K/1.5K/2K; layer decomposition accept auto; 3K is 5.5 only |
| `background` | `auto` / `transparent` / `opaque` | no | Seedream 5.5 only: output background mode |
| `max_images` | integer | no | Seedream 5.5 layer decomposition only: maximum output images including the base image (default 30) |
| `text_recognition` | boolean | no | Seedream 5.5 layer decomposition only: recognize text in layers |
| `output_format` | `png` / `jpeg` | no | Generation default png; layer base image default jpeg, separated layers are PNG |
| `nsfw_checker` | boolean | no | Generation/edit content filtering; unavailable for layer decomposition |
| `callBackUrl` | string | no | Optional callback URL, with KIE_AI_CALLBACK_URL fallback |

### flux_kontext_image

Generate or edit images using Flux Kontext AI models (unified tool for text-to-image generation and image editing)

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing the desired image or edit (max 5000 characters, English recommended) |
| `enableTranslation` | boolean | no | Automatically translate non-English prompts to English (default: `true`) |
| `uploadCn` | boolean | no | Route uploads via China servers for better performance in Asia (default: `false`) |
| `inputImage` | string | no | Input image URL for editing mode (required for image editing, omit for text-to-image generation) |
| `aspectRatio` | `21:9` / `16:9` / `4:3` / `1:1` / `3:4` / `9:16` | no | Output image aspect ratio (default: 16:9) (default: `"16:9"`) |
| `outputFormat` | `jpeg` / `png` | no | Output image format (default: `"jpeg"`) |
| `promptUpsampling` | boolean | no | Enable prompt enhancement for better results (may increase processing time) (default: `false`) |
| `model` | `flux-kontext-pro` / `flux-kontext-max` | no | Model version to use for generation (default: `"flux-kontext-pro"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |
| `safetyTolerance` | integer | no | Content moderation level (0-6 for generation, 0-2 for editing) (default: `6`) |
| `watermark` | string | no | Watermark identifier to add to the generated image |

### flux2_image

Generate and edit images using Black Forest Labs' Flux 2 models (Pro/Flex) with multi-reference consistency, photoreal detail, and accurate text rendering

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing the desired image (3-5000 characters) |
| `input_urls` | array | no | Reference images for image-to-image mode (1-8 URLs). Omit for text-to-image mode. |
| `aspect_ratio` | `1:1` / `4:3` / `3:4` / `16:9` / `9:16` / `3:2` / `2:3` / `auto` | no | Aspect ratio for the generated image. 'auto' only valid with input_urls. (default: `"1:1"`) |
| `resolution` | `1K` / `2K` | no | Output resolution. (default: `"1K"`) |
| `model_type` | `pro` / `flex` | no | Model variant: 'pro' for fast reliable results, 'flex' for more control and fine-tuning. (default: `"pro"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### flux3_image

Generate and edit images with FLUX 3 Klein. image_urls selects the edit model; supports custom width/height, 1K-4K, PNG/JPEG/WebP and up to 4 images

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt or edit instruction, 1-5000 characters |
| `image_urls` | array | no | Up to 10 input image URLs for edit mode; omit for text-to-image |
| `aspect_ratio` | `1:1` / `4:3` / `3:4` / `3:2` / `2:3` / `16:9` / `9:16` / `21:9` / `9:21` / `auto` | no | Output aspect ratio; auto is only valid in edit mode and matches the first input image |
| `resolution` | `1K` / `2K` / `4K` | no | Output resolution tier, default 1K |
| `width` | integer | no | Custom output width in pixels, 256-4096; must be sent together with height |
| `height` | integer | no | Custom output height in pixels, 256-4096; must be sent together with width |
| `output_format` | `png` / `jpeg` / `webp` | no | Output image format, default png |
| `num_images` | integer | no | Number of images to generate, 1-4, default 1 |
| `seed` | integer | no | Random seed, 0-2147483647 |
| `enhance_prompt` | boolean | no | Rewrite the prompt into a fuller description, default true |
| `nsfw_checker` | boolean | no | Enable content filtering, default false |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if omitted) |

### gpt_image

Generate and edit images using GPT Image 2.5 or 2.6 (Flare, Sunburst, or 2.6 Economy) with up to 16 references, 1K/2K/4K output, background control, and 2.6 animation, compression, and SVG options. The old `gpt_image_2` name is retired.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `version` | `2.5` / `2.6` | no | GPT Image version: 2.5 (default) or 2.6 (default: `"2.5"`) |
| `model` | `flare` / `sunburst` / `economy` | no | Variant: flare (default), sunburst, or economy (2.6 only) (default: `"flare"`) |
| `prompt` | string | yes | Text prompt describing the desired image (max 20000 characters) |
| `input_urls` | array | no | Array of up to 16 image URLs for image-to-image mode. Omit for text-to-image. |
| `aspect_ratio` | `auto` / `1:1` / `3:2` / `2:3` / `4:3` / `3:4` / `5:4` / `4:5` / `16:9` / `9:16` / `2:1` / `1:2` / `21:9` / `9:21` / `3:1` / `1:3` / `27:16` / `16:27` / `9:8` / `8:9` | no | Image aspect ratio (default: `"auto"`) |
| `resolution` | `1K` / `2K` / `4K` | no | Output resolution (default 1K for 2.5 and 2.6 Flare/Sunburst) |
| `background` | `transparent` / `opaque` / `auto` | no | Image background |
| `quality` | `low` / `medium` / `high` / `xhigh` / `max` / `auto` | no | GPT Image 2.6 flare/sunburst only: image quality |
| `output_format` | `png` / `jpeg` / `webp` / `gif` / `svg` | no | GPT Image 2.6 output format |
| `complexity` | `low` / `medium` / `high` | no | GPT Image 2.6 flare/sunburst only: planning complexity |
| `moderation` | `auto` / `low` | no | GPT Image 2.6 flare/sunburst only: audit intensity |
| `output_compression` | integer | no | GPT Image 2.6 flare/sunburst only: JPEG/WEBP compression |
| `size` | string | no | GPT Image 2.6 flare/sunburst only: requested size |
| `frame_count` | any | no | GPT Image 2.6 only: animation frame count |
| `frame_duration_ms` | integer | no | GPT Image 2.6 only: frame duration in milliseconds |
| `svg` | object | no | GPT Image 2.6 flare/sunburst only: SVG output options |
| `mask_url` | string | no | GPT Image 2.6 flare/sunburst image-to-image only: redraw mask URL |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### ideogram_image

Generate, edit or remix images with Ideogram v3, Character or v4.6. Routes model and operation to the matching Ideogram endpoint with per-route field validation

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `v3` / `character` / `v4.6` | no | Ideogram model family, default v3 (default: `"v3"`) |
| `operation` | `generate` / `edit` / `remix` | no | Operation, default generate; v4.6 does not support remix (default: `"generate"`) |
| `prompt` | string | yes | Text prompt or edit instruction, 1-5000 characters |
| `image_url` | string | no | Source image URL for edit and remix operations |
| `mask_url` | string | no | Mask image URL for v3 edit and character edit |
| `reference_image_urls` | array | no | Character reference image URLs: required for character operations (1 image); optional 0-4 references for v4.6 edit |
| `image_size` | any | no | Output size: preset name, auto or custom for v4.6, or a custom {width, height} object |
| `custom_image_size` | object | no | Custom output size for v4.6, mapped to image_size {width, height} |
| `rendering_speed` | `TURBO` / `BALANCED` / `QUALITY` | no | Rendering speed for v3 and character, default BALANCED |
| `style` | `AUTO` / `GENERAL` / `REALISTIC` / `DESIGN` / `FICTION` | no | Style: v3 allows AUTO, GENERAL, REALISTIC, DESIGN; character allows AUTO, REALISTIC, FICTION |
| `expand_prompt` | boolean | no | MagicPrompt expansion for v3 and character, default true |
| `enable_prompt_expansion` | boolean | no | Prompt expansion for v4.6 generate only, default true |
| `num_images` | `1` / `2` / `3` / `4` | no | Number of images as a string, 1-4, default 1 |
| `seed` | integer | no | Random seed, 0-2147483647 |
| `negative_prompt` | string | no | Negative prompt, max 5000 characters (500 for character remix) |
| `strength` | number | no | Remix strength 0.01-1 (provider default 0.8); character remix accepts 0.1-1 |
| `image_urls` | array | no | Style reference images for character-remix only |
| `reference_mask_urls` | string | no | Mask URL applied to character references (character-remix only) |
| `nsfw_checker` | boolean | no | Optional content filter flag |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if omitted) |

### ideogram_reframe

Reframe images to different aspect ratios and sizes using Ideogram V3 Reframe model

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `image_url` | string | yes | URL of image to reframe (JPEG, PNG, WEBP, max 10MB) |
| `image_size` | `square` / `square_hd` / `portrait_4_3` / `portrait_16_9` / `landscape_4_3` / `landscape_16_9` | no | Output size for the reframed image (default: `"square_hd"`) |
| `rendering_speed` | `TURBO` / `BALANCED` / `QUALITY` | no | Rendering speed for generation (default: `"BALANCED"`) |
| `style` | `AUTO` / `GENERAL` / `REALISTIC` / `DESIGN` | no | Style type for generation (default: `"AUTO"`) |
| `num_images` | `1` / `2` / `3` / `4` | no | Number of images to generate (default: `"1"`) |
| `seed` | integer | no | Seed for reproducible results (default: `0`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### image_upscaler

Upscale images with Kie Image Upscaler (1x/2x/4x/8x, text-preserving) or Recraft Crisp Upscale (crisp resolution enhancement)

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `kie` / `recraft` | no | Upscaler backend: "kie" (kie/image-upscale, default) supports upscale_factor 1/2/4/8; "recraft" (recraft/crisp-upscale) is fixed-scale crisp enhancement and accepts nsfw_checker. (default: `"kie"`) |
| `image_url` | string | yes | Required. Publicly downloadable HTTP(S) image URL. Kie supports JPG, PNG, WEBP and GIF (first frame) up to 20 MB. Recraft supports JPG, PNG and WEBP up to 10 MB. |
| `upscale_factor` | `1` / `2` / `4` / `8` | no | Kie only. Multiplies width and height while keeping aspect ratio: "1" (same-size quality enhancement), "2" (default), "4" or "8". Output must stay within 67 MP and 16,384 px per side. |
| `nsfw_checker` | boolean | no | Recraft only. Provider NSFW filter setting. Defaults to true in the Recraft playground. |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided). |

### kling_image

Generate images with Kling Image 4.0. skill routes to the long-image model (ecommerce/webpage); otherwise uses kling-4-0/image with reference images, elements, default or series mode

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt, max 20000 characters |
| `skill` | `ecommerce` / `webpage` | no | Long-image skill; when present routes to kling-4-0/long-image instead of kling-4-0/image |
| `image_urls` | array | no | Reference image URLs: 1-3 product images for ecommerce long-image, up to 10 for kling-4-0/image |
| `style_image` | string | no | Style reference image for skill webpage, referenced as @style |
| `subject_image` | string | no | Subject reference image for skill webpage, referenced as @subject |
| `length` | `short` / `medium` / `long` | no | Ecommerce long-image page length, default medium |
| `elements` | array | no | Subjects created for this task only, referenced as @name; for kling-4-0/image |
| `mode` | `default` / `series` | no | Generation mode for kling-4-0/image, default default; series generates a coherent set |
| `resolution` | `1k` / `2k` / `4k` / `8k` | no | Output resolution: 1k or 2k for long-image; 2k, 4k or 8k for kling-4-0/image |
| `aspect_ratio` | `auto` / `9:16` / `2:3` / `3:4` / `1:1` / `4:3` / `3:2` / `16:9` / `21:9` | no | Output aspect ratio for kling-4-0/image, default auto |
| `count` | integer | no | Image count for kling-4-0/image: 1-9 for default mode (default 1), required 2-10 for series mode |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if omitted) |

### midjourney_generate

Generate images and videos using Midjourney AI models (unified tool for text-to-image, image-to-image, style reference, omni reference, and video generation)

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing the desired image or video (max 2000 characters) |
| `fileUrl` | string | no | Single image URL for image-to-image or video generation (legacy - use fileUrls instead) |
| `fileUrls` | array | no | Array of image URLs for image-to-image or video generation (recommended) |
| `taskType` | `mj_txt2img` / `mj_img2img` / `mj_style_reference` / `mj_omni_reference` / `mj_video` / `mj_video_hd` | no | Task type for generation mode (auto-detected if not provided) |
| `aspectRatio` | `1:1` / `9:16` / `16:9` / `4:3` / `3:4` / `21:9` / `2:3` / `3:2` | no | Output aspect ratio (default: `"1:1"`) |
| `processMode` | `relax` / `fast` | no |  (default: `"relax"`) |
| `weird` | integer | no |  |
| `raw` | boolean | no |  (default: `false`) |
| `seed` | integer | no |  |
| `stylize` | integer | no |  |
| `quality` | number | no |  |
| `chaos` | integer | no |  |
| `repeat` | integer | no |  |
| `stop` | integer | no |  |
| `motion` | number | no | Motion level for video generation (required for video mode) |
| `videoBatchSize` | integer | no | Number of videos to generate (video mode only) |
| `high_definition_video` | boolean | no | Use high definition video generation instead of standard definition (default: `false`) |
| `ow` | string | no | Omni intensity parameter for omni reference tasks (1-1000) |
| `sref` | string | no |  |
| `version` | string | no | Midjourney model version |
| `speed` | `relax` / `fast` / `turbo` | no | Generation speed (not required for video/omni tasks) |
| `variety` | integer | no | Controls diversity of generated results (0-100, increment by 5) |
| `stylization` | integer | no | Artistic style intensity (0-1000, suggested multiple of 50) |
| `weirdness` | integer | no | Creativity and uniqueness level (0-3000, suggested multiple of 100) |
| `enableTranslation` | boolean | no | Auto-translate non-English prompts to English |
| `waterMark` | string | no | Watermark identifier |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### minimax_h3_image

Generate and edit images with MiniMax H3. image_urls selects minimax-h3/image-edit; supports aspect ratios, 1K-4K tiers, custom width/height, prompt expansion and PNG/JPEG

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt or edit instruction, 1-5000 characters |
| `image_urls` | array | no | 1-16 reference image URLs; when present routes to minimax-h3/image-edit |
| `aspect_ratio` | `auto` / `1:1` / `5:4` / `4:3` / `3:2` / `16:9` / `21:9` / `4:5` / `3:4` / `2:3` / `9:16` | no | Output aspect ratio, default auto; do not combine with width and height |
| `resolution` | `1K` / `2K` / `4K` | no | Output size tier, default 2K; do not combine with width and height |
| `width` | integer | no | Custom output width 1-8192; must be sent together with height and not with aspect_ratio or resolution |
| `height` | integer | no | Custom output height 1-8192; must be sent together with width and not with aspect_ratio or resolution |
| `expand_prompt` | boolean | no | Rewrite the prompt into English before generating, default true |
| `output_format` | `png` / `jpeg` | no | Output image format, default png |
| `seed` | integer | no | Random seed, 0-2147483647 |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if omitted) |

### muse_image

Generate, edit or combine images with Muse Image 2.0. Sends one of prompt, prompt with reference images, or up to 10 images referenced as @Image1; controls aspect ratio, resolution or exact WxH

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | What to make or change, 1-32000 characters; reference images as @Image1, @Image2 in array order |
| `images` | array | no | Up to 10 reference image URLs; omit for text-to-image |
| `aspect_ratio` | `auto` / `1:1` / `2:3` / `3:2` / `3:4` / `4:3` / `4:5` / `5:4` / `9:16` / `16:9` / `21:9` / `1:4` / `4:1` | no | Output aspect ratio, default auto; ignored when image_size is set |
| `resolution` | `1K` / `2K` | no | Detail level, default 1K; only applies with a specific aspect_ratio and is ignored when image_size is set |
| `image_size` | string | no | Exact output size as WxH, for example 1280x720; takes priority over aspect_ratio and resolution |
| `output_format` | `webp` / `png` / `jpeg` | no | Output image format, default webp |
| `nsfw_checker` | boolean | no | Optional content filter flag; the Playground defaults to true |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if omitted) |

### nano_banana_image

Generate and edit images with Nano Banana 2, 2 Lite, 2.1, 3, or Pro. Nano Banana 3 adds 8K, masks, video references, and the layer-decomposition, segment, and upscale operations.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `operation` | `generate` / `layer-decomposition` / `segment` / `upscale` | no | Operation: generate/edit images with a Nano Banana model, or run a Nano Banana 3 layer-decomposition, segment, or upscale task (default: `"generate"`) |
| `model` | `nano-banana-2` / `nano-banana-2-lite` / `nano-banana-2-1` / `nano-banana-3` / `nano-banana-pro` | no | Nano Banana model: nano-banana-2 (4K, 14 references), nano-banana-2-lite (1K, 10 references), nano-banana-2-1 (4K, 10 references), nano-banana-3 (8K, 14 references, masks and video references), or nano-banana-pro (4K, 8 references) (default: `"nano-banana-2"`) |
| `prompt` | string | no | Text prompt for image generation or editing (max 5000 chars in this schema; the provider accepts up to 20000) |
| `image_input` | array | no | Array of reference image URLs for editing (up to 14 on Nano Banana 2 and 3, 10 on 2 Lite and 2.1, 8 on Pro) |
| `image_url` | string | no | Source image URL for layer-decomposition, segment, and upscale operations, or mask editing source |
| `mask_url` | string | no | Nano Banana 3 mask PNG URL with white as the editable area. Requires image_input and aspect_ratio auto |
| `video_url` | string | no | Nano Banana 3 public YouTube or MP4/MOV/WebM video reference URL (max 100 MB and 10 minutes) |
| `background` | `auto` / `transparent` / `opaque` | no | Nano Banana 3 only: output background mode |
| `output_format` | `auto` / `png` / `jpeg` / `jpg` / `webp` | no | Output format for generate/edit modes. auto is Nano Banana 3 only; other models accept png or jpg (default: `"png"`) |
| `aspect_ratio` | `1:1` / `1:4` / `1:8` / `2:3` / `3:2` / `3:4` / `4:1` / `4:3` / `4:5` / `5:4` / `8:1` / `9:16` / `16:9` / `21:9` / `auto` | no | Aspect ratio for generate/edit modes. Defaults to 1:1 for Nano Banana 2 family and auto for Nano Banana 3; layer-decomposition accepts the same values plus auto |
| `resolution` | `1K` / `2K` / `4K` / `8K` | no | Output resolution: 1K, 2K, or 4K (2 Lite is 1K only); Nano Banana 3 adds 8K. Upscale accepts 2K, 4K, or 8K |
| `google_search` | boolean | no | Enable Google Search grounding for factual image generation (Nano Banana 2 and 2 Lite) |
| `layer_prompts` | array | no | Nano Banana 3 layer decomposition: 3-6 layer descriptions; the first describes the background |
| `num_layers` | `3` / `4` / `5` / `6` / `auto` | no | Nano Banana 3 layer decomposition: number of layers including the background; auto or equal to layer_prompts length |
| `objects` | array | no | Nano Banana 3 segment: objects to cut out, 1-6 items of up to 200 characters each |
| `marked_image_url` | string | no | Nano Banana 3 segment: copy of the image with the target object marked |
| `placement` | `original` / `centered` | no | Nano Banana 3 segment: output placement |
| `callBackUrl` | string | no | Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided) |

### qwen_image

Generate and edit images with Qwen3 / Qwen3 Pro, Qwen Image 3.5, or Qwen Image 2.1. image_urls selects editing. Qwen3 and 3.5 accept up to 10 references on 3.5; 2.1 adds masks and transparency.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `qwen3` / `qwen3-pro` / `qwen3-5` / `qwen2-1` | no | Qwen image model: qwen3 (default), qwen3-pro, qwen3-5 (Qwen Image 3.5), or qwen2-1 (Qwen Image 2.1) (default: `"qwen3"`) |
| `prompt` | string | yes | Positive prompt, up to 5000 characters |
| `image_urls` | array | no | Reference image URLs; omit for text-to-image. Up to 3 on qwen3/qwen3-pro, up to 10 on qwen3-5 and qwen2-1 |
| `mask_url` | string | no | Qwen Image 2.1 only: optional inpainting mask URL |
| `resolution` | `1K` / `2K` | no | Output resolution (default: `"1K"`) |
| `image_size` | `1:1` / `3:2` / `2:3` / `4:3` / `3:4` / `16:9` / `9:16` / `21:9` / `9:21` / `auto` | no | Output aspect ratio (sent as aspect_ratio on qwen2-1). qwen3/qwen3-pro accept 8 preset ratios; qwen3-5 adds auto; qwen2-1 adds 9:21 and auto (default: `"16:9"`) |
| `width` | integer | no | Qwen Image 3.5 only: custom width with height, area 512x512 to 2048x2048 |
| `height` | integer | no | Qwen Image 3.5 only: custom height, set together with width |
| `n` | integer | no | Qwen Image 3.5 only: number of images to generate, 1-6 |
| `output_format` | `png` / `jpeg` / `webp` | no | Image format for qwen3/qwen3-pro (png, jpeg) and qwen2-1 (png, webp, jpeg) |
| `prompt_extend` | boolean | no | Enable intelligent prompt rewriting (default: `true`) |
| `prompt_extend_mode` | `agent` / `direct` | no | Qwen Image 3.5 only: prompt rewriting method |
| `enable_thinking` | boolean | no | Qwen Image 3.5 only: think during prompt rewriting |
| `consistent_edit` | boolean | no | Qwen Image 3.5 image-to-image only: keep edits consistent with the first reference |
| `force_rgba` | boolean | no | Qwen Image 3.5 only: force RGBA output; cannot combine with consistent_edit |
| `watermark` | boolean | no | Qwen Image 3.5 only: add a visible watermark |
| `background` | `opaque` / `transparent` | no | Qwen Image 2.1 only: background type |
| `enhance_prompt` | boolean | no | Qwen Image 2.1 only: rewrite the prompt |
| `nsfw_checker` | boolean | no | Enable content filtering |
| `negative_prompt` | string | no | qwen3/qwen3-pro only: negative prompt |
| `seed` | integer | no | Random seed |
| `callBackUrl` | string | no | Optional callback URL, with KIE_AI_CALLBACK_URL fallback |

### recraft_remove_background

Remove backgrounds from images using Recraft AI background removal model

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `image` | string | yes | URL of image to remove background from (PNG, JPG, WEBP, max 5MB, 16MP, 4096px max, 256px min) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### topaz_upscale_image

Upscale and enhance images using Topaz Labs AI upscaler. Increases resolution with high-fidelity detail restoration, natural texture reconstruction, and improved clarity. Supports 1x, 2x, and 4x upscaling (max output 20,000px per side). Pricing: 10 credits (≤2K), 20 credits (4K), 40 credits (8K).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `image_url` | string | yes | URL of image to upscale (JPEG, PNG, WEBP, max 10MB) |
| `upscale_factor` | `1` / `2` / `4` | no | Upscale factor: 1x (enhance only), 2x (default), or 4x. Max output dimension is 20,000px. (default: `"2"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### wan_image

Generate and edit images using Wan 2.7 Image or Image Pro, with up to 9 references, sequential output, color palettes, and bounding-box editing.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `wan/2-7-image` / `wan/2-7-image-pro` | no | Wan 2.7 Image standard or Pro (default: `"wan/2-7-image"`) |
| `prompt` | string | yes | Image generation/editing prompt, up to 5000 characters |
| `input_urls` | array | no | Up to 9 input images; omit for text-to-image |
| `aspect_ratio` | `1:1` / `16:9` / `4:3` / `21:9` / `3:4` / `9:16` / `8:1` / `1:8` | no | Output ratio for text-to-image only |
| `enable_sequential` | boolean | no | Enable group/sequential image generation (default: `false`) |
| `n` | integer | no | 1-4 in standard mode, 1-12 in sequential mode; default 4 or 12 respectively |
| `resolution` | `1K` / `2K` / `4K` | no | Output resolution; Pro 4K is only available for non-sequential text-to-image (default: `"2K"`) |
| `thinking_mode` | boolean | no | Available only for non-sequential text-to-image |
| `color_palette` | array | no | 3-10 colors with xx.xx% ratios; non-sequential mode only |
| `bbox_list` | array | no | Editing boxes, one list per input image, up to two [x1,y1,x2,y2] boxes per image |
| `watermark` | boolean | no | Add a watermark |
| `seed` | integer | no | Random seed |
| `nsfw_checker` | boolean | no | Enable content filtering |
| `callBackUrl` | string | no | Optional callback URL, with KIE_AI_CALLBACK_URL fallback |

### z_image

Generate photorealistic images using Tongyi-MAI Z-Image model. Ultra-fast Turbo performance, accurate bilingual text rendering (Chinese/English), and strong semantic understanding.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing the desired image (max 5000 characters). Supports bilingual prompts. |
| `aspect_ratio` | `1:1` / `4:3` / `3:4` / `16:9` / `9:16` | no | Aspect ratio for the generated image (default: `"1:1"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

## Video tools

### bytedance_seedance_video

Generate videos with ByteDance Seedance 2.5 using text, experimental semantic task continuation, first/last frames, or multimodal image/video/audio references.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt for video generation |
| `extension_task_id` | string | no | Experimental: previous Seedance task ID used as semantic continuation context; does not guarantee frame-to-frame continuity |
| `first_frame_url` | string | no | URL of the first-frame image for image-to-video |
| `last_frame_url` | string | no | URL of the last-frame image; requires first_frame_url |
| `reference_image_urls` | array | no | Reference image URLs for multimodal reference-to-video |
| `reference_video_urls` | array | no | Reference video URLs for multimodal reference-to-video |
| `reference_audio_urls` | array | no | Reference audio URLs for multimodal reference-to-video |
| `return_last_frame` | boolean | no | Return the generated last frame when requested |
| `generate_audio` | boolean | no | Generate audio for the video when requested |
| `resolution` | string | no | Output resolution (the official example uses 720p) |
| `aspect_ratio` | string | no | Aspect ratio of the generated video |
| `duration` | integer | no | Video duration in seconds (the official example uses 15) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### gemini_omni

Create Gemini Omni videos with the base model or Flash 1.1/1.2, extend a Flash 1.2 video, or create reusable Omni characters and voices from multimodal inputs.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `operation` | `video` / `character` / `audio` / `extend` | no | Operation: video (default), extend a 1.2 Flash video, create a character, or create an audio voice (default: `"video"`) |
| `model` | `gemini-omni-video` / `google/gemini-omni-flash-1-1` / `google/gemini-omni-flash-1-2` | no | Video model: gemini-omni-video (base, default), google/gemini-omni-flash-1-1, or google/gemini-omni-flash-1-2 (default: `"gemini-omni-video"`) |
| `task_id` | string | no | extend operation only: source task ID of a successful 1.2 Flash video |
| `prompt` | string | no |  |
| `image_urls` | array | no |  |
| `first_frame_url` | string | no | Flash 1.1 and 1.2 only: first frame image URL |
| `last_frame_url` | string | no | Flash 1.1 and 1.2 only: last frame image URL, requires first_frame_url |
| `audio_ids` | array | no |  |
| `video_list` | array | no | Optional input video: an object {url,start,ends} for base/1.1 or a URL string for Flash 1.2 video edit |
| `character_ids` | array | no |  |
| `duration` | any | no | Video duration. Base/1.1 use 4/6/8/10 strings; Flash 1.2 uses an integer 3-15 (3-10 with first and last frames) and omits it for video edit; extend uses 3-10 seconds |
| `aspect_ratio` | `16:9` / `9:16` / `auto` | no |  |
| `resolution` | `360p` / `720p` / `1080p` / `4k` | no | 720p (default), 1080p, or 4k; 360p is Flash-only |
| `seed` | integer | no | Base and Flash 1.1 random seed |
| `seeds` | integer | no | Flash 1.2 random seed, 10000-99999 |
| `character_name` | string | no |  |
| `descriptions` | string | no |  |
| `audio_id` | string | no |  |
| `name` | string | no |  |
| `voice_description` | string | no |  |
| `example_dialogue` | string | no |  |
| `callBackUrl` | string | no |  |

### grok_imagine

Generate images and videos with xAI Grok Imagine: Image 2.0 text-to-image, image-to-image, and segment-map; video text/image-to-video, upscale, extend, and Video 1.5 Preview. Supports synchronized audio with video.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | no | Text prompt describing the desired content (required for text modes, optional for image-to-video) |
| `image_urls` | array | no | Reference image URLs. image-to-video accepts exactly one; image-to-image accepts one to five; video 1.5 Preview accepts up to seven |
| `image_url` | string | no | segment-map: source image URL |
| `task_id` | string | no | Task ID from a previous Grok generation (for upscale or image-to-video from generated image) |
| `index` | integer | no | Image index from task_id (0-5, Grok generates 6 images per task) |
| `aspect_ratio` | `1:1` / `2:3` / `3:2` / `16:9` / `9:16` / `auto` | no | Aspect ratio. Image 2.0 image modes default to 1:1; image-to-image also accepts auto. |
| `mode` | `fun` / `normal` / `spicy` | no | Video generation style: fun, normal, or spicy (spicy is not available with external images) |
| `generation_mode` | `text-to-image` / `image-to-image` / `text-to-video` / `image-to-video` / `upscale` / `video-1.5-preview` / `extend` / `segment-map` | no | Explicit mode selection: text-to-image, image-to-image, text-to-video, image-to-video, upscale, video-1.5-preview, extend, or segment-map |
| `first_frame_url` | string | no | Video 1.5 Preview: optional first-frame image URL |
| `last_frame_url` | string | no | Video 1.5 Preview: optional last-frame image URL |
| `loop_url` | string | no | Video 1.5 Preview: loop image used as both start and end; cannot combine with first/last frames |
| `keyframes` | array | no | Video 1.5 Preview: up to 4 mid-video keyframes |
| `enable_audio` | boolean | no | Video 1.5 Preview: generate audio (provider default true) |
| `duration` | integer | no | Video 1.5 Preview: duration in seconds (1-15, default 8) |
| `resolution` | `480p` / `720p` / `1080p` | no | Video 1.5 Preview: output resolution |
| `nsfw_checker` | boolean | no | Video 1.5 Preview: content filtering |
| `extend_at` | number | no | extend: extension start time, at least 2 seconds |
| `extend_times` | `6` / `10` | no | extend: extended duration |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### hailuo_video

Generate videos using MiniMax H3 (Hailuo 03) with text-to-video, image-to-video, or multimodal reference-to-video inputs, or Hailuo 2.3 image-to-video standard/pro.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `minimax-h3` / `hailuo/2-3-image-to-video-standard` / `hailuo/2-3-image-to-video-pro` | no | Model: minimax-h3 (default, MiniMax H3) or Hailuo 2.3 image-to-video standard/pro (default: `"minimax-h3"`) |
| `prompt` | string | yes | Text prompt describing the desired video content |
| `imageUrl` | string | no | First-frame image URL for image-to-video mode. Cannot be combined with reference inputs. |
| `endImageUrl` | string | no | Optional last-frame image URL for image-to-video mode. Requires imageUrl. |
| `referenceImageUrls` | array | no | Reference image URLs for reference-to-video mode (up to 9 images). |
| `referenceVideoUrls` | array | no | Reference video URLs for reference-to-video mode (up to 3 videos). |
| `referenceAudioUrls` | array | no | Reference audio URLs for reference-to-video mode (up to 3 audio files). |
| `duration` | any | yes | Video duration. MiniMax H3 uses 4-15 seconds; Hailuo 2.3 uses 6 or 10 seconds |
| `aspectRatio` | `adaptive` / `21:9` / `16:9` / `4:3` / `1:1` / `3:4` / `9:16` | no | Output aspect ratio. Required for text-to-video; reference-to-video also supports adaptive. |
| `resolution` | `768p` / `768P` / `1080P` | no | MiniMax H3 reference-to-video uses 768p; Hailuo 2.3 requires 768P or 1080P |
| `nsfw_checker` | boolean | no | Hailuo 2.3 only: enable additional content filtering |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### happyhorse_video

Generate HappyHorse 1.1 videos from text, one first-frame image, or up to 9 reference images. Clips are 3-15 seconds at 720p/1080p. HappyHorse 1.0 editing and unsupported fields are removed; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `mode` | `text-to-video` / `image-to-video` / `reference-to-video` | no | HappyHorse 1.1 mode, auto-detected from image_urls or reference_image. Video editing from 1.0 is removed. |
| `prompt` | string | no | Required for text/reference-to-video, optional for image-to-video; max 4999 for text, 5000 for other modes |
| `image_urls` | array | no | Input image URL for image-to-video mode (max 1) |
| `reference_image` | array | no | Reference images for reference-to-video mode (up to 9) |
| `resolution` | `720p` / `1080p` | no | Video resolution (default: `"1080p"`) |
| `aspect_ratio` | `16:9` / `9:16` / `1:1` / `4:3` / `3:4` / `4:5` / `5:4` / `9:21` / `21:9` | no | Text/reference mode aspect ratio, default 16:9; not available in image-to-video |
| `duration` | integer | no | Duration in seconds (3-15) (default: `5`) |

### happywan_video

Generate HappyWan videos from text, first or last frames, or up to 50 reference images, 10 reference videos, and 10 reference audio clips, including video edit and video extend. happywan/video covers 480P to 1080P; happywan/video-prime adds 4K and HDR at 4K

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `happywan/video` / `happywan/video-prime` | no | HappyWan tier: happywan/video (480P to 1080P) or happywan/video-prime (adds 4K and HDR) (default: `"happywan/video"`) |
| `prompt` | string | no | Text prompt up to 20,000 characters. Optional when at least one image, video, or audio input is provided. Refer to references in order as Image1, Video1, Audio1, ... |
| `first_frame_url` | string | no | First-frame image URL. Cannot be combined with reference_image_urls, reference_video_urls, or reference_audio_urls |
| `last_frame_url` | string | no | Last-frame image URL. Can be sent with or without first_frame_url. Cannot be combined with reference_image_urls, reference_video_urls, or reference_audio_urls |
| `reference_image_urls` | array | no | Up to 50 reference image URLs, addressed as Image1, Image2, ... in array order. Cannot be combined with first_frame_url or last_frame_url |
| `reference_video_urls` | array | no | Up to 10 reference video URLs, addressed as Video1, Video2, ... in array order. Each clip is 2 to 45 seconds. Required for reference_task_type edit and extend |
| `reference_audio_urls` | array | no | Up to 10 reference audio URLs, addressed as Audio1, Audio2, ... in array order. Each clip is 2 to 45 seconds |
| `reference_task_type` | `auto` / `reference` / `edit` / `extend` | no | How input media are used: auto (default, model decides), reference, edit (requires reference_video_urls, aspect_ratio adaptive, and duration -1), or extend (requires reference_video_urls and aspect_ratio adaptive) (default: `"auto"`) |
| `resolution` | `480P` / `720P` / `1080P` / `4K` | no | Output resolution. 4K requires model happywan/video-prime (default: `"1080P"`) |
| `dynamic_range` | `sdr` / `hdr` | no | Output dynamic range. Only available with model happywan/video-prime at resolution 4K. Provider default is sdr |
| `aspect_ratio` | `adaptive` / `21:9` / `16:9` / `4:3` / `1:1` / `3:4` / `9:16` / `UHD` / `DCI` | no | Output aspect ratio. adaptive picks the ratio from input media. edit and extend only support adaptive. UHD and DCI require happywan/video-prime at resolution 4K and are not supported for first-frame or last-frame video (default: `"adaptive"`) |
| `duration` | any | no | Output length in seconds: -1 (model picks a length) or an integer from 2 to 45. reference_task_type edit only supports -1 (default: `-1`) |
| `audio` | boolean | no | Whether the output video has sound. Default true (default: `true`) |
| `output_format` | `mp4` / `mov` | no | Output container format. Resolution 4K only supports mp4 (default: `"mp4"`) |
| `return_last_frame` | boolean | no | Also return the last frame of the output video as a JPEG image (lastFrameUrl) (default: `false`) |
| `nsfw_checker` | boolean | no | Enable provider content filtering. API default is false |
| `callBackUrl` | string | no | Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback |

### infinitalk_lip_sync

Generate AI lip-sync talking videos using MeiGen-AI InfiniTalk. Transforms portrait image and audio into a natural talking avatar with synchronized lips, facial expressions, and head movements.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `image_url` | string | yes | URL of the portrait image to animate (JPEG, PNG, WEBP, max 10MB) |
| `audio_url` | string | yes | URL of the audio file for lip sync (MPEG, WAV, AAC, MP4, OGG, max 10MB) |
| `prompt` | string | yes | Text prompt to guide video generation (e.g., 'A young woman talking on a podcast') |
| `resolution` | `480p` / `720p` | no | Video resolution: 480p (faster, cheaper) or 720p (higher quality) (default: `"480p"`) |
| `seed` | integer | no | Random seed for reproducibility (10000-1000000) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### kling_3_turbo_video

Generate Kling 3.0 Turbo videos from text or one image with 3-15 second duration, 720p/1080p output, and an always-on audio track. Routes to text-to-video or image-to-video from image_urls; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Required text prompt, maximum 2500 characters |
| `image_urls` | array | no | Optional single image URL. When provided selects image-to-video; omit for text-to-video. |
| `duration` | any | yes | Required video duration in seconds, 3 to 15. Sent as the provider string value. |
| `aspect_ratio` | `1:1` / `9:16` / `16:9` | no | Required for text-to-video. Not accepted when image_urls is provided. |
| `resolution` | `720p` / `1080p` | yes | Required output resolution: 720p or 1080p |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### kling_avatar

Generate lifelike talking avatar videos using Kuaishou Kling AI. Transforms portrait photo and audio into a realistic avatar with accurate lip-sync, emotions, and identity preservation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `image_url` | string | yes | URL of the portrait image for avatar (JPEG, PNG, WEBP, max 10MB) |
| `audio_url` | string | yes | URL of the audio file for the avatar to speak (MPEG, WAV, AAC, MP4, OGG, max 10MB) |
| `prompt` | string | yes | Text prompt to guide video generation (emotions, expressions, scene settings) |
| `quality` | `standard` / `pro` | no | Video quality: standard (720P, faster) or pro (1080P, higher quality) (default: `"standard"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### kling_motion_control

Transfer motion from a reference video to a character photo with Kling 3.0 or 2.6 Motion Control. Provide exactly one image URL and one video URL; 720p or 1080p output. Poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `3.0` / `2.6` | no | Motion Control model version: 3.0 (default, kling-3.0/motion-control) or 2.6 (kling-2.6/motion-control) (default: `"3.0"`) |
| `prompt` | string | no | Optional text prompt, 0 to 2500 characters |
| `input_urls` | array | yes | Required single reference image URL showing the subject's head, shoulders, and torso |
| `video_urls` | array | yes | Required single motion reference video URL, 3 to 30 seconds |
| `mode` | `720p` / `1080p` | no | Output resolution: 720p (default) or 1080p (default: `"720p"`) |
| `character_orientation` | `image` / `video` | no | Character orientation source: image (max 10 second video) or video (max 30 second video). Required for model 2.6; optional for 3.0 with default video. |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### kling_o3_video

Generate Kling O3 (Kling 3.0 Omni) videos in text-to-video, image-to-video, reference-to-video, or transformation mode with 3-15 second clips, 720p/1080p/4k output, audio, elements, and optional multi-shot prompts. Poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `mode` | `text-to-video` / `image-to-video` / `reference-to-video` / `transformation` | yes | Required Kling 3.0 Omni mode: text-to-video, image-to-video, reference-to-video, or transformation |
| `prompt` | string | yes | Required prompt, 1 to 3072 characters and not blank |
| `image_urls` | array | no | Image URLs: 1 or 2 first/last frames for image-to-video; 1 to 7 references without video for reference-to-video; up to 4 with video in reference-to-video and transformation. |
| `video_urls` | array | no | Exactly 1 source video URL for reference-to-video and transformation; not accepted in text-to-video or image-to-video |
| `duration` | any | no | Total video duration in seconds, 3 to 15. Integer for text, image, and reference modes; transformation sends a string. |
| `resolution` | `720p` / `1080p` / `4k` | no | Output resolution: 720p (default), 1080p, or 4k |
| `aspect_ratio` | `16:9` / `9:16` / `1:1` / `auto` | no | Aspect ratio. Text-to-video accepts 16:9, 9:16, 1:1. Video-only reference and transformation require auto. Image-to-video accepts auto unless customize_multi_shots is true (then 16:9, 9:16, 1:1). Reference without video and video with images accept 16:9, 9:16, 1:1. |
| `audio` | boolean | no | Enable audio. Must be false when a reference video is provided. |
| `customize_multi_shots` | boolean | no | Custom multi-shot mode. Requires 1 to 6 multi_prompt shots. Cannot both be true with prefer_multi_shots. Not accepted in transformation or with reference video input. |
| `prefer_multi_shots` | boolean | no | Intelligent shot planning. Mutually exclusive with customize_multi_shots. Not accepted in transformation or with reference video input. |
| `multi_prompt` | array | no | Custom shots, 1 to 6 entries with prompt and duration. Required when customize_multi_shots is true; omit or pass an empty array otherwise. |
| `elements` | array | no | Optional one-time subject assets |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### kling_video

Generate videos using Kling 3.0 AI - supports 3-15s flexible duration, native multilingual audio, multi-shot storytelling, character elements, and std/pro quality modes

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing the desired video content (max 5000 characters). For audio: use [Character name, voice style] format for dialogue |
| `image_urls` | array | no | Up to 2 image URLs: first = start frame, second = end frame (optional - if not provided, uses text-to-video) |
| `duration` | string | no | Duration of video in seconds (3-15) (default: `"5"`) |
| `aspect_ratio` | `16:9` / `9:16` / `1:1` | no | Aspect ratio of video (text-to-video mode only) (default: `"16:9"`) |
| `mode` | `std` / `pro` | no | Quality mode: 'std' for standard (faster, cheaper), 'pro' for professional quality (default: `"std"`) |
| `sound` | boolean | no | Enable native audio generation including multilingual speech, sound effects, and ambient sound. Pricing: with audio is 2x credits (default: `false`) |
| `multi_shots` | boolean | no | Enable multi-shot mode for cinematic storytelling with multiple scenes (requires multi_prompt) (default: `false`) |
| `multi_prompt` | array | no | Array of shot definitions for multi-shot mode. Each shot has a prompt and duration (1-12s) |
| `kling_elements` | array | no | Character/object elements for consistent identity across shots. Provide name, description, and reference images/videos |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### kling_video_4

Generate Kling 4.x videos with Kling 4.5 Preview (draft, image, reference, text), Kling 4.0 (keyframe and reference with elements and voices), or Kling 4.0 Flash (keyframe and reference, 720p). Routes to the matching provider endpoint from the model and inputs; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `4.5-preview` / `4.0` / `4.0-flash` | no | Kling 4.x model: 4.5-preview (default), 4.0, or 4.0-flash. Routes to the matching provider endpoint from the provided inputs. (default: `"4.5-preview"`) |
| `prompt` | string | no | Text prompt. Required for 4.0, 4.0-flash, and Kling 4.5 text and reference modes; optional for Kling 4.5 image-to-video. Maximum 52,000 characters for Kling 4.5 text and image modes (20,000 for reference), 8,000 for Kling 4.0 and Flash. |
| `first_frame_url` | string | no | First-frame image URL. Selects Kling 4.5 image-to-video. Kling 4.0 and Flash keyframe endpoints accept it as an optional first keyframe. |
| `last_frame_url` | string | no | Last-frame image URL. Kling 4.5 requires first_frame_url. Kling 4.0 keyframe-to-video accepts it. Not supported on Kling 4.0 Flash. |
| `keyframe_urls` | array | no | Kling 4.0 only: middle-frame image URLs in chronological order, up to 8 and limited by duration. Not supported on Flash. |
| `image_urls` | array | no | Reference images. Kling 4.5 accepts 1 to 9 and requires prompt. Kling 4.0 and Flash accept up to 10 and select reference-to-video. |
| `video_urls` | array | no | Kling 4.0 and Flash reference videos, up to 5 clips. Selects reference-to-video. |
| `keep_original_sound` | boolean | no | Kling 4.0 and Flash: keep the reference video audio. Only takes effect with video_urls. |
| `elements` | array | no | Kling 4.0 and Flash one-time subjects, up to 7 with at most 3 video subjects. Selects reference-to-video. |
| `voices` | array | no | Kling 4.0 only: standalone voice references, up to 3. Not supported on Flash. Selects reference-to-video. |
| `aspect_ratio` | `auto` / `21:9` / `16:9` / `4:3` / `1:1` / `3:4` / `9:16` | no | Aspect ratio. Kling 4.5 text accepts auto plus all six fixed ratios; Kling 4.5 reference accepts the six fixed ratios without auto; Kling 4.5 image-to-video does not accept it. Kling 4.0 accepts all values. Flash keyframe does not accept auto; Flash reference accepts all values. |
| `resolution` | `480p` / `720p` / `1080p` / `4k` | no | Output resolution. Kling 4.5: 480p or 1080p (default 1080p, or 480p with draft true). Kling 4.0: 720p, 1080p, or 4k (default 720p). Flash: 720p only. |
| `duration` | integer | no | Video length in whole seconds. Kling 4.5: 3 to 45, optional with no default. Kling 4.0: 3 to 30 (default 5). Flash: 3 to 20 (default 5). |
| `dynamic_range` | `sdr` / `hdr` | no | Kling 4.0 only: sdr (default) or hdr. hdr requires resolution 1080p or 4k; 720p with hdr is rejected. |
| `draft` | boolean | no | Kling 4.5 Preview only: generate a 480p draft that can later be converted with draft-to-video. Cannot be combined with resolution 1080p. |
| `draft_task_id` | string | no | Kling 4.5 Preview only: taskId of a successful 480p draft created with draft true. Selects draft-to-video and accepts no other input fields. |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### longcat_avatar

Create a talking or singing avatar video with LongCat Avatar 1.6 from one subject image and one audio clip of 1 to 180 seconds, at 480p or 720p. The audio becomes the soundtrack and sets the video length

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `image_url` | string | yes | Public URL of one image of a single speaking subject (person, cartoon, or 3D character). JPG, PNG, or WEBP up to 20 MB; width and height at least 256 px |
| `audio_url` | string | yes | Public URL of the speech or singing clip, 1 to 180 seconds and up to 50 MB (MP3, WAV, M4A, OGG, or FLAC). The video is as long as the audio and keeps it as the soundtrack |
| `prompt` | string | no | Optional prompt up to 2,000 characters describing the speaker's expression, head and hand movement, and the camera. English is recommended |
| `resolution` | `480p` / `720p` | no | Output resolution, lowercase 480p or 720p. Output is 25 fps (default: `"720p"`) |
| `seed` | integer | no | Random seed from 0 to 2147483647. The same seed with the same inputs gives the same video |
| `nsfw_checker` | boolean | no | Optional content review flag. Every request is reviewed before generation regardless of this value |
| `callBackUrl` | string | no | Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback |

### ltx_video

Generate LTX 2.5 videos with native audio using fast (720p-1440p, 6-20 s) or pro (720p/1080p, 6/8/10 s) from text, a first-frame image, or an audio clip. Mode and model route automatically; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `quality` | `fast` / `pro` | no | LTX 2.5 tier: fast (720p/1080p/1440p, 6-20 s) or pro (720p/1080p, 6/8/10 s) (default: `"fast"`) |
| `prompt` | string | yes | Text prompt, 1-5000 characters. Required in every mode. |
| `image_url` | string | no | First-frame image URL (JPG/PNG/WEBP, up to 10 MB). Selects image-to-video; optional first frame in audio-to-video. |
| `audio_url` | string | no | Input audio URL (speech, singing or music). Selects audio-to-video; fast tier only. |
| `resolution` | `720p` / `1080p` / `1440p` | no | Output resolution (short side). Pro supports 720p and 1080p only. (default: `"1080p"`) |
| `fps` | any | no | Frame rate. 48 and 50 fps allow at most 10 seconds. (default: `24`) |
| `duration` | number | no | Output length in seconds. Fast text/image: even 6-20; pro: 6, 8 or 10; audio: 2-20 decimals allowed. 1440p or 48/50 fps caps at 10. |
| `aspect_ratio` | `16:9` / `9:16` / `1:1` / `3:2` / `2:3` | no | Text-to-video aspect ratio, default 16:9. Not available in image-to-video or audio-to-video. |
| `seed` | integer | no | Optional random seed (0-2147483647) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### magi_video

Generate MAGI-2 1080p videos with synchronized sound from text, first/last frames, or image, video and audio references. Clips are 4-30 seconds; mode and model route automatically. Poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt, up to 15000 characters. Required in every mode. |
| `first_frame_url` | string | no | First-frame image URL (JPG/PNG/WEBP). Selects image-to-video. |
| `last_frame_url` | string | no | Optional last-frame image URL; requires first_frame_url. |
| `reference_image_urls` | array | no | Reference image URLs up to 10. Selects reference-to-video. |
| `reference_video_urls` | array | no | Reference video URLs up to 5 (MP4/MOV, 2-30 s each, 30 s total). |
| `reference_audio_urls` | array | no | Reference audio URLs up to 5 (MP3/WAV, 2-30 s each, 30 s total). |
| `duration` | integer | no | Video length in seconds (4-30) (default: `5`) |
| `aspect_ratio` | `21:9` / `16:9` / `4:3` / `1:1` / `3:4` / `9:16` | no | Text and reference mode aspect ratio, default 16:9. Not available in image-to-video. |
| `resolution` | `1080p` | no | Output resolution. Only 1080p is available. (default: `"1080p"`) |
| `generate_audio` | boolean | no | Generate sound with the video; false for a silent video at the same price (default: `true`) |
| `seed` | integer | no | Optional random seed (0-2147483647) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### muse_video

Generate Muse Video 2.0 720p videos with sound from text, reference images, videos and audio, or by continuing a previous shot. Duration, ratio and audio follow the prompt; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt, 1-32000 characters. Refer to references as @Image1, @Video1, @Audio1; call previous_video "the previous video". |
| `reference_images` | array | no | Reference images up to 20; public URLs or {image_url} objects. Refer to them as @Image1, @Image2 in order. |
| `reference_videos` | array | no | Reference videos up to 5 (MP4/MOV, 30 s total); public URLs or {video_url} objects. Refer to them as @Video1, @Video2 in order. |
| `reference_audios` | array | no | Reference audio up to 5 (WAV/MP3/OGG/FLAC/M4A); public URLs or {audio_url} objects. Refer to them as @Audio1, @Audio2 in order. |
| `previous_video` | any | no | Previous shot to continue from as a public URL or {video_url} object; prompt should describe only what happens next |
| `ratio` | `16:9` / `9:16` / `1:1` / `4:3` / `3:4` / `21:9` / `auto` | no | Output aspect ratio. auto lets the model choose from the prompt; default 16:9. (default: `"16:9"`) |
| `resolution` | `720p` | no | Output resolution. Only 720p is supported. (default: `"720p"`) |
| `duration` | any | no | Video length 4-30 seconds, or -1 to let the model decide (default: `10`) |
| `nsfw_checker` | boolean | no | Optional provider content filter; provider default is false |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### omnihuman_video

Animate a portrait, pet, or character from an image and audio using ByteDance OmniHuman 1.5 or 2.0 (2.0 takes a one-element image_urls array and optional watermark control).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `version` | `1-5` / `2-0` | no | OmniHuman model: 1-5 (default) or 2-0 (default: `"1-5"`) |
| `image_url` | string | no | OmniHuman 1.5: portrait image URL to animate |
| `image_urls` | array | no | OmniHuman 2.0: one-element array with the source image URL |
| `audio_url` | string | yes | Audio URL that drives the animation |
| `mask_url` | array | no |  |
| `prompt` | string | no | Optional prompt; up to 300 characters on OmniHuman 2.0 |
| `output_resolution` | `720` / `1080` | no |  |
| `pe_fast_mode` | boolean | no |  |
| `seed` | integer | no |  |
| `enable_watermark` | boolean | no | OmniHuman 2.0 only: add a watermark (provider default true) |
| `callBackUrl` | string | no |  |

### pixverse_video

Generate PixVerse V7 or V6 Max videos from text, one image, or V7 reference images, videos and audio. Duration, resolution and audio follow the selected model; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `pixverse-v7` / `pixverse-v6-max` | no | PixVerse model family: pixverse-v7 or pixverse-v6-max (default: `"pixverse-v7"`) |
| `prompt` | string | no | Text prompt. Required for text and reference modes (max 5000 characters on V6 Max, 20000 on V7); optional for V7 image-to-video. |
| `image_urls` | array | no | Exactly one first-frame image URL. Selects image-to-video. |
| `image_references` | array | no | Reference images up to 30. Selects V7 reference-to-video. |
| `video_references` | array | no | Reference videos up to 5 (3-30 s each, 30 s total). Selects V7 reference-to-video. |
| `audio_references` | array | no | Reference audio clips up to 5 (3-30 s each, 30 s total). Requires image or video references. |
| `aspect_ratio` | `auto` / `16:9` / `4:3` / `3:2` / `21:9` / `1:1` / `9:16` / `3:4` / `2:3` | no | Aspect ratio for text and reference modes (V7 default 16:9; V6 Max text requires it). auto is V7 reference only. Not supported for image-to-video. |
| `duration` | integer | no | Output duration in seconds: 3-60 on V7 (default 10); 1-15 required on V6 Max. |
| `quality` | `360p` / `480p` / `540p` / `720p` / `1080p` / `2k` | no | Output resolution. V7: 480p, 720p, 1080p or 2k (default 1080p). V6 Max: 360p, 540p, 720p or 1080p (required). |
| `generate_audio_switch` | boolean | no | Generate audio together with the video. Defaults to true on V7 and false on V6 Max. |
| `seed` | integer | no | Random seed (0-2147483647). V6 Max only. |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### runway_aleph_video

Transform videos using Runway Aleph video-to-video generation with AI-powered editing

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing the desired video transformation (max 1000 characters) |
| `videoUrl` | string | yes | URL of the input video to transform |
| `waterMark` | string | no | Watermark text to add to the video (default: `""`) |
| `uploadCn` | boolean | no | Whether to upload to China servers (default: `false`) |
| `aspectRatio` | `16:9` / `9:16` / `4:3` / `3:4` / `1:1` / `21:9` | no | Aspect ratio of the output video (default: `"16:9"`) |
| `seed` | integer | no | Random seed for reproducible results (1-999999) |
| `referenceImage` | string | no | URL of reference image for style guidance |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### veo3_extend_video

Extend a completed Veo 3.1 video with a new prompt. Uses the lite tier; returns a new task_id to poll.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `task_id` | string | yes | Task ID of the video generation to extend |
| `prompt` | string | yes | Prompt describing how the video should continue |
| `model` | `lite` | no | Extension tier. lite is the only available tier since 2026-12-09; fast and quality were retired (default: `"lite"`) |
| `seeds` | integer | no | Random seed, 10000-99999 |
| `watermark` | string | no | Optional watermark text |
| `callBackUrl` | string | no | Optional callback URL for the extension task |

### veo3_generate_video

Generate videos with Google Veo 3.1 (model veo-3-1). Supports text-to-video, first/last frames, reference-to-video (1-3 images, 8s), veo3_lite tier, 720p/1080p/4k, and 4/6/8 second durations.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | yes | Text prompt describing desired video content |
| `imageUrls` | array | no | Image URLs: FIRST_AND_LAST_FRAMES_2_VIDEO takes 1 image (first frame) or 2 images (first and last frame); REFERENCE_2_VIDEO takes 1-3 reference images and always generates 8 seconds |
| `model` | `veo3_lite` | no | Veo 3.1 tier. veo3_lite is the only available tier since 2026-12-09; veo3_fast and veo3 were retired (default: `"veo3_lite"`) |
| `generationType` | `TEXT_2_VIDEO` / `FIRST_AND_LAST_FRAMES_2_VIDEO` / `REFERENCE_2_VIDEO` | no | Generation mode. When omitted, it is derived from imageUrls: none is text-to-video, 1-2 images are first/last frames, 3 images are reference-to-video |
| `watermark` | string | no | Watermark text to add to video |
| `aspectRatio` | `16:9` / `9:16` / `Auto` | no | Video aspect ratio (default: `"16:9"`) |
| `resolution` | `720p` / `1080p` / `4k` | no | Output resolution: 720p (default), 1080p, or 4k (default: `"720p"`) |
| `duration` | any | no | Duration in seconds: 4, 6, or 8. REFERENCE_2_VIDEO only supports 8 (default: `8`) |
| `callBackUrl` | string | no | Callback URL for task completion notifications |
| `enableTranslation` | boolean | no | Auto-translate prompts to English for better results (default: `true`) |

### veo3_get_1080p_video

Request a 1080P upgrade task for a completed Veo 3.1 video. Returns a new task_id to poll.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `task_id` | string | yes | Veo 3.1 task ID to get a 1080p video for |
| `index` | integer | no | Video index (optional, for multiple video results) |
| `callBackUrl` | string | no | Optional callback URL for the 1080p upgrade task |

### veo3_get_4k_video

Request a 4K upgrade task for a completed Veo 3.1 video. Returns a new task_id to poll.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `task_id` | string | yes | Veo 3.1 task ID to get a 4K video for |
| `index` | integer | no | Video index (optional, for multiple video results) |
| `callBackUrl` | string | no | Optional callback URL for the 4K upgrade task |

### vidu_video

Generate Vidu Q4 videos from one first-frame image or from 1-15 reference images with optional reference audio. Clips are 3-16 seconds at 540p-4k with synchronized audio; poll for results.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | no | Text description of the video (max 20000 characters). Optional for image-to-video; required for reference-to-video. |
| `image_url` | string | no | First-frame image URL (JPG/JPEG/PNG/WEBP, up to 50 MB). Selects image-to-video. |
| `reference_image_urls` | array | no | Reference image URLs, 1-15. Selects reference-to-video. |
| `reference_audio_urls` | array | no | Optional reference audio URLs (MP3, 3-12 s each, up to 3). Reference-to-video only. |
| `duration` | integer | no | Video length in seconds (3-16) (default: `5`) |
| `resolution` | `540p` / `720p` / `1080p` / `2k` / `4k` | no | Output resolution (default: `"720p"`) |
| `aspect_ratio` | `16:9` / `9:16` / `1:1` / `4:3` / `3:4` | no | Reference-to-video aspect ratio, default 16:9. Not available in image-to-video. |
| `audio` | boolean | no | Generate synchronized audio (dialogue and sound effects); false for a silent video (default: `true`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

### volcengine_lip_sync

Lip sync an existing video to a vocal audio clip with Volcengine video-to-video lip sync. lite mode for frontal single-person videos, basic mode for complex single-person scenes with optional scene segmentation. Output is MP4 at 25 fps and follows the audio length

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `video_url` | string | yes | Video URL. Supported resolution 360p to 1080p, MOV, MP4, or HDR, max 500 MB, 24 to 60 fps, bitrate 1 to 30 Mbps. Recommended codec is H.264 |
| `audio_url` | string | yes | Target pure vocal audio URL that drives lip movement. Over 1 second and up to 240 seconds in lite mode, or up to 210 seconds in basic mode; max 10 MB; MP3, WAV, AAC, M4A, or OGG |
| `mode` | `lite` / `basic` | no | lite for single-person frontal videos with faster processing, or basic for single-person complex scenes with scene segmentation and speaker identification (default: `"lite"`) |
| `separate_vocal` | boolean | no | Enable vocal separation to suppress background noise. Default false (default: `false`) |
| `open_scenedet` | boolean | no | Enable scene segmentation and speaker identification. Only supported in basic mode. Provider default is false |
| `align_audio` | boolean | no | Lite mode only. Loop the video when the audio is longer than the video. Provider default is true |
| `align_audio_reverse` | boolean | no | Lite mode only. Loop the video in reverse (backward). Requires align_audio to be true. Provider default is false |
| `templ_start_seconds` | number | no | Lite mode only. Start time of the template video in seconds. Provider default is 0 |
| `callBackUrl` | string | no | Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback |

### wan_27_video

Generate Wan 2.7 videos: text-to-video, image-to-video from a first frame, first and last frames, or a continuation clip, reference-to-video from up to 5 reference images and videos, or video editing. Mode is inferred from inputs when omitted

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `mode` | `text-to-video` / `image-to-video` / `reference-to-video` / `video-edit` | no | Optional mode. Inferred when omitted: video_url selects video-edit, reference_image or reference_video selects reference-to-video, first_frame_url or first_frame selects image-to-video, otherwise text-to-video |
| `prompt` | string | no | Positive prompt up to 5,000 characters. Required in text-to-video, image-to-video, and reference-to-video; optional in video-edit |
| `negative_prompt` | string | no | Negative prompt up to 500 characters |
| `audio_url` | string | no | Custom audio URL. Text-to-video only |
| `first_frame_url` | string | no | First-frame image URL. Image-to-video only. Required for first-frame and first-and-last-frame video |
| `last_frame_url` | string | no | Last-frame image URL. Image-to-video only. Requires first_frame_url |
| `first_clip_url` | string | no | First clip video URL for video continuation. Image-to-video only. Cannot be combined with first_frame_url or last_frame_url |
| `driving_audio_url` | string | no | Driving audio URL. Image-to-video only |
| `reference_image` | any | no | Reference-to-video: array of 1 to 5 reference image URLs. Video-edit: one reference image URL string. The combined count of reference images and reference videos cannot exceed 5 |
| `reference_video` | array | no | Reference-to-video: array of 1 to 5 reference video URLs. At least one of reference_image or reference_video is required. The combined count of reference images and reference videos cannot exceed 5 |
| `reference_voice` | string | no | Reference-to-video: audio URL (WAV or MP3, 1 to 10 seconds, up to 15 MB) that sets the subject voice timbre. Takes priority over audio inside reference_video |
| `first_frame` | string | no | Reference-to-video: optional first-frame image URL, at most one. When set, aspect_ratio is ignored and the output uses a ratio close to the image |
| `video_url` | string | no | Video-edit: source video URL (MP4 or MOV, 2 to 10 seconds, max 100 MB). Required for video-edit |
| `resolution` | `720p` / `1080p` | no | Output video resolution. Default 1080p (default: `"1080p"`) |
| `ratio` | `16:9` / `9:16` / `1:1` / `4:3` / `3:4` | no | Text-to-video output aspect ratio. Default 16:9 |
| `aspect_ratio` | `16:9` / `9:16` / `1:1` / `4:3` / `3:4` | no | Reference-to-video and video-edit output aspect ratio. Default 16:9 in reference-to-video when first_frame is not set; video-edit follows the input ratio when omitted |
| `duration` | integer | no | Output duration in seconds. Text-to-video and image-to-video: 2 to 15, default 5. Reference-to-video: 2 to 10, default 5. Video-edit: 0 (full input, default) or 2 to 10 |
| `prompt_extend` | boolean | no | Enable intelligent prompt rewriting. Default true (default: `true`) |
| `watermark` | boolean | no | Add the AI-generated watermark. Default false (default: `false`) |
| `seed` | integer | no | Random seed from 0 to 2147483647 |
| `audio_setting` | `auto` / `origin` | no | Video-edit only. auto lets the model decide whether to regenerate audio; origin keeps the original input audio. Provider default is auto |
| `nsfw_checker` | boolean | no | Enable provider content filtering. API default is false |
| `callBackUrl` | string | no | Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback |

### wan_animate

Animate static images or replace characters in videos using Alibaba's Wan 2.2 Animate models with motion transfer and seamless environmental integration

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `video_url` | string | yes | URL of the reference video (MP4, QUICKTIME, X-MATROSKA, max 10MB, max 30 seconds) |
| `image_url` | string | yes | URL of the character image (JPEG, PNG, WEBP, max 10MB). Will be resized and center-cropped to match video aspect ratio. |
| `mode` | `animate` / `replace` | no | Animation mode: 'animate' transfers motion/expressions from video to image, 'replace' swaps the character in video with the image (default: `"animate"`) |
| `resolution` | `480p` / `580p` / `720p` | no | Output resolution: 480p, 580p, or 720p (default: `"480p"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### wan_video

Generate videos using Alibaba Wan 3.0 standard or high-speed Prime with text, first/last frames, images, videos, audio, documents, or webpage references

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `wan/3-0-video` / `wan/3-0-video-prime` | no | Wan 3.0 standard or high-speed Prime (default: `"wan/3-0-video"`) |
| `prompt` | string | no | Text prompt for video generation (max 20000 characters). Required when no media reference is provided. |
| `first_frame_url` | string | no | URL of the first-frame image (cannot be mixed with reference_*_urls) |
| `last_frame_url` | string | no | URL of the last-frame image; requires first_frame_url |
| `reference_image_urls` | array | no | Reference image URLs mapped to Image1, Image2, and so on (up to 10) |
| `reference_video_urls` | array | no | Reference video URLs mapped to Video1, Video2, and so on (up to 5) |
| `reference_audio_urls` | array | no | Reference audio URLs mapped to Audio1, Audio2, and so on (up to 5) |
| `reference_file_urls` | array | no | Public document URL for file-to-video generation (maximum 1) |
| `reference_link_urls` | array | no | Public webpage URL for link-to-video generation (maximum 1) |
| `resolution` | `480P` / `720P` / `1080P` | no | Video resolution (default: `"1080P"`) |
| `aspect_ratio` | `adaptive` / `16:9` / `4:3` / `1:1` / `3:4` / `9:16` | no | Aspect ratio of the generated video (default: `"adaptive"`) |
| `duration` | any | no | Duration in seconds (2-30), or -1 for smart duration (default: `5`) |
| `audio` | boolean | no | Whether the generated video includes an audio track (default: `true`) |
| `seed` | integer | no | Random seed for reproducible results (0-2147483647) |
| `nsfw_checker` | boolean | no | Enable NSFW content filter |
| `callBackUrl` | string | no | Optional: URL for task completion notifications |

## Audio tools

### elevenlabs_tts

Generate speech with ElevenLabs TTS: Turbo 2.5 (default), Multilingual v2, V4, V4 Turbo with multi-speaker dialogue and audio effects, or V3 text-to-dialogue

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | string | no | Single-speaker text. Required for turbo, multilingual, and v4 without dialogue. Max 5000 chars on turbo/multilingual, 10000 on V4 |
| `model` | `turbo` / `multilingual` / `v4` / `v4-turbo` / `v3-dialogue` | no | TTS model: turbo (default), multilingual, v4, v4-turbo, or v3-dialogue (ElevenLabs V3 dialogue) (default: `"turbo"`) |
| `voice` | string | no | Kie.ai ElevenLabs voice ID or accepted voice name. Defaults to James when text is used without a voice |
| `dialogue` | array | no | Multi-speaker dialogue segments, each with text and voice. Up to 3 different voices per request. Combined text max 5000 chars on v3-dialogue and 10000 on v4 |
| `stability` | number | no | Voice stability (0-1, step 0.01) |
| `similarity_boost` | number | no | Similarity boost (0-1, step 0.01) |
| `style` | number | no | Style exaggeration (0-1, step 0.01); turbo and multilingual only |
| `speed` | number | no | Speech speed (0.7-1.2, step 0.01); turbo and multilingual only |
| `timestamps` | boolean | no | Return timestamps for each word; turbo and multilingual only |
| `previous_text` | string | no | Text before the current request; multilingual only, max 5000 |
| `next_text` | string | no | Text after the current request; multilingual only, max 5000 |
| `language_code` | string | no | ISO 639-1 language code or empty for auto detection |
| `audio_effects` | object | no | V4 and V4 Turbo only: optional filter, noise, space, and distance effects |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### elevenlabs_ttsfx

Generate sound effects from text descriptions using ElevenLabs Sound Effects v2 model

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | string | yes | The text describing the sound effect to generate (max 5000 characters) |
| `loop` | boolean | no | Whether to create a sound effect that loops smoothly (default: `false`) |
| `duration_seconds` | number | no | Duration in seconds (0.5-22). If not specified, optimal duration will be determined from prompt |
| `prompt_influence` | number | no | How closely to follow the prompt (0-1). Higher values mean less variation (default: `0.3`) |
| `output_format` | `mp3_22050_32` / `mp3_44100_32` / `mp3_44100_64` / `mp3_44100_96` / `mp3_44100_128` / `mp3_44100_192` / `pcm_8000` / `pcm_16000` / `pcm_22050` / `pcm_24000` / `pcm_44100` / `pcm_48000` / `ulaw_8000` / `alaw_8000` / `opus_48000_32` / `opus_48000_64` / `opus_48000_96` / `opus_48000_128` / `opus_48000_192` | no | Output format of the generated audio (default: `"mp3_44100_192"`) |
| `callBackUrl` | string | no | Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided) |

### gemini_tts

Generate multi-speaker dialogue speech with Gemini 2.5 Pro, 3.1 Flash, 3.8 Flash, or 3.8 Flash Lite TTS.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `google/gemini-2-5-pro-tts` / `google/gemini-3-1-flash-tts` / `google/gemini-3-8-flash-tts` / `google/gemini-3-8-flash-lite-tts` | no | Gemini TTS model. Default google/gemini-3-8-flash-tts. Gemini 2.5 and 3.1 accept scene, sample_context, and legacy speaker fields; Gemini 3.8 models accept filler_words, replica, and per-turn style. (default: `"google/gemini-3-8-flash-tts"`) |
| `speakers` | array | yes | Speaker configurations |
| `dialogue_turns` | array | yes | Dialogue turns, rendered in order |
| `temperature` | number | no | Sampling temperature from 0 to 2 (default 1) (default: `1`) |
| `scene` | string | no | Scene description. Gemini 2.5 and 3.1 only. |
| `sample_context` | string | no | Sample context and overall tone. Gemini 2.5 and 3.1 only. |
| `filler_words` | boolean | no | Insert filler words and natural sounds in two-speaker dialogue. Gemini 3.8 models only. |
| `callBackUrl` | string | no | Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided) |

### nemotron_transcribe

Transcribe or translate audio and video speech with Nemotron 3.5 Transcribe, with optional word timestamps and speaker labels.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `audio_url` | string | yes | Public audio or video URL to transcribe (MP3, WAV, M4A/AAC, FLAC, OGG/Opus, WEBM, MP4, MOV; up to 60 minutes and 200 MB) |
| `timestamps` | boolean | no | Return word-level timestamps and speaker labels. Transcription only; cannot be combined with target_language. |
| `target_language` | `en` / `zh` / `ja` / `ko` / `fr` / `de` / `es` / `pt` / `it` / `ru` / `nl` / `pl` / `cs` / `sk` / `hi` / `bg` / `hr` / `da` / `et` / `fi` / `hu` / `lv` / `lt` / `ro` / `sl` / `sv` / `th` / `uk` / `ar` / `el` / `he` / `mt` | no | Translate the speech into this language instead of transcribing. Cannot be combined with timestamps. |
| `callBackUrl` | string | no | Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided) |

### seed_audio

Generate speech, sound effects, and music with Seed Audio 1.5 for text-to-audio, video-to-audio, video-dubbing, and audio-separation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | no | Text to speak, scene, speakers, and sound description. Required for text-to-audio and video-to-audio; must contain the exact words to be spoken in quotes. Optional on audio-separation to describe wanted tracks. Not supported for video-dubbing. |
| `reference_audio_urls` | array | no | Up to 6 reference voice URLs (MP3 or WAV, 2-30 s each, 180 s total). Supported for text-to-audio and video-to-audio only. Cannot be combined with reference_image_url. |
| `reference_image_url` | string | no | One scene reference image URL. Text-to-audio only. Cannot be combined with reference_audio_urls. |
| `video_url` | string | no | Source MP4 or MOV video URL (4-360 s, 12-60 fps, up to 1080p). Required for video-to-audio and video-dubbing. |
| `target_language` | `zh` / `en` / `ja` / `ko` / `de` / `fr` / `pt-BR` / `th` / `id` / `vi` / `ms` / `fil` / `it` / `ru` / `nl` / `pl` / `tr` / `sv` / `es-ES` / `es-MX` / `ar` / `pt-PT` / `fi` / `da` / `no` / `cs` / `hu` / `el` / `ro` / `hi` | no | Language to dub into. Video-dubbing only; the source speech must be Chinese or English. |
| `audio_url` | string | no | Audio to separate (MP3 or WAV, 2-360 s, up to 90 MB). Selects audio-separation when sent without video_url or target_language. |
| `output_format` | `mp3` / `wav` | no | Output audio format: mp3 (default) or wav (default: `"mp3"`) |
| `callBackUrl` | string | no | Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided) |

### suno_generate_music

Generate music using Suno V6, V6 Mini, V6 Wild, V6_1, or V6_1 Wild with lyrics, style, personas, MIDI references, Max Mode, and non-custom media references. Older versions are removed.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `prompt` | string | no | Optional lyrics fallback in custom mode; core idea in non-custom mode (max 3000 chars). Prompt alone is not sufficient. |
| `lyrics` | string | no | Lyrics, up to 5000 characters; takes priority over prompt in custom mode |
| `image_urls` | array | no | Non-custom mode image references, up to 5 |
| `video_urls` | array | no | Non-custom mode video reference, up to 1 |
| `audio_urls` | array | no | Non-custom mode audio references; all attachments together must not exceed 10 |
| `midi_urls` | array | no | Non-custom mode MIDI references (mid/midi files); supported by V6_WILD, V6_1, V6_1_WILD; all attachments together must not exceed 10 |
| `customMode` | boolean | yes | Custom mode requires title and at least one of style, lyrics, or negativeTags. Non-custom mode requires style, lyrics, or media references. |
| `instrumental` | boolean | yes | Generate instrumental music (no lyrics). In custom mode: if true, only style and title required; if false, prompt used as exact lyrics |
| `model` | `V6` / `V6_MINI` / `V6_WILD` / `V6_1` / `V6_1_WILD` | no | AI model version: V6 (default), V6_MINI, V6_WILD, V6_1, or V6_1_WILD (default: `"V6"`) |
| `maxMode` | boolean | no | Custom mode only: enable Max Mode for more compute and a fuller vocal/style mix |
| `callBackUrl` | string | no | URL to receive task completion updates (optional, will use KIE_AI_CALLBACK_URL env var if not provided) |
| `style` | string | no | Music style/genre, up to 1000 characters |
| `title` | string | no | Track title (required in custom mode, max 80 chars) |
| `duration` | number | no | Requested track duration in seconds, 10-360, custom mode only; provider default is 20 |
| `negativeTags` | string | no | Music styles to exclude |
| `variety` | integer | no | Custom mode variation, 0-4; provider default is 1 |
| `personaId` | string | no | Existing persona or voice ID |
| `personaModel` | `style_persona` / `voice_persona` | no | Persona model |
| `vocalGender` | `m` / `f` | no | Vocal gender preference (optional, only effective in custom mode) |
| `styleWeight` | number | no | Strength of style adherence (optional, range 0-1, up to 2 decimal places) |
| `weirdnessConstraint` | number | no | Controls experimental/creative deviation (optional, range 0-1, up to 2 decimal places) |
| `audioWeight` | number | no | Balance weight for audio features (optional, range 0-1, up to 2 decimal places) |

### suno_music_api

Run Suno Music API operations other than generate: extend, cover, add vocals or instruments, replace sections, separate stems, remove FX, convert WAV, lyrics, MIDI, music video, sounds, speech, mashup, persona, and custom voice flows.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `operation` | `extend` / `upload-and-extend-audio` / `cover-generate` / `upload-and-cover-audio` / `add-vocals` / `add-instrumental` / `replace-section` / `separate-vocals` / `remove-fx` / `convert-to-wav-format` / `get-timestamped-lyrics` / `generate-lyrics` / `generate-midi-from-audio` / `create-music-video` / `boost-music-style` / `generate-sounds` / `generate-speech` / `generate-mashup` / `generate-persona` / `validation-phrase` / `regenerate-phrase` / `create-voice` / `check-voice` | yes | Suno Music API operation to run |
| `task_id` | string | no | Task ID of a source or validation task |
| `audio_id` | string | no | Audio track or stem ID from a completed Suno task |
| `audio_url` | string | no | Public audio URL for audio-separation or remove-fx |
| `upload_url` | string | no | Public source audio URL to extend, cover, or add tracks to |
| `upload_url_list` | array | no | Two public audio URLs for generate-mashup |
| `prompt` | string | no | Prompt or lyrics text. Operation limits apply: 200 chars for generate-lyrics, 500 for generate-sounds, 3000 for generate-speech, and 5000 elsewhere. |
| `style` | string | no | Music style or genre, up to 1000 characters |
| `title` | string | no | Track title, up to 100 characters (80 for upload-and-cover-audio) |
| `negative_tags` | string | no | Music styles or traits to exclude |
| `tags` | string | no | Style tags for replace-section or add-instrumental |
| `lyrics` | string | no | Lyrics text, up to 5000 characters |
| `full_lyrics` | string | no | Complete lyrics after section replacement |
| `infill_start_s` | number | no | Section replacement start time in seconds |
| `infill_end_s` | number | no | Section replacement end time in seconds |
| `continue_at` | number | no | Time in seconds where the extension begins |
| `model` | `V6` / `V6_MINI` / `V6_WILD` / `V6_1` / `V6_1_WILD` | no | Suno music model version for the input: V6, V6_MINI, V6_WILD, V6_1, or V6_1_WILD |
| `vocal_gender` | `m` / `f` | no | Vocal gender preference: m or f |
| `style_weight` | number | no | Style adherence from 0 to 1, up to 2 decimal places |
| `weirdness_constraint` | number | no | Creative deviation from 0 to 1, up to 2 decimal places |
| `audio_weight` | number | no | Audio weight from 0 to 1, up to 2 decimal places |
| `persona_id` | string | no | Persona or voice ID to apply |
| `persona_model` | `style_persona` / `voice_persona` | no | Persona model: style_persona or voice_persona |
| `duration` | integer | no | Target length in seconds from 10 to 360 |
| `instrumental` | boolean | no | Generate instrumental audio without vocals |
| `variety` | integer | no | Variety from 0 to 4 |
| `max_mode` | boolean | no | Enable Max Mode for supported V6 models |
| `image_urls` | array | no | Image references for generate-music only; not supported by any suno_music_api operation |
| `video_urls` | array | no | Video references for generate-music only; not supported by any suno_music_api operation |
| `midi_urls` | array | no | MIDI references for generate-music only; not supported by any suno_music_api operation |
| `type` | `separate_vocal` / `split_stem` / `split_stem_advanced` | no | Stem separation mode |
| `stem_name` | `808` / `Lead Vocal` / `Drum Kit` / `Kick` / `Snare` / `Risers` / `Bass` / `Backing Vocals` / `Piano` / `Electric Guitar` / `Percussion` / `String Section` / `Synth` / `Acoustic Guitar` / `Sound Effects` / `Synth Pad` / `Synth Bass` / `Guitar` / `Brass Section` / `Organ` / `Electronic Drum Kit` / `Lead Electric Guitar` / `Synth Keys` / `Rhythm Electric Guitar` / `Electric Piano` / `Upright Bass` / `Keyboards` / `Distorted Electric Guitar` / `Synth Strings` / `Synth Lead` / `Woodwinds` / `Rhythm Acoustic Guitar` / `Flute` / `Harp` / `Tambourine` / `Trumpet` / `Arpeggiator` / `Accordion` / `Fiddle` / `Pedal Steel Guitar` / `Synth Voice` / `Violin` / `Digital Piano` / `Synth Brass` / `Mandolin` / `Choir` / `Banjo` / `Bells` / `Clarinet` / `Tenor Saxophone` / `Trombone` / `Shaker` / `French Horn` / `Glockenspiel` / `Electric Bass` / `Cello` / `Timpani` / `Harmonica` / `Marimba` / `Vibraphone` / `Lap Steel Guitar` / `Saxophone` / `Orchestra` / `Horns` / `Cymbals` / `Hand Clap` / `Oboe` / `Celesta` / `Congas` / `Drone` / `Alto Saxophone` / `Double Bass` / `Ukulele` / `Harpsichord` / `Baritone Saxophone` / `Xylophone` / `Tuba` / `Bass Guitar` / `Whistle` / `Lead Guitar` / `Rhodes` / `Bongos` / `Bassoon` / `Cowbell` / `Viola` / `Sitar` / `Steel Drums` / `Piccolo` / `Theremin` / `Bagpipes` / `Hi-Hat` / `Music Box` / `Melodica` / `Tabla` / `Koto` / `Djembe` / `Taiko` / `Didgeridoo` | no | Target stem for split_stem_advanced; required and only valid with that mode |
| `sound_loop` | boolean | no | Loop the generated sound |
| `sound_tempo` | integer | no | Sound tempo in BPM from 1 to 300 |
| `sound_key` | `Any` / `Cm` / `C#m` / `Dm` / `D#m` / `Em` / `Fm` / `F#m` / `Gm` / `G#m` / `Am` / `A#m` / `Bm` / `C` / `C#` / `D` / `D#` / `E` / `F` / `F#` / `G` / `G#` / `A` / `A#` / `B` | no | Musical key, default Any |
| `grab_lyrics` | boolean | no | Capture lyrics subtitles after completion |
| `customMode` | boolean | no | Generate Speech mode: false is Simple (prompt), true is Advanced (script) |
| `script` | string | no | Text to be spoken for generate-speech Advanced mode |
| `tone` | string | no | Tone, rhythm, emotion, and setting for generate-speech |
| `vocalGender` | `f` / `m` | no | Vocal gender for generate-speech Advanced mode |
| `backgroundMusic` | boolean | no | Add background music in generate-speech Advanced mode |
| `author` | string | no | Artist or creator name on the music video cover |
| `domain_name` | string | no | Website or brand watermark for the music video |
| `verify_url` | string | no | Verification recording URL for create-voice |
| `voice_name` | string | no | Custom voice name for create-voice |
| `name` | string | no | Persona name for generate-persona |
| `description` | string | no | Persona or voice description |
| `singer_skill_level` | `beginner` / `intermediate` / `advanced` / `professional` | no | Singer skill level, default beginner |
| `voice_url` | string | no | Original voice recording URL for validation-phrase |
| `vocal_start_s` | integer | no | Vocal segment start in seconds |
| `vocal_end_s` | integer | no | Vocal segment end in seconds |
| `vocal_start` | number | no | Persona analysis segment start in seconds, default 0 |
| `vocal_end` | number | no | Persona analysis segment end in seconds, default 30 |
| `language` | `en` / `zh` / `es` / `fr` / `pt` / `de` / `ja` / `ko` / `hi` / `ru` | no | Language code for the validation phrase |
| `content` | string | no | Style description for boost-music-style |
| `callBackUrl` | string | no | Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided) |

## Utility tools

### finalize_upload

Finalize staged widget media server-side and upload it to Kie.ai. App-only helper; public capabilities never enter model content.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `app_grant` | string | yes | Short-lived widget grant |
| `media_id` | string | yes | Opaque media ID returned after browser upload |

### get_task_status

Get the status of a generation task with intelligent polling guidance. Returns task status, results, and recommended polling strategy (interval, timing, next steps) based on task type (image/video/audio).

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `task_id` | string | yes | Task ID to check status for |

### get_upload_url

Create short-lived capability URLs for a browser or HTTP client to upload media to this MCP server. Available only when Streamable HTTP storage is explicitly configured.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `app_grant` | string | yes | Short-lived widget grant |
| `filename` | string | yes | Original filename shown in download metadata |
| `content_type` | `image/jpeg` / `image/png` / `image/webp` / `video/mp4` / `video/webm` / `video/quicktime` / `audio/mpeg` / `audio/wav` / `audio/x-wav` / `audio/ogg` / `audio/aac` / `audio/mp4` | yes | Declared media MIME type; bytes are checked after upload |
| `size` | integer | yes | Exact upload size in bytes, maximum 25 MiB |

### list_models

List source-backed catalog models. Filter by words from capabilities, model names, or descriptions.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `filter` | string | no | Optional text or capability filter, for example: lip sync |

### list_tasks

List recent tasks with their status

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `limit` | integer | no | Maximum number of tasks to return (default: `20`) |
| `status` | `pending` / `processing` / `completed` / `failed` | no | Filter by status |

### nsfw_moderation

Check text, one image, or both for sexual content with KIE NSFW Moderation at the adult, social or strict scene; resultObject.suggestion returns pass or block

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | string | no | Text to review, such as a generation prompt. Any language, up to 12,000 characters. Provide text, image_url, or both. |
| `image_url` | string | no | Publicly downloadable URL of one image to review. JPG, PNG, WEBP or GIF (first frame), up to 20 MB and 50 megapixels. Provide text, image_url, or both. |
| `scene` | `adult` / `social` / `strict` | no | Moderation level: adult allows adult content and blocks detected sexual content involving minors; social (default) blocks nudity and explicit content and usually allows content that is only suggestive; strict blocks anything above none, including suggestive content. Sexual content involving minors is blocked in every scene. (default: `"social"`) |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided). |

### prepare_media_generation

Prepare one to six validated media generations, resolve safe defaults and pricing, persist a caller-context-bound plan, then request host approval when the transport supports it without calling a provider.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `items` | array | yes | One to six independent generation requests |
| `defaultProfile` | `safe` | no | Optional explicit safe default policy. The current catalog policy is safe. |
| `maxConcurrency` | integer | no | Maximum concurrent task creates for this plan (1-4, default 4) |
| `expiresInSeconds` | integer | no | Plan expiry in seconds (60-3600, default 900) |

### seed3d

Generate a textured 3D model from photos of an object with Seed3D 3.0 (image-to-3d), or paint PBR textures onto an untextured GLB mesh (mesh-to-texture when mesh_url is provided)

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `front_image_url` | string | yes | Required. Publicly accessible image of the object seen from the front. One object on a plain background works best. |
| `back_image_url` | string | no | Optional. Image of the same object seen from the back. |
| `left_image_url` | string | no | Optional. Image of the same object seen from the left. |
| `right_image_url` | string | no | Optional. Image of the same object seen from the right. |
| `top_image_url` | string | no | Optional. Image of the same object seen from the top. |
| `bottom_image_url` | string | no | Optional. Image of the same object seen from the bottom. |
| `geometry_quality` | `low` / `medium` / `high` / `xhigh` / `ultra` | no | Image-to-3d only. Mesh detail level: low, medium (default), high, xhigh or ultra. Higher levels give more faces and finer geometry, take longer and cost more; ultra is much slower. |
| `face_count` | integer | no | Image-to-3d only. Target number of faces. Allowed range depends on geometry_quality: low 10,000-500,000; medium 30,000-1,000,000; high 30,000-2,000,000; xhigh 1,500,000-2,500,000; ultra 2,000,000-3,500,000. If omitted, the model decides. |
| `geometry_detail` | `micro` / `smooth` | no | Image-to-3d only. Surface detail mode: micro or smooth. Only available when geometry_quality is high, xhigh or ultra. |
| `texture` | boolean | no | Image-to-3d only. true (default) builds a textured model with PBR materials. false builds an untextured (white) model, ignores texture_resolution and allows file_format stl. |
| `texture_resolution` | `4k` / `8k` | no | Texture resolution: 4k (default) or 8k. Ignored in image-to-3d when texture is false. |
| `file_format` | `glb` / `obj` / `usd` / `usdz` / `fbx` / `3mf` / `stl` | no | Format of the 3D file in the result ZIP: glb (default), obj, usd, usdz, fbx, 3mf, or stl (image-to-3d only, and only when texture is false). Mesh-to-texture supports glb, obj, usd, usdz, fbx and 3mf. |
| `mesh_url` | string | no | Untextured 3D model to texture, as a direct link to a GLB file. When present, mesh-to-texture mode is used. ZIP archives and other 3D formats are not supported. |
| `preserve_uv` | boolean | no | Mesh-to-texture only. Whether to keep the UV coordinates of the input model. |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided). |

### submit_media_generation

Submit a single unexpired, unchanged plan approved in this caller context exactly once. The persisted approval state is the authorization boundary; the plan hash detects accidental mutation only. The stored plan controls a maximum of four concurrent task creates.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `planId` | string | yes | Approved plan ID to submit exactly once |
| `approve` | string | no | Chat approval fallback for clients without form elicitation: must equal planId. Pass it only after the user saw the full plan with price and said yes in chat for this exact plan. |

### upload_file

Upload validated media directly to Kie.ai from Base64 or a CLI-approved local file path. Arbitrary URL imports are intentionally unsupported to avoid delegated SSRF.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `file_base64` | string | no | Base64 media bytes or a data URL (maximum 10 MiB decoded) |
| `file_path` | string | no | CLI-only local media path. Requires KIE_CLI_UPLOAD_ROOTS and is unavailable to MCP adapters |
| `file_name` | string | no | Optional output filename including extension |
| `content_type` | string | no | MIME type for raw Base64; data URLs provide it inline |

### upload_widget

Open a secure file picker for uploading local media. MCP Apps hosts render the inline widget; other clients receive instructions for upload_file.

#### Parameters

_This tool takes no parameters._

### video_upscaler

Upscale videos with Kie Video Upscaler (output box 1080P/2K/4K) or Topaz Video Upscale (1x/2x/4x)

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `model` | `kie` / `topaz` | no | Upscaler backend: "kie" (video/upscale, default) selects an output box with resolution; "topaz" (topaz/video-upscale) applies upscale_factor and accepts nsfw_checker. (default: `"kie"`) |
| `video_url` | string | yes | Required. Publicly downloadable HTTP(S) video URL. Kie supports MP4, MOV and MKV up to 50 MB and 60 seconds. Topaz supports MP4, MOV and MKV up to 50 MB. |
| `resolution` | `1080P` / `2K` / `4K` | no | Kie only. Target output box: 1080P, 2K (default) or 4K. The source is fitted without cropping. |
| `upscale_factor` | `1` / `2` / `4` | no | Topaz only. Upscale factor: "1", "2" (default) or "4". |
| `nsfw_checker` | boolean | no | Topaz only. Provider NSFW filter setting. Defaults to true in the Topaz playground. |
| `callBackUrl` | string | no | Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided). |

### wait_for_task

Wait for a generation task to complete in a single call, so you don't have to poll get_task_status repeatedly. Pass the task_id returned by any generation tool: it blocks until the result is ready (or the timeout) and returns the final URLs, streaming progress meanwhile. By default it polls the Kie API directly (no setup); if a callback rendezvous is configured (KIE_AI_RESULT_URL, rendezvous_url, or a KIE_AI_CALLBACK_URL ending in /kie/callback) it waits on that instead. Tip for long jobs: clients should enable resetTimeoutOnProgress with a generous maxTotalTimeout.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `task_id` | string | yes | Task ID returned by a generation tool to wait for |
| `timeout_seconds` | integer | no | Max seconds to wait before giving up (default: `180`) |
| `interval_seconds` | integer | no | Seconds between status checks while waiting (default: `5`) |
| `rendezvous_url` | string | no | Optional callback rendezvous result base URL (e.g. https://felo-workers.felo.workers.dev/kie/result). Omit to poll the Kie API directly (the default). When set, or when KIE_AI_RESULT_URL / a KIE_AI_CALLBACK_URL ending in /kie/callback is configured, it waits on the rendezvous instead |

