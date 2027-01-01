import { createHash, randomUUID } from "crypto";
import type { z } from "zod";
import { getCatalogEntry } from "./model-catalog.js";
import {
  creditsToUsd,
  type PriceState,
  priceRequest,
  type UsdConversion,
} from "./pricing/rate-card.js";
import { SUNO_MUSIC_API_MODEL_IDS } from "./schemas/audio-new.js";
import type { ToolDef } from "./tools/types.js";

export interface PreparedPlanItem {
  index: number;
  tool: string;
  model: string;
  mode: string;
  outputCount: number;
  userSettings: Record<string, unknown>;
  appliedDefaults: Record<string, unknown>;
  effectiveSettings: Record<string, unknown>;
  price: PriceState;
}

export interface PreparedGenerationPlan {
  id: string;
  createdAt: string;
  expiresAt: string;
  defaultProfile: "safe";
  maxConcurrency: number;
  items: PreparedPlanItem[];
  total: {
    credits?: number;
    usd?: UsdConversion;
    status: "exact" | "unknown";
  };
  requestHash: string;
}

const POLICY_DEFAULTS: Record<string, Record<string, unknown>> = {
  "image-fast": { model: "nano-banana-2-lite", resolution: "1K" },
  "seedance-safe": { resolution: "720p", duration: 5, generate_audio: false },
  "kling-safe": { mode: "std", duration: "5", sound: false },
  "veo-fast": { model: "veo3_lite", resolution: "720p" },
  "hailuo-safe": { duration: 5, aspectRatio: "16:9" },
};

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export function hashPlanPayload(
  payload: Omit<PreparedGenerationPlan, "id" | "requestHash">,
): string {
  return createHash("sha256").update(stableJson(payload)).digest("hex");
}

function hasValues(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0;
}

