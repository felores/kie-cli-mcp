export interface ModelCatalogEntry {
  toolName: string;
  model: string;
  capabilities: string[];
  description: string;
  status: "active" | "paused";
  evidenceUrl: string;
  defaultProfile?: string;
}

const marketDocs = "https://docs.kie.ai/market-api/quickstart";

/**
 * This is intentionally metadata only. Request schemas and endpoint routing stay
 * with the registered tools that own them.
 */
export const MODEL_CATALOG: ModelCatalogEntry[] = [
  {
    toolName: "nano_banana_image",
    model: "nano-banana-2",
    capabilities: ["image generation", "image editing"],
    description:
      "Nano Banana 2, 2 Lite, 2.1, 3, and Pro image generation and editing, plus Nano Banana 3 layer decomposition, segmentation, and upscale.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/google/nano-banana-3",
    defaultProfile: "image-fast",
  },
  {
    toolName: "bytedance_seedream_image",
    model: "seedream-5-pro",
    capabilities: ["image generation", "image editing", "layer decomposition"],
    description:
      "Seedream 5 Pro, 5 Flash, 5.5, and 4.5 generation, editing, and layer decomposition.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/seedream/5-pro-text-to-image",
  },
  {
    toolName: "qwen_image",
    model: "qwen3",
    capabilities: ["image generation", "image editing"],
    description:
      "Qwen3, Qwen3 Pro, Qwen Image 3.5, and Qwen Image 2.1 generation and editing.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/qwen3/text-to-image",
  },
  {
    toolName: "gpt_image",
    model: "gpt-image-2-5-flare",
    capabilities: ["image generation", "image editing"],
    description:
      "GPT Image 2.5 and 2.6 (Flare, Sunburst, and 2.6 Economy) generation and editing.",
    status: "active",
    evidenceUrl:
      "https://docs.kie.ai/market/gpt/gpt-image-2-5-flare-text-to-image",
  },
  {
    toolName: "flux_kontext_image",
    model: "flux-kontext-pro",
    capabilities: ["image generation", "image editing"],
    description: "Flux Kontext generation and editing.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "flux2_image",
    model: "flux-2-pro",
    capabilities: ["image generation", "image editing"],
    description: "Flux 2 generation and image-to-image.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "z_image",
    model: "z-image",
    capabilities: ["image generation"],
    description: "Tongyi-MAI Z-Image generation.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "topaz_upscale_image",
    model: "topaz-image-upscale",
    capabilities: ["image upscale"],
    description: "Topaz image enhancement and upscaling.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "ideogram_reframe",
    model: "ideogram-v3-reframe",
    capabilities: ["image reframe"],
    description: "Ideogram aspect-ratio reframing.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "recraft_remove_background",
    model: "recraft-remove-background",
    capabilities: ["background removal"],
    description: "Recraft background removal.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "midjourney_generate",
    model: "midjourney",
    capabilities: ["image generation", "image to image", "image to video"],
    description: "Midjourney image and video generation modes.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "veo3_generate_video",
    model: "veo-3-1",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "audio",
    ],
    description:
      "Google Veo 3.1 (veo-3-1) video generation with the veo3_lite tier, first/last frames, reference-to-video, 720p/1080p/4k output, and 4/6/8 second durations.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/veo3-api/generate-veo-3-video",
    defaultProfile: "veo-fast",
  },
  {
    toolName: "bytedance_seedance_video",
    model: "bytedance/seedance-2-5",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "audio",
    ],
    description: "ByteDance Seedance 2.5 video generation.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/bytedance/seedance-2-5",
    defaultProfile: "seedance-safe",
  },
  {
    toolName: "kling_video",
    model: "kling-3.0",
    capabilities: ["text to video", "image to video", "audio", "multi shot"],
    description: "Kling 3.0 video generation.",
    status: "active",
    evidenceUrl: marketDocs,
    defaultProfile: "kling-safe",
  },
  {
    toolName: "hailuo_video",
    model: "minimax-h3",
    capabilities: ["text to video", "image to video", "reference to video"],
    description: "MiniMax H3 video generation and Hailuo 2.3 image-to-video.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/minimax-h3/reference-to-video",
    defaultProfile: "hailuo-safe",
  },
  {
    toolName: "wan_video",
    model: "wan/3-0-video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "file to video",
      "link to video",
      "audio",
    ],
    description:
      "Wan 3.0 standard (wan/3-0-video) and Prime (wan/3-0-video-prime) multimodal video generation.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/wan/3-0-video",
  },
  {
    toolName: "wan_image",
    model: "wan/2-7-image",
    capabilities: [
      "image generation",
      "image editing",
      "sequential images",
      "bounding boxes",
    ],
    description:
      "Wan 2.7 Image (wan/2-7-image) and Image Pro (wan/2-7-image-pro) generation, sequential output, and interactive editing.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/wan/2-7-image",
  },
  {
    toolName: "wan_animate",
    model: "wan-animate",
    capabilities: ["character animation", "character replacement"],
    description: "Wan character animation and replacement.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "happyhorse_video",
    model: "happyhorse-1.1",
    capabilities: ["text to video", "image to video", "reference to video"],
    description:
      "HappyHorse 1.1 text, image, and reference-to-video generation.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/happyhorse-1-1/text-to-video",
  },
  {
    toolName: "runway_aleph_video",
    model: "runway-aleph",
    capabilities: ["video editing"],
    description:
      "Runway Aleph video transformation. Discontinued on Kie.ai; tasks are not expected to run.",
    status: "paused",
    evidenceUrl: "https://docs.kie.ai/runway-api/generate-aleph-video",
  },
  {
    toolName: "grok_imagine",
    model: "grok-imagine-image-2-0",
    capabilities: [
      "text to image",
      "image to image",
      "text to video",
      "image to video",
      "image upscale",
    ],
    description:
      "Grok Imagine Image 2.0 generation, editing, and segment map, Grok Imagine video, Video 1.5 Preview, extend, and upscale.",
    status: "active",
    evidenceUrl:
      "https://docs.kie.ai/market/grok-imagine-image-2-0/text-to-image",
  },
  {
    toolName: "infinitalk_lip_sync",
    model: "infinitalk",
    capabilities: ["lip sync", "talking avatar"],
    description: "InfiniTalk lip-sync video generation.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "kling_avatar",
    model: "kling-avatar",
    capabilities: ["lip sync", "talking avatar"],
    description: "Kling talking-avatar generation.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "omnihuman_video",
    model: "omnihuman-1.5",
    capabilities: ["talking avatar", "lip sync"],
    description: "OmniHuman 1.5 and 2.0 avatar video generation.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "gemini_omni",
    model: "gemini-omni-video",
    capabilities: ["text to video", "image to video", "character", "voice"],
    description:
      "Gemini Omni base, Flash 1.1, and Flash 1.2 video generation, Flash 1.2 extend, character, and voice creation.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "suno_generate_music",
    model: "V6",
    capabilities: ["music generation"],
    description:
      "Suno V6, V6 Mini, V6 Wild, V6_1, and V6_1 Wild music generation with lyrics, MIDI references, Max Mode, and media references.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/suno-api/generate-music",
  },
  {
    toolName: "elevenlabs_tts",
    model: "elevenlabs-tts",
    capabilities: ["text to speech", "multi-speaker dialogue"],
    description:
      "ElevenLabs Turbo 2.5, Multilingual v2, V4, V4 Turbo dialogue, and V3 text-to-dialogue.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "elevenlabs_ttsfx",
    model: "elevenlabs-sound-effects",
    capabilities: ["sound effects"],
    description: "ElevenLabs sound-effect generation.",
    status: "active",
    evidenceUrl: marketDocs,
  },
  {
    toolName: "veo3_extend_video",
    model: "veo/extend",
    capabilities: ["video extension"],
    description: "Extend a completed Veo 3.1 video with the lite tier.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/veo3-api/extend-video",
  },
  {
    toolName: "veo3_get_4k_video",
    model: "veo/get-4k-video",
    capabilities: ["video upscale"],
    description: "Request a 4K upgrade for a completed Veo 3.1 video.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/veo3-api/get-veo-3-4k-video",
  },
  {
    toolName: "veo3_get_1080p_video",
    model: "veo/get-1080p-video",
    capabilities: ["video upscale"],
    description: "Request a 1080P upgrade for a completed Veo 3.1 video.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/veo3-api/get-veo-3-1080-p-video",
  },
  {
    toolName: "flux3_image",
    model: "flux-3/klein-text-to-image",
    capabilities: ["image generation", "image editing"],
    description: "FLUX 3 Klein text-to-image and edit with 1K to 4K output.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/flux3/klein-text-to-image",
  },
  {
    toolName: "kling_image",
    model: "kling-4-0/image",
    capabilities: ["image generation", "image editing", "long image", "series"],
    description:
      "Kling Image 4.0 generation, series mode, elements, and ecommerce or webpage long images.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kling-4-0/image",
  },
  {
    toolName: "minimax_h3_image",
    model: "minimax-h3/text-to-image",
    capabilities: ["image generation", "image editing"],
    description:
      "MiniMax H3 image text-to-image and edit with up to 16 references and 4K output.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/minimax-h3/text-to-image",
  },
  {
    toolName: "ideogram_image",
    model: "ideogram/v3-text-to-image",
    capabilities: [
      "image generation",
      "image editing",
      "image remix",
      "character",
    ],
    description:
      "Ideogram V3, Character, and 4.6 Dev generation, edit, remix, and character routes.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/ideogram/v3-text-to-image",
  },
  {
    toolName: "muse_image",
    model: "muse/image-2-0",
    capabilities: ["image generation", "image editing", "image combine"],
    description:
      "Muse Image 2.0 generation, editing, and combination from up to 10 images.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/muse/image-2-0",
  },
  {
    toolName: "ltx_video",
    model: "ltx/2-5-fast-text-to-video",
    capabilities: [
      "text to video",
      "image to video",
      "audio to video",
      "audio",
    ],
    description: "LTX 2.5 Fast and Pro video generation with native audio.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/ltx/2-5-fast-text-to-video",
  },
  {
    toolName: "pixverse_video",
    model: "pixverse-v7/text-to-video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "audio",
    ],
    description: "PixVerse V7 and V6 Max video generation.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/pixverse/v7-text-to-video",
  },
  {
    toolName: "vidu_video",
    model: "vidu-q4/image-to-video",
    capabilities: ["image to video", "reference to video", "audio"],
    description:
      "Vidu Q4 image-to-video and reference-to-video generation with synchronized audio.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/vidu-q4/image-to-video",
  },
  {
    toolName: "magi_video",
    model: "magi-2/text-to-video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "audio",
    ],
    description: "MAGI-2 1080p video generation with synchronized sound.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/magi-2/text-to-video",
  },
  {
    toolName: "muse_video",
    model: "muse/video-2-0",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "video continuation",
      "audio",
    ],
    description:
      "Muse Video 2.0 720p video generation with sound from text, references, or a previous shot.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/muse/video-2-0",
  },
  {
    toolName: "happywan_video",
    model: "happywan/video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "video edit",
      "video extend",
      "4K",
      "HDR",
    ],
    description:
      "HappyWan Video and Video Prime multimodal video generation, edit, and extend.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/happywan/video",
  },
  {
    toolName: "longcat_avatar",
    model: "longcat/avatar-1-6",
    capabilities: ["talking avatar", "lip sync"],
    description:
      "LongCat Avatar 1.6 talking and singing avatar video from one image and one audio clip.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/longcat/avatar-1-6",
  },
  {
    toolName: "volcengine_lip_sync",
    model: "volcengine/video-to-video-lip-sync",
    capabilities: ["lip sync", "video to video"],
    description: "Volcengine video-to-video lip sync in lite and basic modes.",
    status: "active",
    evidenceUrl:
      "https://docs.kie.ai/market/volcengine/video-to-video-lip-sync",
  },
  {
    toolName: "wan_27_video",
    model: "wan/2-7-text-to-video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "video edit",
      "audio",
    ],
    description:
      "Wan 2.7 Video text-to-video, image-to-video, reference-to-video, and video edit.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/wan/2-7-text-to-video",
  },
  {
    toolName: "seed_audio",
    model: "bytedance/seed-audio-1-5-text-to-audio",
    capabilities: [
      "audio generation",
      "text to audio",
      "video to audio",
      "audio dubbing",
      "audio separation",
    ],
    description:
      "Seed Audio 1.5 text-to-audio, video-to-audio, video dubbing, and audio separation.",
    status: "active",
    evidenceUrl:
      "https://docs.kie.ai/market/bytedance/seed-audio-1-5-text-to-audio",
  },
  {
    toolName: "gemini_tts",
    model: "google/gemini-3-8-flash-tts",
    capabilities: ["text to speech", "multi-speaker dialogue"],
    description:
      "Gemini TTS with Gemini 2.5 Pro, 3.1 Flash, 3.8 Flash, and 3.8 Flash Lite voices.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/google/gemini-3-8-flash-tts",
  },
  {
    toolName: "nemotron_transcribe",
    model: "nvidia/nemotron-3-5-transcribe",
    capabilities: [
      "audio transcription",
      "translation",
      "word timestamps",
      "speaker labels",
    ],
    description:
      "Nemotron 3.5 Transcribe speech transcription or translation with optional timestamps.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/nvidia/nemotron-3-5-transcribe",
  },
  {
    toolName: "suno_music_api",
    model: "ai-music-api/extend",
    capabilities: ["music editing", "stem separation", "lyrics", "voice"],
    description:
      "Suno Music API operations other than generate: extend, cover, vocals, stems, lyrics, MIDI, music video, sounds, speech, mashup, persona, and voice flows.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/suno-api/extend-music",
  },
  {
    toolName: "seed3d",
    model: "bytedance/seed3d-3-0-image-to-3d",
    capabilities: ["3d generation", "image to 3d", "mesh texturing"],
    description:
      "ByteDance Seed3D 3.0 image-to-3D generation and mesh-to-texture painting.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/bytedance/seed3d-3-0-image-to-3d",
  },
  {
    toolName: "image_upscaler",
    model: "kie/image-upscale",
    capabilities: ["image upscale"],
    description: "Kie Image Upscaler (1x-8x) and Recraft Crisp Upscale.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kie/image-upscale",
  },
  {
    toolName: "video_upscaler",
    model: "video/upscale",
    capabilities: ["video upscale"],
    description:
      "Kie Video Upscaler (1080P-4K) and Topaz Video Upscale (1x-4x).",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kie/video-upscale",
  },
  {
    toolName: "nsfw_moderation",
    model: "kie/nsfw-moderation",
    capabilities: ["content moderation", "nsfw detection"],
    description:
      "KIE NSFW Moderation for text, images, and both at adult, social, or strict scenes.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kie/nsfw-moderation",
  },
  {
    toolName: "kling_video_4",
    model: "kling-4.5-preview/text-to-video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "keyframes",
      "draft to video",
      "audio",
    ],
    description:
      "Kling 4.5 Preview, Kling 4.0, and Kling 4.0 Flash video generation.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kling/v4-5-preview-text-to-video",
  },
  {
    toolName: "kling_o3_video",
    model: "kling-3.0-omni/text-to-video",
    capabilities: [
      "text to video",
      "image to video",
      "reference to video",
      "transformation",
      "audio",
      "multi shot",
    ],
    description:
      "Kling O3 (Kling 3.0 Omni) text, image, reference, and transformation video generation.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kling/v3-omni-text-to-video",
  },
  {
    toolName: "kling_motion_control",
    model: "kling-3.0/motion-control",
    capabilities: ["motion control", "character animation"],
    description: "Kling 3.0 and 2.6 Motion Control character motion transfer.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kling/motion-control-v3",
  },
  {
    toolName: "kling_3_turbo_video",
    model: "kling/v3-turbo-text-to-video",
    capabilities: ["text to video", "image to video", "audio"],
    description:
      "Kling 3.0 Turbo text-to-video and image-to-video generation with audio.",
    status: "active",
    evidenceUrl: "https://docs.kie.ai/market/kling/v3-turbo-text-to-video",
  },
];

export function getCatalogEntry(
  toolName: string,
): ModelCatalogEntry | undefined {
  return MODEL_CATALOG.find((entry) => entry.toolName === toolName);
}

export function filterCatalog(filter?: string): ModelCatalogEntry[] {
  if (!filter?.trim()) return MODEL_CATALOG;
  const terms = filter.toLowerCase().split(/\s+/).filter(Boolean);
  return MODEL_CATALOG.filter((entry) => {
    const searchable = [
      entry.toolName,
      entry.model,
      entry.description,
      ...entry.capabilities,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
