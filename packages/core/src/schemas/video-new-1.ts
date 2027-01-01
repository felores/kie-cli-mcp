import { z } from "zod";

// LTX 2.5 Fast and Pro video generation
export const LtxVideoSchema = z
  .strictObject({
    quality: z
      .enum(["fast", "pro"])
      .default("fast")
      .describe(
        "LTX 2.5 tier: fast (720p/1080p/1440p, 6-20 s) or pro (720p/1080p, 6/8/10 s)",
      ),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Text prompt, 1-5000 characters. Required in every mode."),
    image_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL (JPG/PNG/WEBP, up to 10 MB). Selects image-to-video; optional first frame in audio-to-video.",
      ),
    audio_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Input audio URL (speech, singing or music). Selects audio-to-video; fast tier only.",
      ),
    resolution: z
      .enum(["720p", "1080p", "1440p"])
      .default("1080p")
      .describe(
        "Output resolution (short side). Pro supports 720p and 1080p only.",
      ),
    fps: z
      .union([z.literal(24), z.literal(25), z.literal(48), z.literal(50)])
      .default(24)
      .describe("Frame rate. 48 and 50 fps allow at most 10 seconds."),
    duration: z
      .number()
      .min(2)
      .max(20)
      .optional()
      .describe(
        "Output length in seconds. Fast text/image: even 6-20; pro: 6, 8 or 10; audio: 2-20 decimals allowed. 1440p or 48/50 fps caps at 10.",
      ),
    aspect_ratio: z
      .enum(["16:9", "9:16", "1:1", "3:2", "2:3"])
      .optional()
      .describe(
        "Text-to-video aspect ratio, default 16:9. Not available in image-to-video or audio-to-video.",
      ),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Optional random seed (0-2147483647)"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional: URL for task completion notifications"),
  })
  .superRefine((data, ctx) => {
    const audioMode = Boolean(data.audio_url);
    const shortLimit =
      data.resolution === "1440p" || data.fps === 48 || data.fps === 50;
    if (data.quality === "pro") {
      if (data.audio_url) {
        ctx.addIssue({
          code: "custom",
          path: ["audio_url"],
          message: "audio_url is only supported by LTX 2.5 Fast (quality fast)",
        });
      }
      if (data.resolution === "1440p") {
        ctx.addIssue({
          code: "custom",
          path: ["resolution"],
          message: "LTX 2.5 Pro supports 720p and 1080p only",
        });
      }
      if (data.duration !== undefined && ![6, 8, 10].includes(data.duration)) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "LTX 2.5 Pro duration must be 6, 8 or 10 seconds",
        });
      }
    } else if (audioMode) {
      if (data.duration !== undefined && data.duration > 10 && shortLimit) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "Duration max is 10 seconds at 1440p or 48/50 fps",
        });
      }
    } else {
      if (
        data.duration !== undefined &&
        (!Number.isInteger(data.duration) ||
          data.duration < 6 ||
          data.duration > 20 ||
          data.duration % 2 !== 0)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message:
            "Fast text/image duration must be an even integer from 6 to 20",
        });
      }
      if (data.duration !== undefined && data.duration > 10 && shortLimit) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "Duration max is 10 seconds at 1440p or 48/50 fps",
        });
      }
    }
    if (data.aspect_ratio !== undefined && (audioMode || data.image_url)) {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "aspect_ratio is only supported in text-to-video",
      });
    }
  });

// PixVerse V7 and V6 Max video generation
const PixverseImageReferenceSchema = z.strictObject({
  image_url: z.string().url().describe("Reference image URL (http/https)"),
  ref_name: z
    .string()
    .optional()
    .describe(
      "Optional name called in the prompt as @name followed by a space; unique across references",
    ),
});

const PixverseVideoReferenceSchema = z.strictObject({
  video_url: z.string().url().describe("Reference video URL (http/https)"),
  ref_name: z
    .string()
    .optional()
    .describe(
      "Optional name called in the prompt as @name followed by a space; unique across references",
    ),
});

const PixverseAudioReferenceSchema = z.strictObject({
  audio_url: z.string().url().describe("Reference audio URL (http/https)"),
  ref_name: z
    .string()
    .optional()
    .describe(
      "Optional name called in the prompt as @name followed by a space; unique across references",
    ),
});

