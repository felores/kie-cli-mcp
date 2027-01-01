import { LtxVideoSchema } from "../schemas/video-new-1.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const ltxVideoTool: ToolDef<typeof LtxVideoSchema> = {
  name: "ltx_video",
  description:
    "Generate LTX 2.5 videos with native audio using fast (720p-1440p, 6-20 s) or pro (720p/1080p, 6/8/10 s) from text, a first-frame image, or an audio clip. Mode and model route automatically; poll for results.",
  category: "video",
  schema: LtxVideoSchema,
  async run(args, ctx) {
    try {
      const request = LtxVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const mode = request.audio_url
        ? "audio-to-video"
        : request.image_url
          ? "image-to-video"
          : "text-to-video";
      const model = `ltx/2-5-${request.quality}-${mode}`;
      const aspectRatio =
        mode === "text-to-video" ? (request.aspect_ratio ?? "16:9") : undefined;
      const input = compactInput({
        prompt: request.prompt,
        image_url: request.image_url,
        audio_url: request.audio_url,
        resolution: request.resolution,
        fps: request.fps,
        duration: request.duration,
        aspect_ratio: aspectRatio,
        seed: request.seed,
      });
      return await submitJobTask(ctx, {
        apiType: "ltx-video",
        model,
        input,
        callBackUrl,
        message: `LTX 2.5 ${request.quality} ${mode} task created successfully`,
        parameters: {
          mode,
          model,
          quality: request.quality,
          resolution: request.resolution,
          fps: request.fps,
          ...(request.duration !== undefined && {
            duration: request.duration,
          }),
          ...(aspectRatio !== undefined && { aspect_ratio: aspectRatio }),
          ...(request.seed !== undefined && { seed: request.seed }),
        },
      });
    } catch (error) {
      return ctx.formatError("ltx_video", error, {
        quality: "fast (default) or pro",
        prompt: "Required: 1-5000 characters in every mode",
        image_url:
          "First-frame image; selects image-to-video; optional in fast audio-to-video",
        audio_url: "Audio clip; selects audio-to-video on quality fast only",
        resolution: "Fast: 720p/1080p/1440p (default 1080p); pro: 720p/1080p",
        fps: "24, 25, 48 or 50 (default 24); 48/50 cap duration at 10 s",
        duration:
          "Fast text/image: even 6-20; pro: 6/8/10; audio: 2-20; max 10 at 1440p or 48/50 fps",
        aspect_ratio: "Text-to-video only; default 16:9",
      });
    }
  },
};
