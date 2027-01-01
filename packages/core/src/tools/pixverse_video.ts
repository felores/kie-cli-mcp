import { PixverseVideoSchema } from "../schemas/video-new-1.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const pixverseVideoTool: ToolDef<typeof PixverseVideoSchema> = {
  name: "pixverse_video",
  description:
    "Generate PixVerse V7 or V6 Max videos from text, one image, or V7 reference images, videos and audio. Duration, resolution and audio follow the selected model; poll for results.",
  category: "video",
  schema: PixverseVideoSchema,
  async run(args, ctx) {
    try {
      const request = PixverseVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const isV6 = request.model === "pixverse-v6-max";
      const hasReferences = Boolean(
        request.image_references?.length ||
          request.video_references?.length ||
          request.audio_references?.length,
      );
      const mode = hasReferences
        ? "reference-to-video"
        : request.image_urls?.length
          ? "image-to-video"
          : "text-to-video";
      const model = `${request.model}/${mode}`;
      const duration = request.duration ?? (isV6 ? undefined : 10);
      const quality = request.quality ?? (isV6 ? undefined : "1080p");
      const generateAudio = request.generate_audio_switch ?? !isV6;
      const aspectRatio =
        mode === "image-to-video"
          ? undefined
          : (request.aspect_ratio ?? "16:9");
      const input = compactInput({
        prompt: request.prompt || undefined,
        image_urls: mode === "image-to-video" ? request.image_urls : undefined,
        image_references:
          mode === "reference-to-video" ? request.image_references : undefined,
        video_references:
          mode === "reference-to-video" ? request.video_references : undefined,
        audio_references:
          mode === "reference-to-video" ? request.audio_references : undefined,
        aspect_ratio: aspectRatio,
        duration,
        quality,
        generate_audio_switch: generateAudio,
        seed: request.seed,
      });
      return await submitJobTask(ctx, {
        apiType: "pixverse-video",
        model,
        input,
        callBackUrl,
        message: `PixVerse ${request.model} ${mode} task created successfully`,
        parameters: {
          mode,
          model,
          ...(aspectRatio !== undefined && { aspect_ratio: aspectRatio }),
          ...(duration !== undefined && { duration }),
          ...(quality !== undefined && { quality }),
          generate_audio_switch: generateAudio,
          ...(request.seed !== undefined && { seed: request.seed }),
        },
      });
    } catch (error) {
      return ctx.formatError("pixverse_video", error, {
        model: "pixverse-v7 (default) or pixverse-v6-max",
        prompt:
          "Required for text and reference modes; optional for V7 image-to-video",
        image_urls: "Exactly one image URL; selects image-to-video",
        image_references:
          "V7 only: up to 30 {image_url, ref_name} references; selects reference-to-video",
        video_references: "V7 only: up to 5 {video_url, ref_name} references",
        audio_references:
          "V7 only: up to 5 {audio_url, ref_name} references; needs an image or video reference",
        aspect_ratio:
          "Text and reference modes; V7 default 16:9; V6 Max text requires it; V7 reference also accepts auto",
        duration: "V7: 3-60 (default 10); V6 Max: 1-15 required",
        quality:
          "V7: 480p/720p/1080p/2k (default 1080p); V6 Max: 360p/540p/720p/1080p required",
        generate_audio_switch: "V7 default true; V6 Max default false",
        seed: "V6 Max only, 0-2147483647",
      });
    }
  },
};