/** Mirrors provider route selection without exposing incidental quality/style fields as a mode. */
export function resolveGenerationMode(
  tool: string,
  args: Record<string, unknown>,
): string {
  switch (tool) {
    case "nano_banana_image":
      if (typeof args.operation === "string" && args.operation !== "generate")
        return args.operation;
      return hasValues(args.image_input) ? "image-to-image" : "text-to-image";
    case "bytedance_seedream_image":
      if (args.image_url || args.operation === "layer-decomposition")
        return "layer-decomposition";
      return hasValues(args.image_urls) ? "image-to-image" : "text-to-image";
    case "qwen_image":
      return hasValues(args.image_urls) ? "image-to-image" : "text-to-image";
    case "wan_image":
    case "gpt_image":
      return hasValues(args.input_urls) ? "image-to-image" : "text-to-image";
    case "flux_kontext_image":
      return args.inputImage ? "image-to-image" : "text-to-image";
    case "flux2_image":
      return hasValues(args.input_urls) ? "image-to-image" : "text-to-image";
    case "midjourney_generate": {
      const taskTypeModes: Record<string, string> = {
        mj_txt2img: "text-to-image",
        mj_img2img: "image-to-image",
        mj_style_reference: "style-reference",
        mj_omni_reference: "omni-reference",
        mj_video: "image-to-video",
        mj_video_hd: "image-to-hd-video",
      };
      if (typeof args.taskType === "string" && taskTypeModes[args.taskType]) {
        return taskTypeModes[args.taskType];
      }
      if (args.ow) return "omni-reference";
      if (args.motion || args.videoBatchSize || args.high_definition_video) {
        return args.high_definition_video
          ? "image-to-hd-video"
          : "image-to-video";
      }
      return args.fileUrl || hasValues(args.fileUrls)
        ? "image-to-image"
        : "text-to-image";
    }
    case "grok_imagine":
      if (typeof args.generation_mode === "string") return args.generation_mode;
      if (args.extend_at !== undefined) return "extend";
      if (args.task_id && !args.prompt && !hasValues(args.image_urls))
        return "upscale";
      return args.task_id || hasValues(args.image_urls)
        ? "image-to-video"
        : "text-to-video";
    case "hailuo_video":
      return args.imageUrl
        ? "image-to-video"
        : hasValues(args.referenceImageUrls) ||
            hasValues(args.referenceVideoUrls) ||
            hasValues(args.referenceAudioUrls)
          ? "reference-to-video"
          : "text-to-video";
    case "bytedance_seedance_video":
      return args.first_frame_url
        ? "image-to-video"
        : hasValues(args.reference_image_urls) ||
            hasValues(args.reference_video_urls) ||
            hasValues(args.reference_audio_urls)
          ? "reference-to-video"
          : "text-to-video";
    case "veo3_generate_video":
      if (hasValues(args.imageUrls))
        return args.imageUrls.length === 3
          ? "reference-to-video"
          : "image-to-video";
      return "text-to-video";
    case "kling_video":
      return args.multi_shots
        ? "multi-shot"
        : hasValues(args.image_urls)
          ? "image-to-video"
          : "text-to-video";
    case "wan_video":
      return hasValues(args.reference_file_urls)
        ? "file-to-video"
        : hasValues(args.reference_link_urls)
          ? "link-to-video"
          : hasValues(args.reference_image_urls) ||
              hasValues(args.reference_video_urls) ||
              hasValues(args.reference_audio_urls)
            ? "reference-to-video"
            : args.first_frame_url || args.last_frame_url
              ? "image-to-video"
              : "text-to-video";
    case "happyhorse_video":
      if (typeof args.mode === "string") return args.mode;
      return hasValues(args.reference_image)
        ? "reference-to-video"
        : hasValues(args.image_urls)
          ? "image-to-video"
          : "text-to-video";
    case "wan_animate":
      return args.mode === "replace" ? "character-replacement" : "animation";
    case "gemini_omni":
      return args.operation === "character"
        ? "character"
        : args.operation === "audio"
          ? "audio"
          : args.operation === "extend"
            ? "video-extend"
            : "video";
    case "infinitalk_lip_sync":
    case "kling_avatar":
    case "omnihuman_video":
      return "lip-sync";
    case "runway_aleph_video":
      return "video-edit";
    case "topaz_upscale_image":
      return "upscale";
    case "ideogram_reframe":
      return "reframe";
    case "recraft_remove_background":
      return "background-removal";
    case "suno_generate_music":
      return "music-generation";
    case "elevenlabs_tts":
      return "text-to-speech";
    case "elevenlabs_ttsfx":
      return "sound-effects";
    case "flux3_image":
      return hasValues(args.image_urls) ? "image-to-image" : "text-to-image";
    case "kling_image":
      if (args.skill !== undefined) return "long-image";
      return String(args.mode ?? "default");
    case "minimax_h3_image":
      return hasValues(args.image_urls) ? "image-to-image" : "text-to-image";
    case "ideogram_image":
      return String(args.operation ?? "generate");
    case "muse_image":
      return hasValues(args.images) ? "edit" : "text-to-image";
    case "ltx_video":
      return args.audio_url
        ? "audio-to-video"
        : args.image_url
          ? "image-to-video"
          : "text-to-video";
    case "pixverse_video":
      return hasValues(args.image_references) ||
        hasValues(args.video_references) ||
        hasValues(args.audio_references)
        ? "reference-to-video"
        : hasValues(args.image_urls)
          ? "image-to-video"
          : "text-to-video";
    case "vidu_video":
      return hasValues(args.reference_image_urls)
        ? "reference-to-video"
        : "image-to-video";
    case "magi_video":
      return hasValues(args.reference_image_urls) ||
        hasValues(args.reference_video_urls) ||
        hasValues(args.reference_audio_urls)
        ? "reference-to-video"
        : args.first_frame_url || args.last_frame_url
          ? "image-to-video"
          : "text-to-video";
    case "muse_video":
      return args.previous_video
        ? "video-continuation"
        : hasValues(args.reference_images) ||
            hasValues(args.reference_videos) ||
            hasValues(args.reference_audios)
          ? "reference-to-video"
          : "text-to-video";
    case "happywan_video":
      if (args.reference_task_type === "edit") return "video-edit";
      if (args.reference_task_type === "extend") return "video-extend";
      if (args.reference_task_type === "reference") return "reference-to-video";
      if (
        hasValues(args.reference_image_urls) ||
        hasValues(args.reference_video_urls) ||
        hasValues(args.reference_audio_urls)
      )
        return "reference-to-video";
      return args.first_frame_url || args.last_frame_url
        ? "image-to-video"
        : "text-to-video";
    case "longcat_avatar":
    case "volcengine_lip_sync":
      return "lip-sync";
    case "wan_27_video":
      if (typeof args.mode === "string") return args.mode;
      if (args.video_url) return "video-edit";
      if (
        args.reference_image !== undefined ||
        args.reference_video !== undefined
      )
        return "reference-to-video";
      return args.first_frame_url || args.first_frame
        ? "image-to-video"
        : "text-to-video";
    case "seed_audio":
      if (args.audio_url && !args.video_url && !args.target_language)
        return "audio-separation";
      if (args.target_language) return "video-dubbing";
      if (args.video_url) return "video-to-audio";
      return "text-to-audio";
    case "gemini_tts":
      return "text-to-speech";
    case "nemotron_transcribe":
      return "transcription";
    case "suno_music_api":
      return String(args.operation);
    case "seed3d":
      return args.mesh_url ? "mesh-to-texture" : "image-to-3d";
    case "image_upscaler":
      return args.model === "recraft" ? "crisp-upscale" : "upscale";
    case "video_upscaler":
      return args.model === "topaz" ? "topaz-upscale" : "upscale";
    case "nsfw_moderation":
      return "moderation";
    case "kling_video_4": {
      const model = String(args.model ?? "4.5-preview");
      if (model === "4.5-preview") {
        if (args.draft_task_id !== undefined) return "draft-to-video";
        if (hasValues(args.image_urls)) return "reference-to-video";
        if (args.first_frame_url) return "image-to-video";
        return "text-to-video";
      }
      const reference =
        hasValues(args.image_urls) ||
        hasValues(args.video_urls) ||
        hasValues(args.elements) ||
        (model === "4.0" && hasValues(args.voices));
      return reference ? "reference-to-video" : "keyframe-to-video";
    }
    case "kling_o3_video":
      return String(args.mode);
    case "kling_motion_control":
      return "motion-control";
    case "kling_3_turbo_video":
      return hasValues(args.image_urls) ? "image-to-video" : "text-to-video";
    case "veo3_extend_video":
      return "video-extend";
    case "veo3_get_4k_video":
    case "veo3_get_1080p_video":
      return "video-upscale";
    default:
      return "generate";
  }
}

