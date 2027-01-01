import { Kling3TurboVideoSchema } from "../schemas/kling-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const kling3TurboVideoTool: ToolDef<typeof Kling3TurboVideoSchema> = {
  name: "kling_3_turbo_video",
  description:
    "Generate Kling 3.0 Turbo videos from text or one image with 3-15 second duration, 720p/1080p output, and an always-on audio track. Routes to text-to-video or image-to-video from image_urls; poll for results.",
  category: "video",
  schema: Kling3TurboVideoSchema,
  async run(args, ctx) {
    try {
      const request = Kling3TurboVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const hasImage = Boolean(request.image_urls?.length);
      const mode = hasImage ? "image-to-video" : "text-to-video";
      const model = `kling/v3-turbo-${mode}`;
      const duration = String(request.duration);
      const input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        duration,
        aspect_ratio: hasImage ? undefined : request.aspect_ratio,
        resolution: request.resolution,
      });
      return await submitJobTask(ctx, {
        apiType: "kling-3-turbo-video",
        model,
        input,
        callBackUrl,
        message: `Kling 3.0 Turbo ${mode} task created successfully`,
        parameters: {
          mode,
          model,
          duration,
          resolution: request.resolution,
          ...(!hasImage && request.aspect_ratio !== undefined
            ? { aspect_ratio: request.aspect_ratio }
            : {}),
          ...(request.prompt.length > 100
            ? { prompt: `${request.prompt.slice(0, 100)}...` }
            : { prompt: request.prompt }),
        },
      });
    } catch (error) {
      return ctx.formatError("kling_3_turbo_video", error, {
        prompt: "Required: up to 2500 characters",
        image_urls:
          "Optional: exactly one image URL; selects image-to-video and excludes aspect_ratio",
        duration: "Required: 3 to 15 seconds",
        aspect_ratio:
          "Required for text-to-video: 1:1, 9:16, or 16:9; not accepted with image_urls",
        resolution: "Required: 720p or 1080p",
      });
    }
  },
};