export const PixverseVideoSchema = z
  .strictObject({
    model: z
      .enum(["pixverse-v7", "pixverse-v6-max"])
      .default("pixverse-v7")
      .describe("PixVerse model family: pixverse-v7 or pixverse-v6-max"),
    prompt: z
      .string()
      .max(20000)
      .optional()
      .describe(
        "Text prompt. Required for text and reference modes (max 5000 characters on V6 Max, 20000 on V7); optional for V7 image-to-video.",
      ),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .optional()
      .describe("Exactly one first-frame image URL. Selects image-to-video."),
    image_references: z
      .array(PixverseImageReferenceSchema)
      .max(30)
      .optional()
      .describe("Reference images up to 30. Selects V7 reference-to-video."),
    video_references: z
      .array(PixverseVideoReferenceSchema)
      .max(5)
      .optional()
      .describe(
        "Reference videos up to 5 (3-30 s each, 30 s total). Selects V7 reference-to-video.",
      ),
    audio_references: z
      .array(PixverseAudioReferenceSchema)
      .max(5)
      .optional()
      .describe(
        "Reference audio clips up to 5 (3-30 s each, 30 s total). Requires image or video references.",
      ),
    aspect_ratio: z
      .enum(["auto", "16:9", "4:3", "3:2", "21:9", "1:1", "9:16", "3:4", "2:3"])
      .optional()
      .describe(
        "Aspect ratio for text and reference modes (V7 default 16:9; V6 Max text requires it). auto is V7 reference only. Not supported for image-to-video.",
      ),
    duration: z
      .number()
      .int()
      .min(1)
      .max(60)
      .optional()
      .describe(
        "Output duration in seconds: 3-60 on V7 (default 10); 1-15 required on V6 Max.",
      ),
    quality: z
      .enum(["360p", "480p", "540p", "720p", "1080p", "2k"])
      .optional()
      .describe(
        "Output resolution. V7: 480p, 720p, 1080p or 2k (default 1080p). V6 Max: 360p, 540p, 720p or 1080p (required).",
      ),
    generate_audio_switch: z
      .boolean()
      .optional()
      .describe(
        "Generate audio together with the video. Defaults to true on V7 and false on V6 Max.",
      ),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed (0-2147483647). V6 Max only."),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional: URL for task completion notifications"),
  })
  .superRefine((data, ctx) => {
    const hasReferences = Boolean(
      data.image_references?.length ||
        data.video_references?.length ||
        data.audio_references?.length,
    );
    if (data.model === "pixverse-v6-max") {
      if (hasReferences) {
        ctx.addIssue({
          code: "custom",
          path: ["image_references"],
          message:
            "reference-to-video is only supported by pixverse-v7; pixverse-v6-max has no reference fields",
        });
      }
      if (!data.prompt) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "prompt is required for PixVerse V6 Max",
        });
      } else if (data.prompt.length > 5000) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "PixVerse V6 Max prompt max is 5000 characters",
        });
      }
      if (data.quality === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["quality"],
          message: "quality is required for PixVerse V6 Max",
        });
      } else if (!["360p", "540p", "720p", "1080p"].includes(data.quality)) {
        ctx.addIssue({
          code: "custom",
          path: ["quality"],
          message: "PixVerse V6 Max quality must be 360p, 540p, 720p or 1080p",
        });
      }
      if (data.duration === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "duration is required for PixVerse V6 Max",
        });
      } else if (data.duration > 15) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "PixVerse V6 Max duration must be 1-15 seconds",
        });
      }
      if (data.image_urls?.length) {
        if (data.aspect_ratio !== undefined) {
          ctx.addIssue({
            code: "custom",
            path: ["aspect_ratio"],
            message: "aspect_ratio is not supported for image-to-video",
          });
        }
      } else if (data.aspect_ratio === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["aspect_ratio"],
          message: "aspect_ratio is required for PixVerse V6 Max text-to-video",
        });
      } else if (data.aspect_ratio === "auto") {
        ctx.addIssue({
          code: "custom",
          path: ["aspect_ratio"],
          message:
            "auto aspect_ratio is only supported by pixverse-v7 reference-to-video",
        });
      }
      return;
    }

    if (data.seed !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["seed"],
        message: "seed is only supported by pixverse-v6-max",
      });
    }
    if (
      data.quality !== undefined &&
      !["480p", "720p", "1080p", "2k"].includes(data.quality)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["quality"],
        message: "PixVerse V7 quality must be 480p, 720p, 1080p or 2k",
      });
    }
    if (data.duration !== undefined && data.duration < 3) {
      ctx.addIssue({
        code: "custom",
        path: ["duration"],
        message: "PixVerse V7 duration must be 3-60 seconds",
      });
    }
    if (hasReferences) {
      if (data.image_urls?.length) {
        ctx.addIssue({
          code: "custom",
          path: ["image_urls"],
          message: "image_urls cannot be combined with reference fields",
        });
      }
      if (!data.prompt) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "prompt is required for reference-to-video",
        });
      }
      if (!data.image_references?.length && !data.video_references?.length) {
        ctx.addIssue({
          code: "custom",
          path: ["image_references"],
          message:
            "Provide at least one image reference or one video reference",
        });
      }
      const names = [
        ...(data.image_references ?? []).map((item) => item.ref_name),
        ...(data.video_references ?? []).map((item) => item.ref_name),
        ...(data.audio_references ?? []).map((item) => item.ref_name),
      ].filter((name): name is string => Boolean(name));
      if (new Set(names).size !== names.length) {
        ctx.addIssue({
          code: "custom",
          path: ["image_references"],
          message: "ref_name values must be unique across all references",
        });
      }
    } else if (data.image_urls?.length) {
      if (data.aspect_ratio !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["aspect_ratio"],
          message: "aspect_ratio is not supported for image-to-video",
        });
      }
    } else {
      if (!data.prompt) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "prompt is required for text-to-video",
        });
      }
      if (data.aspect_ratio === "auto") {
        ctx.addIssue({
          code: "custom",
          path: ["aspect_ratio"],
          message: "auto aspect_ratio is only supported in reference-to-video",
        });
      }
    }
  });

