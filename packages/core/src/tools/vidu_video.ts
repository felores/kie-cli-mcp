import { ViduVideoSchema } from "../schemas/video-new-1.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const viduVideoTool: ToolDef<typeof ViduVideoSchema> = {
  name: "vidu_video",
  description:
    "Generate Vidu Q4 videos from one first-frame image or from 1-15 reference images with optional reference audio. Clips are 3-16 seconds at 540p-4k with synchronized audio; poll for results.",
  category: "video",
  schema: ViduVideoSchema,
  async run(args, ctx) {
    try {
      const request = ViduVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const mode = request.reference_image_urls?.length
        ? "reference-to-video"
        : "image-to-video";
      const model = `vidu-q4/${mode}`;
      const aspectRatio =
        mode === "reference-to-video"
          ? (request.aspect_ratio ?? "16:9")
          : undefined;
      const input =
        mode === "reference-to-video"
          ? compactInput({
              prompt: request.prompt,
              reference_image_urls: request.reference_image_urls,
              reference_audio_urls: request.reference_audio_urls,
              aspect_ratio: aspectRatio,
              duration: request.duration,
              resolution: request.resolution,
              audio: request.audio,
            })
          : compactInput({
              image_url: request.image_url,
              prompt: request.prompt || undefined,
              duration: request.duration,
              resolution: request.resolution,
              audio: request.audio,
            });
      return await submitJobTask(ctx, {
        apiType: "vidu-video",
        model,
        input,
        callBackUrl,
        message: `Vidu Q4 ${mode} task created successfully`,
        parameters: {
          mode,
          model,
          duration: request.duration,
          resolution: request.resolution,
          ...(aspectRatio !== undefined && { aspect_ratio: aspectRatio }),
          audio: request.audio,
        },
      });
    } catch (error) {
      return ctx.formatError("vidu_video", error, {
        image_url:
          "Image-to-video: first-frame image URL; cannot be combined with reference_image_urls",
        reference_image_urls:
          "Reference-to-video: 1-15 image URLs; requires prompt",
        reference_audio_urls:
          "Reference-to-video only: up to 3 MP3 URLs (3-12 s each)",
        prompt:
          "Required for reference-to-video; optional for image-to-video; max 20000 characters",
        duration: "Integer 3-16 seconds (default 5)",
        resolution: "540p, 720p, 1080p, 2k or 4k (default 720p)",
        aspect_ratio:
          "Reference-to-video only, default 16:9; image-to-video inherits the image ratio",
        audio: "Boolean (default true); false for a silent video",
      });
    }
  },
};
