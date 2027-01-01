import { KlingMotionControlSchema } from "../schemas/kling-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const klingMotionControlTool: ToolDef<typeof KlingMotionControlSchema> =
  {
    name: "kling_motion_control",
    description:
      "Transfer motion from a reference video to a character photo with Kling 3.0 or 2.6 Motion Control. Provide exactly one image URL and one video URL; 720p or 1080p output. Poll for results.",
    category: "video",
    schema: KlingMotionControlSchema,
    async run(args, ctx) {
      try {
        const request = KlingMotionControlSchema.parse(args);
        const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
        const model =
          request.model === "2.6"
            ? "kling-2.6/motion-control"
            : "kling-3.0/motion-control";
        const characterOrientation =
          request.character_orientation ??
          (request.model === "3.0" ? "video" : undefined);
        const input = compactInput({
          prompt: request.prompt,
          input_urls: request.input_urls,
          video_urls: request.video_urls,
          mode: request.mode,
          character_orientation: characterOrientation,
        });
        return await submitJobTask(ctx, {
          apiType: "kling-motion-control",
          model,
          input,
          callBackUrl,
          message: `Kling ${request.model} Motion Control task created successfully`,
          parameters: {
            model,
            mode: request.mode,
            character_orientation: characterOrientation,
            ...(request.prompt !== undefined && {
              prompt:
                request.prompt.length > 100
                  ? `${request.prompt.slice(0, 100)}...`
                  : request.prompt,
            }),
          },
        });
      } catch (error) {
        return ctx.formatError("kling_motion_control", error, {
          model: "3.0 (default) or 2.6",
          prompt: "Optional: up to 2500 characters",
          input_urls: "Required: exactly one reference image URL",
          video_urls: "Required: exactly one motion reference video URL",
          mode: "720p (default) or 1080p",
          character_orientation:
            "image or video; required for model 2.6, optional with default video for model 3.0",
        });
      }
    },
  };
