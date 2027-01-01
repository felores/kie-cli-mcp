import { bytedanceSeedanceVideoTool } from "./bytedance_seedance_video.js";
import { bytedanceSeedreamImageTool } from "./bytedance_seedream_image.js";
import { elevenlabsTtsTool } from "./elevenlabs_tts.js";
import { elevenlabsTtsfxTool } from "./elevenlabs_ttsfx.js";
import { finalizeUploadTool } from "./finalize_upload.js";
import { fluxKontextImageTool } from "./flux_kontext_image.js";
import { flux2ImageTool } from "./flux2_image.js";
import { flux3ImageTool } from "./flux3_image.js";
import { geminiOmniTool } from "./gemini_omni.js";
import { geminiTtsTool } from "./gemini_tts.js";
import { getTaskStatusTool } from "./get_task_status.js";
import { getUploadUrlTool } from "./get_upload_url.js";
import { gptImageTool } from "./gpt_image.js";
import { grokImagineTool } from "./grok_imagine.js";
import { hailuoVideoTool } from "./hailuo_video.js";
import { happyhorseVideoTool } from "./happyhorse_video.js";
import { happywanVideoTool } from "./happywan_video.js";
import { ideogramImageTool } from "./ideogram_image.js";
import { ideogramReframeTool } from "./ideogram_reframe.js";
import { imageUpscalerTool } from "./image_upscaler.js";
import { infinitalkLipSyncTool } from "./infinitalk_lip_sync.js";
import { kling3TurboVideoTool } from "./kling_3_turbo_video.js";
import { klingAvatarTool } from "./kling_avatar.js";
import { klingImageTool } from "./kling_image.js";
import { klingMotionControlTool } from "./kling_motion_control.js";
import { klingO3VideoTool } from "./kling_o3_video.js";
import { klingVideoTool } from "./kling_video.js";
import { klingVideo4Tool } from "./kling_video_4.js";
import { listModelsTool } from "./list_models.js";
import { listTasksTool } from "./list_tasks.js";
import { longcatAvatarTool } from "./longcat_avatar.js";
import { ltxVideoTool } from "./ltx_video.js";
import { magiVideoTool } from "./magi_video.js";
import { midjourneyGenerateTool } from "./midjourney_generate.js";
import { minimaxH3ImageTool } from "./minimax_h3_image.js";
import { museImageTool } from "./muse_image.js";
import { museVideoTool } from "./muse_video.js";
import { nanoBananaImageTool } from "./nano_banana_image.js";
import { nemotronTranscribeTool } from "./nemotron_transcribe.js";
import { nsfwModerationTool } from "./nsfw_moderation.js";
import { omniHumanVideoTool } from "./omnihuman_video.js";
import { pixverseVideoTool } from "./pixverse_video.js";
import { prepareMediaGenerationTool } from "./prepare_media_generation.js";
import { qwenImageTool } from "./qwen_image.js";
import { recraftRemoveBackgroundTool } from "./recraft_remove_background.js";
import { runwayAlephVideoTool } from "./runway_aleph_video.js";
import { seedAudioTool } from "./seed_audio.js";
import { seed3dTool } from "./seed3d.js";
import { submitMediaGenerationTool } from "./submit_media_generation.js";
import { sunoGenerateMusicTool } from "./suno_generate_music.js";
import { sunoMusicApiTool } from "./suno_music_api.js";
import { topazUpscaleImageTool } from "./topaz_upscale_image.js";
import type { ToolDef } from "./types.js";
import { uploadFileTool } from "./upload_file.js";
import { UPLOAD_WIDGET_URI, uploadWidgetTool } from "./upload_widget.js";
import { veo3ExtendVideoTool } from "./veo3_extend_video.js";
import { veo3GenerateVideoTool } from "./veo3_generate_video.js";
import { veo3Get4kVideoTool } from "./veo3_get_4k_video.js";
import { veo3Get1080pVideoTool } from "./veo3_get_1080p_video.js";
import { videoUpscalerTool } from "./video_upscaler.js";
import { viduVideoTool } from "./vidu_video.js";
import { volcengineLipSyncTool } from "./volcengine_lip_sync.js";
import { waitForTaskTool } from "./wait_for_task.js";
import { wan27VideoTool } from "./wan_27_video.js";
import { wanAnimateTool } from "./wan_animate.js";
import { wanImageTool } from "./wan_image.js";
import { wanVideoTool } from "./wan_video.js";
import { zImageTool } from "./z_image.js";

export * from "./types.js";

/**
 * The registry: the single source of truth for every Kie.ai tool.
 * Both the MCP server and the CLI iterate this array, so a tool added here
 * automatically appears in both surfaces.
 */
export const TOOL_REGISTRY: ToolDef[] = [
  bytedanceSeedanceVideoTool,
  bytedanceSeedreamImageTool,
  elevenlabsTtsTool,
  elevenlabsTtsfxTool,
  flux2ImageTool,
  finalizeUploadTool,
  fluxKontextImageTool,
  flux3ImageTool,
  getTaskStatusTool,
  getUploadUrlTool,
  geminiOmniTool,
  geminiTtsTool,
  gptImageTool,
  grokImagineTool,
  hailuoVideoTool,
  happyhorseVideoTool,
  happywanVideoTool,
  ideogramImageTool,
  ideogramReframeTool,
  imageUpscalerTool,
  infinitalkLipSyncTool,
  kling3TurboVideoTool,
  klingAvatarTool,
  klingImageTool,
  klingMotionControlTool,
  klingO3VideoTool,
  klingVideoTool,
  klingVideo4Tool,
  listModelsTool,
  listTasksTool,
  longcatAvatarTool,
  ltxVideoTool,
  magiVideoTool,
  midjourneyGenerateTool,
  minimaxH3ImageTool,
  museImageTool,
  museVideoTool,
  nanoBananaImageTool,
  nemotronTranscribeTool,
  nsfwModerationTool,
  omniHumanVideoTool,
  pixverseVideoTool,
  qwenImageTool,
  prepareMediaGenerationTool,
  recraftRemoveBackgroundTool,
  runwayAlephVideoTool,
  seed3dTool,
  seedAudioTool,
  sunoGenerateMusicTool,
  sunoMusicApiTool,
  submitMediaGenerationTool,
  topazUpscaleImageTool,
  uploadFileTool,
  uploadWidgetTool,
  veo3GenerateVideoTool,
  veo3Get1080pVideoTool,
  veo3Get4kVideoTool,
  veo3ExtendVideoTool,
  videoUpscalerTool,
  viduVideoTool,
  volcengineLipSyncTool,
  waitForTaskTool,
  wan27VideoTool,
  wanAnimateTool,
  wanVideoTool,
  zImageTool,
  wanImageTool,
];

export function getTool(name: string): ToolDef | undefined {
  return TOOL_REGISTRY.find((t) => t.name === name);
}

export { getUploadUrlTool, UPLOAD_WIDGET_URI };
