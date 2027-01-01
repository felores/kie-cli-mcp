import { z } from "zod";

/**
 * HappyWan Video and Video Prime. The standard tier covers 480P to 1080P.
 * Prime adds 4K output, optional HDR at 4K, and UHD/DCI aspect ratios at 4K.
 */
export const HappyWanVideoSchema = z
  .object({
    model: z
      .enum(["happywan/video", "happywan/video-prime"])
      .default("happywan/video")
      .optional()
      .describe(
        "HappyWan tier: happywan/video (480P to 1080P) or happywan/video-prime (adds 4K and HDR)",
      ),
    prompt: z
      .string()
      .min(1)
      .max(20000)
      .optional()
      .describe(
        "Text prompt up to 20,000 characters. Optional when at least one image, video, or audio input is provided. Refer to references in order as Image1, Video1, Audio1, ...",
      ),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL. Cannot be combined with reference_image_urls, reference_video_urls, or reference_audio_urls",
      ),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Last-frame image URL. Can be sent with or without first_frame_url. Cannot be combined with reference_image_urls, reference_video_urls, or reference_audio_urls",
      ),
    reference_image_urls: z
      .array(z.string().url())
      .min(1)
      .max(50)
      .optional()
      .describe(
        "Up to 50 reference image URLs, addressed as Image1, Image2, ... in array order. Cannot be combined with first_frame_url or last_frame_url",
      ),
    reference_video_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Up to 10 reference video URLs, addressed as Video1, Video2, ... in array order. Each clip is 2 to 45 seconds. Required for reference_task_type edit and extend",
      ),
    reference_audio_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Up to 10 reference audio URLs, addressed as Audio1, Audio2, ... in array order. Each clip is 2 to 45 seconds",
      ),
    reference_task_type: z
      .enum(["auto", "reference", "edit", "extend"])
      .default("auto")
      .optional()
      .describe(
        "How input media are used: auto (default, model decides), reference, edit (requires reference_video_urls, aspect_ratio adaptive, and duration -1), or extend (requires reference_video_urls and aspect_ratio adaptive)",
      ),
    resolution: z
      .enum(["480P", "720P", "1080P", "4K"])
      .default("1080P")
      .optional()
      .describe("Output resolution. 4K requires model happywan/video-prime"),
    dynamic_range: z
      .enum(["sdr", "hdr"])
      .optional()
      .describe(
        "Output dynamic range. Only available with model happywan/video-prime at resolution 4K. Provider default is sdr",
      ),
    aspect_ratio: z
      .enum([
        "adaptive",
        "21:9",
        "16:9",
        "4:3",
        "1:1",
        "3:4",
        "9:16",
        "UHD",
        "DCI",
      ])
      .default("adaptive")
      .optional()
      .describe(
        "Output aspect ratio. adaptive picks the ratio from input media. edit and extend only support adaptive. UHD and DCI require happywan/video-prime at resolution 4K and are not supported for first-frame or last-frame video",
      ),
    duration: z
      .union([z.literal(-1), z.number().int().min(2).max(45)])
      .default(-1)
      .optional()
      .describe(
        "Output length in seconds: -1 (model picks a length) or an integer from 2 to 45. reference_task_type edit only supports -1",
      ),
    audio: z
      .boolean()
      .default(true)
      .optional()
      .describe("Whether the output video has sound. Default true"),
    output_format: z
      .enum(["mp4", "mov"])
      .default("mp4")
      .optional()
      .describe("Output container format. Resolution 4K only supports mp4"),
    return_last_frame: z
      .boolean()
      .default(false)
      .optional()
      .describe(
        "Also return the last frame of the output video as a JPEG image (lastFrameUrl)",
      ),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe("Enable provider content filtering. API default is false"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback",
      ),
  })
  .superRefine((data, ctx) => {
    const model = data.model ?? "happywan/video";
    const isPrime = model === "happywan/video-prime";
    const resolution = data.resolution ?? "1080P";
    const aspectRatio = data.aspect_ratio ?? "adaptive";
    const duration = data.duration ?? -1;
    const outputFormat = data.output_format ?? "mp4";
    const taskType = data.reference_task_type ?? "auto";
    const hasFrameInputs = Boolean(data.first_frame_url || data.last_frame_url);
    const hasReferenceInputs = Boolean(
      data.reference_image_urls?.length ||
        data.reference_video_urls?.length ||
        data.reference_audio_urls?.length,
    );

    if (!data.prompt?.trim() && !hasFrameInputs && !hasReferenceInputs) {
      ctx.addIssue({
        code: "custom",
        path: ["prompt"],
        message:
          "Provide a prompt or at least one of first_frame_url, last_frame_url, reference_image_urls, reference_video_urls, or reference_audio_urls",
      });
    }
    if (hasFrameInputs && hasReferenceInputs) {
      ctx.addIssue({
        code: "custom",
        path: ["reference_image_urls"],
        message:
          "first_frame_url and last_frame_url cannot be combined with reference_image_urls, reference_video_urls, or reference_audio_urls",
      });
    }
    if (
      (taskType === "edit" || taskType === "extend") &&
      !data.reference_video_urls?.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["reference_video_urls"],
        message: `reference_task_type ${taskType} requires reference_video_urls`,
      });
    }
    if (
      (taskType === "edit" || taskType === "extend") &&
      aspectRatio !== "adaptive"
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: `reference_task_type ${taskType} only supports aspect_ratio adaptive`,
      });
    }
    if (taskType === "edit" && duration !== -1) {
      ctx.addIssue({
        code: "custom",
        path: ["duration"],
        message: "reference_task_type edit only supports duration -1",
      });
    }
    if (!isPrime && resolution === "4K") {
      ctx.addIssue({
        code: "custom",
        path: ["resolution"],
        message: "Resolution 4K requires model happywan/video-prime",
      });
    }
    if (data.dynamic_range !== undefined && (!isPrime || resolution !== "4K")) {
      ctx.addIssue({
        code: "custom",
        path: ["dynamic_range"],
        message:
          "dynamic_range is only available with model happywan/video-prime at resolution 4K",
      });
    }
    const isUhdRatio = aspectRatio === "UHD" || aspectRatio === "DCI";
    if (isUhdRatio && !isPrime) {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "aspect_ratio UHD and DCI require model happywan/video-prime",
      });
    } else if (isUhdRatio && resolution !== "4K") {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "aspect_ratio UHD and DCI require resolution 4K",
      });
    }
    if (isUhdRatio && hasFrameInputs) {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message:
          "aspect_ratio UHD and DCI are not supported for first-frame or last-frame video",
      });
    }
    if (isPrime && resolution === "4K" && outputFormat !== "mp4") {
      ctx.addIssue({
        code: "custom",
        path: ["output_format"],
        message: "Resolution 4K only supports output_format mp4",
      });
    }
  });