function resolveModel(tool: string, parsed: Record<string, unknown>): string {
  const catalog = getCatalogEntry(tool);
  if (tool === "nano_banana_image") {
    if (typeof parsed.operation === "string" && parsed.operation !== "generate")
      return `nano-banana-3-${parsed.operation}`;
    return String(parsed.model);
  }
  if (
    tool === "veo3_generate_video" ||
    tool === "wan_video" ||
    tool === "wan_image" ||
    tool === "suno_generate_music"
  )
    return String(parsed.model);
  if (tool === "hailuo_video") return String(parsed.model ?? "minimax-h3");
  if (tool === "happywan_video")
    return String(parsed.model ?? "happywan/video");
  if (tool === "gemini_tts")
    return String(parsed.model ?? "google/gemini-3-8-flash-tts");
  if (tool === "suno_music_api") {
    const operation = parsed.operation as keyof typeof SUNO_MUSIC_API_MODEL_IDS;
    return SUNO_MUSIC_API_MODEL_IDS[operation] ?? catalog?.model ?? tool;
  }
  const mode = resolveGenerationMode(tool, parsed);
  if (tool === "flux3_image")
    return mode === "image-to-image"
      ? "flux-3/klein-edit-image"
      : "flux-3/klein-text-to-image";
  if (tool === "kling_image")
    return mode === "long-image" ? "kling-4-0/long-image" : "kling-4-0/image";
  if (tool === "minimax_h3_image")
    return mode === "image-to-image"
      ? "minimax-h3/image-edit"
      : "minimax-h3/text-to-image";
  if (tool === "ideogram_image") {
    const variant = String(parsed.model ?? "v3");
    const routes: Record<string, string> = {
      "v3:generate": "ideogram/v3-text-to-image",
      "v3:edit": "ideogram/v3-edit",
      "v3:remix": "ideogram/v3-remix",
      "character:generate": "ideogram/character",
      "character:edit": "ideogram/character-edit",
      "character:remix": "ideogram/character-remix",
      "v4.6:generate": "ideogram/v4-6-dev-text-to-image",
      "v4.6:edit": "ideogram/v4-6-dev-edit",
    };
    return routes[`${variant}:${mode}`] ?? catalog?.model ?? tool;
  }
  if (tool === "ltx_video")
    return `ltx/2-5-${String(parsed.quality ?? "fast")}-${mode}`;
  if (tool === "pixverse_video")
    return `${String(parsed.model ?? "pixverse-v7")}/${mode}`;
  if (tool === "vidu_video") return `vidu-q4/${mode}`;
  if (tool === "magi_video") return `magi-2/${mode}`;
  if (tool === "wan_27_video") {
    const suffix: Record<string, string> = {
      "text-to-video": "2-7-text-to-video",
      "image-to-video": "2-7-image-to-video",
      "reference-to-video": "2-7-r2v",
      "video-edit": "2-7-videoedit",
    };
    return `wan/${suffix[mode] ?? "2-7-text-to-video"}`;
  }
  if (tool === "seed_audio") return `bytedance/seed-audio-1-5-${mode}`;
  if (tool === "seed3d")
    return mode === "mesh-to-texture"
      ? "bytedance/seed3d-3-0-mesh-to-texture"
      : "bytedance/seed3d-3-0-image-to-3d";
  if (tool === "image_upscaler")
    return mode === "crisp-upscale"
      ? "recraft/crisp-upscale"
      : "kie/image-upscale";
  if (tool === "video_upscaler")
    return mode === "topaz-upscale" ? "topaz/video-upscale" : "video/upscale";
  if (tool === "kling_video_4") {
    const variant = String(parsed.model ?? "4.5-preview");
    if (variant === "4.5-preview") return `kling-4.5-preview/${mode}`;
    if (variant === "4.0-flash") return `kling-4.0/flash-${mode}`;
    return `kling-4.0/${mode}`;
  }
  if (tool === "kling_o3_video") return `kling-3.0-omni/${mode}`;
  if (tool === "kling_motion_control")
    return parsed.model === "2.6"
      ? "kling-2.6/motion-control"
      : "kling-3.0/motion-control";
  if (tool === "kling_3_turbo_video")
    return `kling/v3-turbo-${mode === "image-to-video" ? "image" : "text"}-to-video`;
  if (tool === "gpt_image")
    return parsed.version === "2.6"
      ? `gpt-image-2-6/${parsed.model ?? "flare"}-${mode}`
      : `gpt-image-2-5-${parsed.model ?? "flare"}-${mode}`;
  if (tool === "bytedance_seedream_image")
    return `seedream/${parsed.version ?? "5-pro"}-${mode}`;
  if (tool === "qwen_image") {
    if (parsed.model === "qwen3-5") return `qwen3-5/${mode}`;
    if (parsed.model === "qwen2-1") return `qwen2-1/${mode}`;
    return `qwen3/${parsed.model === "qwen3-pro" ? "pro-" : ""}${mode}`;
  }
  if (tool === "happyhorse_video") return `happyhorse-1-1/${mode}`;
  return catalog?.model ?? tool;
}