// Vidu Q4 image-to-video and reference-to-video
export const ViduVideoSchema = z
  .strictObject({
    prompt: z
      .string()
      .max(20000)
      .optional()
      .describe(
        "Text description of the video (max 20000 characters). Optional for image-to-video; required for reference-to-video.",
      ),
    image_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL (JPG/JPEG/PNG/WEBP, up to 50 MB). Selects image-to-video.",
      ),
    reference_image_urls: z
      .array(z.string().url())
      .min(1)
      .max(15)
      .optional()
      .describe("Reference image URLs, 1-15. Selects reference-to-video."),
    reference_audio_urls: z
      .array(z.string().url())
      .max(3)
      .optional()
      .describe(
        "Optional reference audio URLs (MP3, 3-12 s each, up to 3). Reference-to-video only.",
      ),
    duration: z
      .number()
      .int()
      .min(3)
      .max(16)
      .default(5)
      .describe("Video length in seconds (3-16)"),
    resolution: z
      .enum(["540p", "720p", "1080p", "2k", "4k"])
      .default("720p")
      .describe("Output resolution"),
    aspect_ratio: z
      .enum(["16:9", "9:16", "1:1", "4:3", "3:4"])
      .optional()
      .describe(
        "Reference-to-video aspect ratio, default 16:9. Not available in image-to-video.",
      ),
    audio: z
      .boolean()
      .default(true)
      .describe(
        "Generate synchronized audio (dialogue and sound effects); false for a silent video",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional: URL for task completion notifications"),
  })
  .superRefine((data, ctx) => {
    if (data.reference_image_urls?.length) {
      if (data.image_url) {
        ctx.addIssue({
          code: "custom",
          path: ["image_url"],
          message: "image_url cannot be combined with reference_image_urls",
        });
      }
      if (!data.prompt) {
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "prompt is required for reference-to-video",
        });
      }
    } else if (data.image_url) {
      if (data.aspect_ratio !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["aspect_ratio"],
          message: "aspect_ratio is only supported in reference-to-video",
        });
      }
      if (data.reference_audio_urls?.length) {
        ctx.addIssue({
          code: "custom",
          path: ["reference_audio_urls"],
          message:
            "reference_audio_urls is only supported in reference-to-video",
        });
      }
    } else {
      ctx.addIssue({
        code: "custom",
        path: ["image_url"],
        message:
          "Provide image_url for image-to-video or reference_image_urls for reference-to-video",
      });
    }
  });

