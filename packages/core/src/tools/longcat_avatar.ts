import { LongCatAvatarSchema } from "../schemas/video-new-2.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

const MODEL = "longcat/avatar-1-6";

export const longcatAvatarTool: ToolDef<typeof LongCatAvatarSchema> = {
  name: "longcat_avatar",
  description:
    "Create a talking or singing avatar video with LongCat Avatar 1.6 from one subject image and one audio clip of 1 to 180 seconds, at 480p or 720p. The audio becomes the soundtrack and sets the video length",
  category: "video",
  schema: LongCatAvatarSchema,
  async run(args, ctx) {
    try {
      const request = LongCatAvatarSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const input = compactInput({
        image_url: request.image_url,
        audio_url: request.audio_url,
        prompt: request.prompt,
        resolution: request.resolution,
        seed: request.seed,
        nsfw_checker: request.nsfw_checker,
      });
      return await submitJobTask(ctx, {
        apiType: "longcat-avatar",
        model: MODEL,
        input,
        callBackUrl,
        message: "LongCat Avatar 1.6 task created successfully",
        parameters: {
          model: MODEL,
          resolution: request.resolution ?? "720p",
          ...(request.seed !== undefined && { seed: request.seed }),
        },
      });
    } catch (error) {
      return ctx.formatError("longcat_avatar", error, {
        image_url:
          "Required: public URL of one image of a single speaking subject (JPG, PNG, or WEBP, up to 20 MB, at least 256 px per side)",
        audio_url:
          "Required: public URL of the speech or singing audio (1 to 180 seconds, up to 50 MB)",
        prompt: "Optional, up to 2,000 characters",
        resolution: "480p or 720p (lowercase); default 720p",
        seed: "Optional integer from 0 to 2147483647",
      });
    }
  },
};
