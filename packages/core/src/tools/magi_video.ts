import { MagiVideoSchema } from "../schemas/video-new-1.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const magiVideoTool: ToolDef<typeof MagiVideoSchema> = {
  name: "magi_video",
  description:
    "Generate MAGI-2 1080p videos with synchronized sound from text, first/last frames, or image, video and audio references. Clips are 4-30 seconds; mode and model route automatically. Poll for results.",
  category: "video",
  schema: MagiVideoSchema,
  async run(args, ctx) {
    try {
      const request = MagiVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const hasReferences = Boolean(
        request.reference_image_urls?.length ||
          request.reference_video_urls?.length ||
          request.reference_audio_urls?.length,
      );
      const hasFrames = Boolean(
        request.first_frame_url || request.last_frame_url,
      );
      const mode = hasReferences
        ? "reference-to-video"
        : hasFrames
          ? "image-to-video"
          : "text-to-video";
      const model = `magi-2/${mode}`;
      const aspectRatio =
        mode === "image-to-video"
          ? undefined
          : (request.aspect_ratio ?? "16:9");
      const input = compactInput({
        prompt: request.prompt,
        first_frame_url:
          mode === "image-to-video" ? request.first_frame_url : undefined,
        last_frame_url:
          mode === "image-to-video" ? request.last_frame_url : undefined,
        reference_image_urls:
          mode === "reference-to-video"
            ? request.reference_image_urls
            : undefined,
        reference_video_urls:
          mode === "reference-to-video"
            ? request.reference_video_urls
            : undefined,
        reference_audio_urls:
          mode === "reference-to-video"
            ? request.reference_audio_urls
            : undefined,
        duration: request.duration,
        aspect_ratio: aspectRatio,
        resolution: request.resolution,
        generate_audio: request.generate_audio,
        seed: request.seed,
      });
      return await submitJobTask(ctx, {
        apiType: "magi-video",
        model,
        input,
        callBackUrl,
        message: `MAGI-2 ${mode} task created successfully`,
        parameters: {
          mode,
          model,
          duration: request.duration,
          resolution: request.resolution,
          ...(aspectRatio !== undefined && { aspect_ratio: aspectRatio }),
          generate_audio: request.generate_audio,
          ...(request.seed !== undefined && { seed: request.seed }),
        },
      });
    } catch (error) {
      return ctx.formatError("magi_video", error, {
        prompt: "Required: 1-15000 characters in every mode",
        first_frame_url:
          "Image-to-video: first-frame image URL; selects image-to-video",
        last_frame_url: "Optional last frame; requires first_frame_url",
        reference_image_urls:
          "Reference-to-video: up to 10 image URLs; selects reference-to-video",
        reference_video_urls: "Reference-to-video: up to 5 video URLs",
        reference_audio_urls: "Reference-to-video: up to 5 audio URLs",
        duration: "Integer 4-30 seconds (default 5)",
        aspect_ratio:
          "Text and reference modes only, default 16:9; image-to-video follows the first frame",
        resolution: "Only 1080p is available",
        generate_audio: "Boolean (default true); false for silent video",
      });
    }
  },
};
