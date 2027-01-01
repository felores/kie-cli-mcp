import { MuseVideoSchema } from "../schemas/video-new-1.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const museVideoTool: ToolDef<typeof MuseVideoSchema> = {
  name: "muse_video",
  description:
    "Generate Muse Video 2.0 720p videos with sound from text, reference images, videos and audio, or by continuing a previous shot. Duration, ratio and audio follow the prompt; poll for results.",
  category: "video",
  schema: MuseVideoSchema,
  async run(args, ctx) {
    try {
      const request = MuseVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const model = "muse/video-2-0";
      const input = compactInput({
        prompt: request.prompt,
        reference_images: request.reference_images,
        reference_videos: request.reference_videos,
        reference_audios: request.reference_audios,
        previous_video: request.previous_video,
        ratio: request.ratio,
        resolution: request.resolution,
        duration: request.duration,
        nsfw_checker: request.nsfw_checker,
      });
      return await submitJobTask(ctx, {
        apiType: "muse-video",
        model,
        input,
        callBackUrl,
        message: "Muse Video 2.0 task created successfully",
        parameters: {
          model,
          ratio: request.ratio,
          resolution: request.resolution,
          duration: request.duration,
          ...(request.nsfw_checker !== undefined && {
            nsfw_checker: request.nsfw_checker,
          }),
        },
      });
    } catch (error) {
      return ctx.formatError("muse_video", error, {
        prompt:
          "Required: 1-32000 characters; refer to media as @Image1, @Video1, @Audio1 or 'the previous video'",
        reference_images:
          "Optional: up to 20 public URLs or {image_url} objects",
        reference_videos:
          "Optional: up to 5 public URLs or {video_url} objects (30 s total)",
        reference_audios:
          "Optional: up to 5 public URLs or {audio_url} objects",
        previous_video:
          "Optional: previous shot URL or {video_url} object to continue from",
        ratio: "16:9, 9:16, 1:1, 4:3, 3:4, 21:9 or auto (default 16:9)",
        resolution: "Only 720p is supported",
        duration:
          "Integer 4-30 seconds or -1 to let the model decide (default 10)",
        nsfw_checker:
          "Optional boolean content filter; provider default is false",
      });
    }
  },
};