/**
 * LongCat Avatar 1.6: one subject image plus one speech or singing clip.
 */
export const LongCatAvatarSchema = z.object({
  image_url: z
    .string()
    .url()
    .describe(
      "Public URL of one image of a single speaking subject (person, cartoon, or 3D character). JPG, PNG, or WEBP up to 20 MB; width and height at least 256 px",
    ),
  audio_url: z
    .string()
    .url()
    .describe(
      "Public URL of the speech or singing clip, 1 to 180 seconds and up to 50 MB (MP3, WAV, M4A, OGG, or FLAC). The video is as long as the audio and keeps it as the soundtrack",
    ),
  prompt: z
    .string()
    .min(1)
    .max(2000)
    .optional()
    .describe(
      "Optional prompt up to 2,000 characters describing the speaker's expression, head and hand movement, and the camera. English is recommended",
    ),
  resolution: z
    .enum(["480p", "720p"])
    .default("720p")
    .optional()
    .describe("Output resolution, lowercase 480p or 720p. Output is 25 fps"),
  seed: z
    .number()
    .int()
    .min(0)
    .max(2147483647)
    .optional()
    .describe(
      "Random seed from 0 to 2147483647. The same seed with the same inputs gives the same video",
    ),
  nsfw_checker: z
    .boolean()
    .optional()
    .describe(
      "Optional content review flag. Every request is reviewed before generation regardless of this value",
    ),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback",
    ),
});