function resolveOutputCount(args: Record<string, unknown>): number {
  for (const key of [
    "n",
    "max_images",
    "num_images",
    "count",
    "videoBatchSize",
    "repeat",
  ]) {
    const value = args[key];
    const count = typeof value === "number" ? value : Number(value);
    if (Number.isInteger(count) && count > 0) return count;
  }
  return 1;
}

function toolSchemaDefaults(
  schema: z.ZodTypeAny,
  before: Record<string, unknown>,
  parsed: Record<string, unknown>,
): Record<string, unknown> {
  const defaults: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (!(key in before)) defaults[key] = value;
  }
  return defaults;
}

export function prepareGenerationPlan(
  requestedItems: Array<{ tool: string; args: Record<string, unknown> }>,
  tools: Map<string, ToolDef>,
  options: {
    defaultProfile?: "safe";
    maxConcurrency?: number;
    expiresInSeconds?: number;
  } = {},
): PreparedGenerationPlan {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + (options.expiresInSeconds ?? 15 * 60) * 1000,
  ).toISOString();
  const maxConcurrency = Math.min(4, Math.max(1, options.maxConcurrency ?? 4));
  const defaultProfile = options.defaultProfile ?? "safe";
  const items = requestedItems.map((requested, index) => {
    const tool = tools.get(requested.tool);
    const catalog = getCatalogEntry(requested.tool);
    if (!tool || !catalog)
      throw new Error(`Unsupported generation tool: ${requested.tool}`);
    const profileDefaults = catalog.defaultProfile
      ? (POLICY_DEFAULTS[catalog.defaultProfile] ?? {})
      : {};
    const isHailuoNonTextMode =
      requested.tool === "hailuo_video" &&
      (requested.args.imageUrl ||
        hasValues(requested.args.referenceImageUrls) ||
        hasValues(requested.args.referenceVideoUrls) ||
        hasValues(requested.args.referenceAudioUrls));
    const applicableProfileDefaults = isHailuoNonTextMode
      ? Object.fromEntries(
          Object.entries(profileDefaults).filter(
            ([key]) => key !== "aspectRatio",
          ),
        )
      : profileDefaults;
    const policyApplied = Object.fromEntries(
      Object.entries(applicableProfileDefaults).filter(
        ([key]) => requested.args[key] === undefined,
      ),
    );
    const beforeParse = { ...policyApplied, ...requested.args };
    const parsed = tool.schema.parse(beforeParse) as Record<string, unknown>;
    if (requested.tool === "wan_image" && parsed.n === undefined)
      parsed.n = parsed.enable_sequential ? 12 : 4;
    if (
      requested.tool === "gpt_image" &&
      parsed.resolution === undefined &&
      !(parsed.version === "2.6" && parsed.model === "economy")
    )
      parsed.resolution = "1K";
    const appliedDefaults = {
      ...policyApplied,
      ...toolSchemaDefaults(tool.schema, beforeParse, parsed),
    };
    const model = resolveModel(requested.tool, parsed);
    const mode = resolveGenerationMode(requested.tool, parsed);
    const outputCount = resolveOutputCount(parsed);
    const price = priceRequest(
      requested.tool,
      { ...parsed, outputCount },
      model,
      mode,
    );
    return {
      index,
      tool: requested.tool,
      model,
      mode,
      outputCount,
      userSettings: requested.args,
      appliedDefaults,
      effectiveSettings: parsed,
      price,
    };
  });
  const exact = items.every((item) => item.price.status === "exact");
  const totalCredits = exact
    ? items.reduce((sum, item) => sum + (item.price.credits ?? 0), 0)
    : undefined;
  const payload = {
    createdAt,
    expiresAt,
    defaultProfile,
    maxConcurrency,
    items,
    total: exact
      ? {
          credits: totalCredits,
          usd: creditsToUsd(totalCredits ?? 0),
          status: "exact" as const,
        }
      : { status: "unknown" as const },
  };
  return {
    id: randomUUID(),
    ...payload,
    requestHash: hashPlanPayload(payload),
  };
}
