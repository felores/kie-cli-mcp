import { Wan27VideoSchema } from "../schemas/video-new-2.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

const MODELS = {
  "text-to-video": "wan/2-7-text-to-video",
  "image-to-video": "wan/2-7-image-to-video",
  "reference-to-video": "wan/2-7-r2v",
  "video-edit": "wan/2-7-videoedit",
} as const;

type Wan27Mode = keyof typeof MODELS;

function resolveMode(request: {
  mode?: Wan27Mode;
  video_url?: string;
  reference_image?: string | string[];
  reference_video?: string[];
  first_frame_url?: string;
  first_frame?: string;
}): Wan27Mode {
  if (request.mode) return request.mode;
  if (request.video_url) return "video-edit";
  if (
    request.reference_image !== undefined ||
    request.reference_video !== undefined
  ) {
    return "reference-to-video";
  }
  if (request.first_frame_url || request.first_frame) return "image-to-video";
  return "text-to-video";
}

export const wan27VideoTool: ToolDef<typeof Wan27VideoSchema> = {
  name: "wan_27_video",
  description:
    "Generate Wan 2.7 videos: text-to-video, image-to-video from a first frame, first and last frames, or a continuation clip, reference-to-video from up to 5 reference images and videos, or video editing. Mode is inferred from inputs when omitted",
  category: "video",
  schema: Wan27VideoSchema,
  async run(args, ctx) {
    try {
      const request = Wan27VideoSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const mode = resolveMode(request);
      const model = MODELS[mode];
      const input = compactInput({
        prompt: request.prompt,
        negative_prompt: request.negative_prompt,
        resolution: request.resolution,
        prompt_extend: request.prompt_extend,
        watermark: request.watermark,
        seed: request.seed,
        nsfw_checker: request.nsfw_checker,
        ...(mode === "text-to-video" && {
          audio_url: request.audio_url,
          ratio: request.ratio ?? "16:9",
          duration: request.duration ?? 5,
        }),
        ...(mode === "image-to-video" && {
          first_frame_url: request.first_frame_url,
          last_frame_url: request.last_frame_url,
          first_clip_url: request.first_clip_url,
          driving_audio_url: request.driving_audio_url,
          duration: request.duration ?? 5,
        }),
        ...(mode === "reference-to-video" && {
          reference_image: request.reference_image,
          reference_video: request.reference_video,
          first_frame: request.first_frame,
          reference_voice: request.reference_voice,
          aspect_ratio: request.first_frame
            ? request.aspect_ratio
            : (request.aspect_ratio ?? "16:9"),
          duration: request.duration ?? 5,
        }),
        ...(mode === "video-edit" && {
          video_url: request.video_url,
          reference_image: request.reference_image,
          aspect_ratio: request.aspect_ratio,
          audio_setting: request.audio_setting ?? "auto",
          duration: request.duration ?? 0,
        }),
      });
      return await submitJobTask(ctx, {
        apiType: "wan-2-7-video",
        model,
        input,
        callBackUrl,
        message: `Wan 2.7 ${mode} task created successfully`,
        parameters: {
          mode,
          model,
          resolution: request.resolution ?? "1080p",
          duration: request.duration ?? (mode === "video-edit" ? 0 : 5),
        },
      });
    } catch (error) {
      return ctx.formatError("wan_27_video", error, {
        mode: "text-to-video, image-to-video, reference-to-video, or video-edit; inferred from inputs when omitted",
        prompt:
          "Required in text-to-video, image-to-video, and reference-to-video (max 5,000 characters); optional in video-edit",
        first_frame_url:
          "Image-to-video: first-frame image; required unless first_clip_url is used",
        last_frame_url: "Image-to-video: requires first_frame_url",
        first_clip_url:
          "Image-to-video: continuation clip; cannot be mixed with frame images",
        reference_image:
          "Reference-to-video: array of 1 to 5 image URLs; video-edit: one image URL string",
        reference_video:
          "Reference-to-video: array of 1 to 5 video URLs; combined with reference_image at most 5 items",
        first_frame:
          "Reference-to-video: optional first-frame image; aspect_ratio is ignored when set",
        reference_voice:
          "Reference-to-video: WAV or MP3 voice timbre clip, 1 to 10 seconds",
        video_url: "Video-edit: source video, MP4 or MOV, 2 to 10 seconds",
        audio_url: "Text-to-video only",
        ratio: "Text-to-video only: 16:9, 9:16, 1:1, 4:3, or 3:4",
        aspect_ratio:
          "Reference-to-video and video-edit only: 16:9, 9:16, 1:1, 4:3, or 3:4",
        duration:
          "Text and image modes: 2 to 15 (default 5); reference-to-video: 2 to 10 (default 5); video-edit: 0 (default) or 2 to 10",
        audio_setting: "Video-edit only: auto (default) or origin",
      });
    }
  },
};
