import { KlingO3VideoSchema } from "../schemas/kling-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const klingO3VideoTool: ToolDef<typeof KlingO3VideoSchema> = {
  name: "kling_o3_video",
  description:
    "Generate Kling O3 (Kling 3.0 Omni) videos in text-to-video, image-to-video, reference-to-video, or transformation mode with 3-15 second clips, 720p/1080p/4k output, audio, elements, and optional multi-shot prompts. Poll for results.",
  category: "video",
  schema: KlingO3VideoSchema,
  async run(args, ctx) {
    try {
      const request = KlingO3VideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const model = `kling-3.0-omni/${request.mode}`;
      const duration =
        request.duration === undefined
          ? undefined
          : request.mode === "transformation"
            ? String(request.duration)
            : Number(request.duration);
      const input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        video_urls: request.video_urls,
        duration,
        resolution: request.resolution,
        aspect_ratio: request.aspect_ratio,
        audio: request.audio,
        customize_multi_shots: request.customize_multi_shots,
        prefer_multi_shots: request.prefer_multi_shots,
        multi_prompt: request.multi_prompt,
        elements: request.elements,
      });
      return await submitJobTask(ctx, {
        apiType: "kling-o3-video",
        model,
        input,
        callBackUrl,
        message: `Kling O3 ${request.mode} task created successfully`,
        parameters: {
          mode: request.mode,
          model,
          ...(request.prompt.length > 100
            ? { prompt: `${request.prompt.slice(0, 100)}...` }
            : { prompt: request.prompt }),
          ...(request.resolution !== undefined && {
            resolution: request.resolution,
          }),
          ...(request.aspect_ratio !== undefined && {
            aspect_ratio: request.aspect_ratio,
          }),
          ...(duration !== undefined && { duration }),
          ...(request.audio !== undefined && { audio: request.audio }),
          ...(request.customize_multi_shots !== undefined && {
            customize_multi_shots: request.customize_multi_shots,
          }),
          ...(request.prefer_multi_shots !== undefined && {
            prefer_multi_shots: request.prefer_multi_shots,
          }),
        },
      });
    } catch (error) {
      return ctx.formatError("kling_o3_video", error, {
        mode: "Required: text-to-video, image-to-video, reference-to-video, or transformation",
        prompt: "Required: 1 to 3072 characters and not blank",
        image_urls:
          "image-to-video: 1 or 2 frames; reference-to-video: 1-7 without video or 1-4 with video; transformation: up to 4",
        video_urls:
          "reference-to-video and transformation: exactly 1 video URL",
        duration:
          "3 to 15 seconds; integer for text, image, and reference modes; string for transformation",
        resolution: "720p (default), 1080p, or 4k",
        aspect_ratio:
          "Mode-dependent: text 16:9/9:16/1:1; image auto unless customize_multi_shots; video-only reference and transformation auto; video with images 16:9/9:16/1:1",
        audio: "Must be false when video_urls is provided",
        customize_multi_shots:
          "Requires 1-6 multi_prompt shots; cannot both be true with prefer_multi_shots; not accepted with video_urls or transformation",
        prefer_multi_shots:
          "Mutually exclusive with customize_multi_shots; not accepted with video_urls or transformation",
        multi_prompt:
          "1-6 shots of prompt (max 512 characters) and duration (1-12 seconds), total at most 15 seconds",
        elements:
          "Optional subjects with name, description, and 1-4 element_input_urls, plus optional audio URLs and trim times",
      });
    }
  },
};