// MAGI-2 text-to-video, image-to-video and reference-to-video
export const MagiVideoSchema = z
  .strictObject({
    prompt: z
      .string()
      .min(1)
      .max(15000)
      .describe("Text prompt, up to 15000 characters. Required in every mode."),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL (JPG/PNG/WEBP). Selects image-to-video.",
      ),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe("Optional last-frame image URL; requires first_frame_url."),
    reference_image_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe("Reference image URLs up to 10. Selects reference-to-video."),
    reference_video_urls: z
      .array(z.string().url())
      .min(1)
      .max(5)
      .optional()
      .describe(
        "Reference video URLs up to 5 (MP4/MOV, 2-30 s each, 30 s total).",
      ),
    reference_audio_urls: z
      .array(z.string().url())
      .min(1)
      .max(5)
      .optional()
      .describe(
        "Reference audio URLs up to 5 (MP3/WAV, 2-30 s each, 30 s total).",
      ),
    duration: z
      .number()
      .int()
      .min(4)
      .max(30)
      .default(5)
      .describe("Video length in seconds (4-30)"),
    aspect_ratio: z
      .enum(["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"])
      .optional()
      .describe(
        "Text and reference mode aspect ratio, default 16:9. Not available in image-to-video.",
      ),
    resolution: z
      .enum(["1080p"])
      .default("1080p")
      .describe("Output resolution. Only 1080p is available."),
    generate_audio: z
      .boolean()
      .default(true)
      .describe(
        "Generate sound with the video; false for a silent video at the same price",
      ),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Optional random seed (0-2147483647)"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional: URL for task completion notifications"),
  })
  .superRefine((data, ctx) => {
    const hasReferences = Boolean(
      data.reference_image_urls?.length ||
        data.reference_video_urls?.length ||
        data.reference_audio_urls?.length,
    );
    const hasFrames = Boolean(data.first_frame_url || data.last_frame_url);
    if (hasReferences && hasFrames) {
      ctx.addIssue({
        code: "custom",
        path: ["first_frame_url"],
        message:
          "first_frame_url/last_frame_url cannot be combined with reference URLs",
      });
    }
    if (data.last_frame_url && !data.first_frame_url) {
      ctx.addIssue({
        code: "custom",
        path: ["last_frame_url"],
        message: "last_frame_url requires first_frame_url",
      });
    }
    if (hasFrames && !hasReferences && data.aspect_ratio !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "aspect_ratio is not supported for image-to-video",
      });
    }
  });

// Muse Video 2.0
const MuseImageReferenceSchema = z.union([
  z.string().url(),
  z.strictObject({ image_url: z.string().url() }),
]);
const MuseVideoReferenceSchema = z.union([
  z.string().url(),
  z.strictObject({ video_url: z.string().url() }),
]);
const MuseAudioReferenceSchema = z.union([
  z.string().url(),
  z.strictObject({ audio_url: z.string().url() }),
]);

export const MuseVideoSchema = z.strictObject({
  prompt: z
    .string()
    .min(1)
    .max(32000)
    .describe(
      'Text prompt, 1-32000 characters. Refer to references as @Image1, @Video1, @Audio1; call previous_video "the previous video".',
    ),
  reference_images: z
    .array(MuseImageReferenceSchema)
    .max(20)
    .optional()
    .describe(
      "Reference images up to 20; public URLs or {image_url} objects. Refer to them as @Image1, @Image2 in order.",
    ),
  reference_videos: z
    .array(MuseVideoReferenceSchema)
    .max(5)
    .optional()
    .describe(
      "Reference videos up to 5 (MP4/MOV, 30 s total); public URLs or {video_url} objects. Refer to them as @Video1, @Video2 in order.",
    ),
  reference_audios: z
    .array(MuseAudioReferenceSchema)
    .max(5)
    .optional()
    .describe(
      "Reference audio up to 5 (WAV/MP3/OGG/FLAC/M4A); public URLs or {audio_url} objects. Refer to them as @Audio1, @Audio2 in order.",
    ),
  previous_video: z
    .union([z.string().url(), z.strictObject({ video_url: z.string().url() })])
    .optional()
    .describe(
      "Previous shot to continue from as a public URL or {video_url} object; prompt should describe only what happens next",
    ),
  ratio: z
    .enum(["16:9", "9:16", "1:1", "4:3", "3:4", "21:9", "auto"])
    .default("16:9")
    .describe(
      "Output aspect ratio. auto lets the model choose from the prompt; default 16:9.",
    ),
  resolution: z
    .enum(["720p"])
    .default("720p")
    .describe("Output resolution. Only 720p is supported."),
  duration: z
    .union([z.literal(-1), z.number().int().min(4).max(30)])
    .default(10)
    .describe("Video length 4-30 seconds, or -1 to let the model decide"),
  nsfw_checker: z
    .boolean()
    .optional()
    .describe("Optional provider content filter; provider default is false"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional: URL for task completion notifications"),
});
