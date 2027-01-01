import { HappyWanVideoSchema } from "../schemas/video-new-2.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const happywanVideoTool: ToolDef<typeof HappyWanVideoSchema> = {
  name: "happywan_video",
  description:
    "Generate HappyWan videos from text, first or last frames, or up to 50 reference images, 10 reference videos, and 10 reference audio clips, including video edit and video extend. happywan/video covers 480P to 1080P; happywan/video-prime adds 4K and HDR at 4K",
  category: "video",
  schema: HappyWanVideoSchema,
  async run(args, ctx) {
    try {
      const request = HappyWanVideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const model = request.model ?? "happywan/video";
      const input = compactInput({
        prompt: request.prompt,
        first_frame_url: request.first_frame_url,
        last_frame_url: request.last_frame_url,
        reference_image_urls: request.reference_image_urls,
        reference_video_urls: request.reference_video_urls,
        reference_audio_urls: request.reference_audio_urls,
        reference_task_type: request.reference_task_type,
        resolution: request.resolution,
        dynamic_range: request.dynamic_range,
        aspect_ratio: request.aspect_ratio,
        duration: request.duration,
        audio: request.audio,
        output_format: request.output_format,
        return_last_frame: request.return_last_frame,
        nsfw_checker: request.nsfw_checker,
      });
      return await submitJobTask(ctx, {
        apiType: "happywan-video",
        model,
        input,
        callBackUrl,
        message: `HappyWan video task created successfully (${model})`,
        parameters: {
          model,
          reference_task_type: request.reference_task_type ?? "auto",
          resolution: request.resolution ?? "1080P",
          ...(request.dynamic_range && {
            dynamic_range: request.dynamic_range,
          }),
          aspect_ratio: request.aspect_ratio ?? "adaptive",
          duration: request.duration ?? -1,
          audio: request.audio ?? true,
          output_format: request.output_format ?? "mp4",
        },
      });
    } catch (error) {
      return ctx.formatError("happywan_video", error, {
        prompt:
          "Required unless first_frame_url, last_frame_url, or reference media is provided (max 20,000 characters)",
        first_frame_url:
          "First-frame image URL; cannot be mixed with reference_*_urls",
        last_frame_url:
          "Last-frame image URL; cannot be mixed with reference_*_urls",
        reference_image_urls: "Up to 50 reference image URLs",
        reference_video_urls:
          "Up to 10 reference video URLs; required for edit and extend",
        reference_audio_urls: "Up to 10 reference audio URLs",
        reference_task_type:
          "auto, reference, edit, or extend; edit and extend require reference_video_urls and aspect_ratio adaptive, and edit requires duration -1",
        resolution: "480P, 720P, 1080P, or 4K on happywan/video-prime only",
        dynamic_range:
          "sdr or hdr; only with happywan/video-prime at resolution 4K",
        aspect_ratio:
          "adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, or 9:16; UHD and DCI only with happywan/video-prime at 4K and without frame images",
        duration: "-1 or an integer from 2 to 45; edit only supports -1",
        output_format: "mp4 or mov; 4K only supports mp4",
      });
    }
  },
};
