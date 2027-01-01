import { VolcengineLipSyncSchema } from "../schemas/video-new-2.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

const MODEL = "volcengine/video-to-video-lip-sync";

export const volcengineLipSyncTool: ToolDef<typeof VolcengineLipSyncSchema> = {
  name: "volcengine_lip_sync",
  description:
    "Lip sync an existing video to a vocal audio clip with Volcengine video-to-video lip sync. lite mode for frontal single-person videos, basic mode for complex single-person scenes with optional scene segmentation. Output is MP4 at 25 fps and follows the audio length",
  category: "video",
  schema: VolcengineLipSyncSchema,
  async run(args, ctx) {
    try {
      const request = VolcengineLipSyncSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const input = compactInput({
        mode: request.mode,
        video_url: request.video_url,
        audio_url: request.audio_url,
        separate_vocal: request.separate_vocal,
        open_scenedet: request.open_scenedet,
        align_audio: request.align_audio,
        align_audio_reverse: request.align_audio_reverse,
        templ_start_seconds: request.templ_start_seconds,
      });
      const mode = request.mode ?? "lite";
      return await submitJobTask(ctx, {
        apiType: "volcengine-lip-sync",
        model: MODEL,
        input,
        callBackUrl,
        message: `Volcengine lip sync task created successfully (${mode} mode)`,
        parameters: {
          model: MODEL,
          mode,
        },
      });
    } catch (error) {
      return ctx.formatError("volcengine_lip_sync", error, {
        video_url:
          "Required: video URL, 360p to 1080p, MOV, MP4, or HDR, max 500 MB",
        audio_url:
          "Required: pure vocal audio URL, up to 240 seconds in lite mode or 210 seconds in basic mode, max 10 MB",
        mode: "lite (default) or basic",
        open_scenedet: "basic mode only",
        align_audio: "lite mode only",
        align_audio_reverse: "lite mode only; requires align_audio to be true",
        templ_start_seconds: "lite mode only; seconds, minimum 0",
      });
    }
  },
};