/**
 * Volcengine video-to-video lip sync. Lite mode is for frontal single-person
 * videos. Basic mode adds scene segmentation and speaker identification.
 */
export const VolcengineLipSyncSchema = z
  .object({
    video_url: z
      .string()
      .url()
      .describe(
        "Video URL. Supported resolution 360p to 1080p, MOV, MP4, or HDR, max 500 MB, 24 to 60 fps, bitrate 1 to 30 Mbps. Recommended codec is H.264",
      ),
    audio_url: z
      .string()
      .url()
      .describe(
        "Target pure vocal audio URL that drives lip movement. Over 1 second and up to 240 seconds in lite mode, or up to 210 seconds in basic mode; max 10 MB; MP3, WAV, AAC, M4A, or OGG",
      ),
    mode: z
      .enum(["lite", "basic"])
      .default("lite")
      .optional()
      .describe(
        "lite for single-person frontal videos with faster processing, or basic for single-person complex scenes with scene segmentation and speaker identification",
      ),
    separate_vocal: z
      .boolean()
      .default(false)
      .optional()
      .describe(
        "Enable vocal separation to suppress background noise. Default false",
      ),
    open_scenedet: z
      .boolean()
      .optional()
      .describe(
        "Enable scene segmentation and speaker identification. Only supported in basic mode. Provider default is false",
      ),
    align_audio: z
      .boolean()
      .optional()
      .describe(
        "Lite mode only. Loop the video when the audio is longer than the video. Provider default is true",
      ),
    align_audio_reverse: z
      .boolean()
      .optional()
      .describe(
        "Lite mode only. Loop the video in reverse (backward). Requires align_audio to be true. Provider default is false",
      ),
    templ_start_seconds: z
      .number()
      .min(0)
      .optional()
      .describe(
        "Lite mode only. Start time of the template video in seconds. Provider default is 0",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback",
      ),
  })
  .superRefine((data, ctx) => {
    const mode = data.mode ?? "lite";
    if (data.open_scenedet !== undefined && mode !== "basic") {
      ctx.addIssue({
        code: "custom",
        path: ["open_scenedet"],
        message: "open_scenedet is only supported in basic mode",
      });
    }
    for (const key of [
      "align_audio",
      "align_audio_reverse",
      "templ_start_seconds",
    ] as const) {
      if (data[key] !== undefined && mode !== "lite") {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is only supported in lite mode`,
        });
      }
    }
    if (data.align_audio_reverse === true && data.align_audio === false) {
      ctx.addIssue({
        code: "custom",
        path: ["align_audio_reverse"],
        message: "align_audio_reverse requires align_audio to be true",
      });
    }
  });

/**
 * Wan 2.7 Video: one tool for text-to-video, image-to-video (first frame,
 * first and last frame, or continuation clip), reference-to-video, and
 * video editing. Mode is inferred from inputs when omitted.
 */
export const Wan27VideoSchema = z
  .object({
    mode: z
      .enum([
        "text-to-video",
        "image-to-video",
        "reference-to-video",
        "video-edit",
      ])
      .optional()
      .describe(
        "Optional mode. Inferred when omitted: video_url selects video-edit, reference_image or reference_video selects reference-to-video, first_frame_url or first_frame selects image-to-video, otherwise text-to-video",
      ),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .optional()
      .describe(
        "Positive prompt up to 5,000 characters. Required in text-to-video, image-to-video, and reference-to-video; optional in video-edit",
      ),
    negative_prompt: z
      .string()
      .min(1)
      .max(500)
      .optional()
      .describe("Negative prompt up to 500 characters"),
    audio_url: z
      .string()
      .url()
      .optional()
      .describe("Custom audio URL. Text-to-video only"),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL. Image-to-video only. Required for first-frame and first-and-last-frame video",
      ),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Last-frame image URL. Image-to-video only. Requires first_frame_url",
      ),
    first_clip_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First clip video URL for video continuation. Image-to-video only. Cannot be combined with first_frame_url or last_frame_url",
      ),
    driving_audio_url: z
      .string()
      .url()
      .optional()
      .describe("Driving audio URL. Image-to-video only"),
    reference_image: z
      .union([z.string().url(), z.array(z.string().url()).min(1).max(5)])
      .optional()
      .describe(
        "Reference-to-video: array of 1 to 5 reference image URLs. Video-edit: one reference image URL string. The combined count of reference images and reference videos cannot exceed 5",
      ),
    reference_video: z
      .array(z.string().url())
      .min(1)
      .max(5)
      .optional()
      .describe(
        "Reference-to-video: array of 1 to 5 reference video URLs. At least one of reference_image or reference_video is required. The combined count of reference images and reference videos cannot exceed 5",
      ),
    reference_voice: z
      .string()
      .url()
      .optional()
      .describe(
        "Reference-to-video: audio URL (WAV or MP3, 1 to 10 seconds, up to 15 MB) that sets the subject voice timbre. Takes priority over audio inside reference_video",
      ),
    first_frame: z
      .string()
      .url()
      .optional()
      .describe(
        "Reference-to-video: optional first-frame image URL, at most one. When set, aspect_ratio is ignored and the output uses a ratio close to the image",
      ),
    video_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Video-edit: source video URL (MP4 or MOV, 2 to 10 seconds, max 100 MB). Required for video-edit",
      ),
    resolution: z
      .enum(["720p", "1080p"])
      .default("1080p")
      .optional()
      .describe("Output video resolution. Default 1080p"),
    ratio: z
      .enum(["16:9", "9:16", "1:1", "4:3", "3:4"])
      .optional()
      .describe("Text-to-video output aspect ratio. Default 16:9"),
    aspect_ratio: z
      .enum(["16:9", "9:16", "1:1", "4:3", "3:4"])
      .optional()
      .describe(
        "Reference-to-video and video-edit output aspect ratio. Default 16:9 in reference-to-video when first_frame is not set; video-edit follows the input ratio when omitted",
      ),
    duration: z
      .number()
      .int()
      .min(0)
      .max(15)
      .optional()
      .describe(
        "Output duration in seconds. Text-to-video and image-to-video: 2 to 15, default 5. Reference-to-video: 2 to 10, default 5. Video-edit: 0 (full input, default) or 2 to 10",
      ),
    prompt_extend: z
      .boolean()
      .default(true)
      .optional()
      .describe("Enable intelligent prompt rewriting. Default true"),
    watermark: z
      .boolean()
      .default(false)
      .optional()
      .describe("Add the AI-generated watermark. Default false"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed from 0 to 2147483647"),
    audio_setting: z
      .enum(["auto", "origin"])
      .optional()
      .describe(
        "Video-edit only. auto lets the model decide whether to regenerate audio; origin keeps the original input audio. Provider default is auto",
      ),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe("Enable provider content filtering. API default is false"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications, with KIE_AI_CALLBACK_URL fallback",
      ),
  })
  .superRefine((data, ctx) => {
    const mode =
      data.mode ??
      (data.video_url
        ? "video-edit"
        : data.reference_image !== undefined ||
            data.reference_video !== undefined
          ? "reference-to-video"
          : data.first_frame_url || data.first_frame
            ? "image-to-video"
            : "text-to-video");
    const allowed: Record<string, Array<keyof typeof data>> = {
      "text-to-video": ["audio_url", "ratio"],
      "image-to-video": [
        "first_frame_url",
        "last_frame_url",
        "first_clip_url",
        "driving_audio_url",
      ],
      "reference-to-video": [
        "reference_image",
        "reference_video",
        "reference_voice",
        "first_frame",
        "aspect_ratio",
      ],
      "video-edit": [
        "video_url",
        "reference_image",
        "aspect_ratio",
        "audio_setting",
      ],
    };
    const modeFields: Array<keyof typeof data> = [
      "audio_url",
      "ratio",
      "first_frame_url",
      "last_frame_url",
      "first_clip_url",
      "driving_audio_url",
      "reference_image",
      "reference_video",
      "reference_voice",
      "first_frame",
      "video_url",
      "aspect_ratio",
      "audio_setting",
    ];
    for (const field of modeFields) {
      if (data[field] !== undefined && !allowed[mode].includes(field)) {
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: `${field} is not supported in ${mode} mode`,
        });
      }
    }

    const duration = data.duration;
    if (mode === "text-to-video") {
      if (!data.prompt?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "text-to-video requires prompt",
        });
      }
      if (duration !== undefined && (duration < 2 || duration > 15)) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "text-to-video duration must be an integer from 2 to 15",
        });
      }
    }

    if (mode === "image-to-video") {
      if (!data.prompt?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "image-to-video requires prompt",
        });
      }
      if (!data.first_frame_url && !data.first_clip_url) {
        ctx.addIssue({
          code: "custom",
          path: ["first_frame_url"],
          message: "image-to-video requires first_frame_url or first_clip_url",
        });
      }
      if (data.last_frame_url && !data.first_frame_url) {
        ctx.addIssue({
          code: "custom",
          path: ["last_frame_url"],
          message: "last_frame_url requires first_frame_url",
        });
      }
      if (
        data.first_clip_url &&
        (data.first_frame_url || data.last_frame_url)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["first_clip_url"],
          message:
            "first_clip_url cannot be combined with first_frame_url or last_frame_url",
        });
      }
      if (duration !== undefined && (duration < 2 || duration > 15)) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "image-to-video duration must be an integer from 2 to 15",
        });
      }
    }

    if (mode === "reference-to-video") {
      if (!data.prompt?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "reference-to-video requires prompt",
        });
      }
      if (
        data.reference_image !== undefined &&
        !Array.isArray(data.reference_image)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["reference_image"],
          message:
            "reference-to-video accepts reference_image as an array of URLs; a single URL string is only for video-edit",
        });
      }
      const images = Array.isArray(data.reference_image)
        ? data.reference_image
        : [];
      const videos = data.reference_video ?? [];
      if (data.reference_image === undefined && videos.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["reference_image"],
          message:
            "reference-to-video requires at least one reference_image or reference_video entry",
        });
      }
      if (images.length + videos.length > 5) {
        ctx.addIssue({
          code: "custom",
          path: ["reference_video"],
          message:
            "The combined number of reference_image and reference_video items cannot exceed 5",
        });
      }
      if (duration !== undefined && (duration < 2 || duration > 10)) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message:
            "reference-to-video duration must be an integer from 2 to 10",
        });
      }
    }

    if (mode === "video-edit") {
      if (!data.video_url) {
        ctx.addIssue({
          code: "custom",
          path: ["video_url"],
          message: "video-edit requires video_url",
        });
      }
      if (
        data.reference_image !== undefined &&
        typeof data.reference_image !== "string"
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["reference_image"],
          message: "video-edit accepts reference_image as a single URL string",
        });
      }
      if (
        duration !== undefined &&
        duration !== 0 &&
        (duration < 2 || duration > 10)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "video-edit duration must be 0 or an integer from 2 to 10",
        });
      }
    }
  });
