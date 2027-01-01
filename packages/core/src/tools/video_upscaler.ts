import { VideoUpscalerSchema } from "../schemas/utility-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const videoUpscalerTool: ToolDef<typeof VideoUpscalerSchema> = {
  name: "video_upscaler",
  description:
    "Upscale videos with Kie Video Upscaler (output box 1080P/2K/4K) or Topaz Video Upscale (1x/2x/4x)",
  category: "utility",
  schema: VideoUpscalerSchema,
  async run(args, ctx) {
    try {
      const request = VideoUpscalerSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const isTopaz = request.model === "topaz";
      const model = isTopaz ? "topaz/video-upscale" : "video/upscale";
      const input = isTopaz
        ? compactInput({
            video_url: request.video_url,
            upscale_factor: request.upscale_factor ?? "2",
            nsfw_checker: request.nsfw_checker,
          })
        : compactInput({
            video_url: request.video_url,
            resolution: request.resolution ?? "2K",
          });

      return await submitJobTask(ctx, {
        apiType: "video-upscaler",
        model,
        input,
        callBackUrl,
        message: `${isTopaz ? "Topaz Video Upscale" : "Kie Video Upscaler"} task created successfully`,
        parameters: { model, ...input },
      });
    } catch (error) {
      return ctx.formatError("video_upscaler", error, {
        model: 'Optional: "kie" (default) or "topaz"',
        video_url:
          "Required: publicly downloadable video URL (MP4, MOV or MKV; up to 50 MB)",
        resolution:
          'Kie only: "1080P", "2K" (default) or "4K". Omit for model "topaz".',
        upscale_factor:
          'Topaz only: "1", "2" (default) or "4". Omit for model "kie".',
        nsfw_checker:
          'Topaz only: optional boolean NSFW filter setting. Omit for model "kie".',
        callBackUrl:
          "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
      });
    }
  },
};
