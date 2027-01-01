import { z } from "zod";

const callBackUrlField = z
  .string()
  .url()
  .optional()
  .describe(
    "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
  );

const Kling4ElementNamePattern = /^[\u4e00-\u9fa5A-Za-z0-9_]{1,20}$/;
const Kling4ReservedElementNamePattern =
  /^(?:(?:image|video|keyframe|object|audio)_\d+|first_frame|last_frame)$/i;

const Kling4ElementSchema = z.strictObject({
  name: z
    .string()
    .regex(
      Kling4ElementNamePattern,
      "Element name must be 1-20 characters of Chinese characters, letters, digits, or underscore",
    )
    .describe("Subject name referenced in the prompt as @name"),
  type: z
    .enum(["image", "video"])
    .optional()
    .describe(
      "Kling 4.0 Flash only: image (default) or video subject. Not accepted on Kling 4.0.",
    ),
  image_urls: z
    .array(z.string().url())
    .min(2)
    .max(4)
    .optional()
    .describe(
      "2 to 4 reference image URLs for an image subject. The first image is the primary view. Cannot be combined with video_url.",
    ),
  video_url: z
    .string()
    .url()
    .optional()
    .describe(
      "One 3 to 8 second single-shot character video URL for a video subject. Cannot be combined with image_urls.",
    ),
  tag: z
    .enum([
      "character",
      "animal",
      "prop",
      "costume",
      "scene",
      "effect",
      "others",
    ])
    .optional()
    .describe(
      "Subject category. Video subjects must be character. Optional for image subjects.",
    ),
  description: z
    .string()
    .max(100)
    .optional()
    .describe("Optional subject description, maximum 100 characters"),
  voice_url: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional reference audio URL bound to a character subject. Not used standalone.",
    ),
});

const Kling4VoiceSchema = z.strictObject({
  name: z
    .string()
    .regex(
      Kling4ElementNamePattern,
      "Voice name must be 1-20 characters of Chinese characters, letters, digits, or underscore",
    )
    .describe("Voice name referenced in the prompt as @name"),
  audio_url: z
    .string()
    .url()
    .describe("Publicly accessible reference audio URL"),
});

export const KlingVideo4Schema = z
  .strictObject({
    model: z
      .enum(["4.5-preview", "4.0", "4.0-flash"])
      .default("4.5-preview")
      .describe(
        "Kling 4.x model: 4.5-preview (default), 4.0, or 4.0-flash. Routes to the matching provider endpoint from the provided inputs.",
      ),
    prompt: z
      .string()
      .min(1)
      .max(52000)
      .optional()
      .describe(
        "Text prompt. Required for 4.0, 4.0-flash, and Kling 4.5 text and reference modes; optional for Kling 4.5 image-to-video. Maximum 52,000 characters for Kling 4.5 text and image modes (20,000 for reference), 8,000 for Kling 4.0 and Flash.",
      ),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL. Selects Kling 4.5 image-to-video. Kling 4.0 and Flash keyframe endpoints accept it as an optional first keyframe.",
      ),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Last-frame image URL. Kling 4.5 requires first_frame_url. Kling 4.0 keyframe-to-video accepts it. Not supported on Kling 4.0 Flash.",
      ),
    keyframe_urls: z
      .array(z.string().url())
      .max(8)
      .optional()
      .describe(
        "Kling 4.0 only: middle-frame image URLs in chronological order, up to 8 and limited by duration. Not supported on Flash.",
      ),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Reference images. Kling 4.5 accepts 1 to 9 and requires prompt. Kling 4.0 and Flash accept up to 10 and select reference-to-video.",
      ),
    video_urls: z
      .array(z.string().url())
      .min(1)
      .max(5)
      .optional()
      .describe(
        "Kling 4.0 and Flash reference videos, up to 5 clips. Selects reference-to-video.",
      ),
    keep_original_sound: z
      .boolean()
      .optional()
      .describe(
        "Kling 4.0 and Flash: keep the reference video audio. Only takes effect with video_urls.",
      ),
    elements: z
      .array(Kling4ElementSchema)
      .max(7)
      .optional()
      .describe(
        "Kling 4.0 and Flash one-time subjects, up to 7 with at most 3 video subjects. Selects reference-to-video.",
      ),
    voices: z
      .array(Kling4VoiceSchema)
      .max(3)
      .optional()
      .describe(
        "Kling 4.0 only: standalone voice references, up to 3. Not supported on Flash. Selects reference-to-video.",
      ),
    aspect_ratio: z
      .enum(["auto", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"])
      .optional()
      .describe(
        "Aspect ratio. Kling 4.5 text accepts auto plus all six fixed ratios; Kling 4.5 reference accepts the six fixed ratios without auto; Kling 4.5 image-to-video does not accept it. Kling 4.0 accepts all values. Flash keyframe does not accept auto; Flash reference accepts all values.",
      ),
    resolution: z
      .enum(["480p", "720p", "1080p", "4k"])
      .optional()
      .describe(
        "Output resolution. Kling 4.5: 480p or 1080p (default 1080p, or 480p with draft true). Kling 4.0: 720p, 1080p, or 4k (default 720p). Flash: 720p only.",
      ),
    duration: z
      .number()
      .int()
      .min(3)
      .max(45)
      .optional()
      .describe(
        "Video length in whole seconds. Kling 4.5: 3 to 45, optional with no default. Kling 4.0: 3 to 30 (default 5). Flash: 3 to 20 (default 5).",
      ),
    dynamic_range: z
      .enum(["sdr", "hdr"])
      .optional()
      .describe(
        "Kling 4.0 only: sdr (default) or hdr. hdr requires resolution 1080p or 4k; 720p with hdr is rejected.",
      ),
    draft: z
      .boolean()
      .optional()
      .describe(
        "Kling 4.5 Preview only: generate a 480p draft that can later be converted with draft-to-video. Cannot be combined with resolution 1080p.",
      ),
    draft_task_id: z
      .string()
      .min(1)
      .max(100)
      .optional()
      .describe(
        "Kling 4.5 Preview only: taskId of a successful 480p draft created with draft true. Selects draft-to-video and accepts no other input fields.",
      ),
    callBackUrl: callBackUrlField,
  })
  .superRefine((data, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const hasValues = (value?: unknown[]) =>
      Array.isArray(value) && value.length > 0;

    if (data.model !== "4.5-preview") {
      if (data.draft !== undefined)
        issue(["draft"], "draft is only supported on Kling 4.5 Preview");
      if (data.draft_task_id !== undefined)
        issue(
          ["draft_task_id"],
          "draft_task_id is only supported on Kling 4.5 Preview",
        );
    }

    if (data.model === "4.5-preview") {
      const unsupported = [
        "keyframe_urls",
        "video_urls",
        "keep_original_sound",
        "elements",
        "voices",
        "dynamic_range",
      ] as const;
      for (const key of unsupported) {
        if (data[key] !== undefined)
          issue([key], `${key} is not supported on Kling 4.5 Preview`);
      }

      if (data.draft_task_id !== undefined) {
        const disallowed = [
          "prompt",
          "first_frame_url",
          "last_frame_url",
          "image_urls",
          "aspect_ratio",
          "resolution",
          "duration",
          "draft",
        ] as const;
        for (const key of disallowed) {
          if (data[key] !== undefined)
            issue(
              [key],
              "Kling 4.5 Preview draft-to-video accepts only draft_task_id",
            );
        }
        return;
      }

      if (
        data.resolution !== undefined &&
        data.resolution !== "480p" &&
        data.resolution !== "1080p"
      ) {
        issue(
          ["resolution"],
          "Kling 4.5 Preview resolution must be 480p or 1080p",
        );
      }
      if (data.draft === true && data.resolution === "1080p") {
        issue(
          ["resolution"],
          "resolution 1080p cannot be combined with draft true; drafts are 480p",
        );
      }

      if (data.image_urls !== undefined) {
        if (data.image_urls.length > 9) {
          issue(
            ["image_urls"],
            "Kling 4.5 Preview reference-to-video accepts 1 to 9 image_urls",
          );
        }
        if (data.prompt === undefined || data.prompt.trim().length === 0) {
          issue(["prompt"], "reference-to-video requires prompt");
        } else if (data.prompt.length > 20000) {
          issue(
            ["prompt"],
            "Kling 4.5 Preview reference-to-video prompt must be at most 20000 characters",
          );
        }
        if (data.first_frame_url !== undefined)
          issue(
            ["first_frame_url"],
            "first_frame_url is not supported in reference-to-video",
          );
        if (data.last_frame_url !== undefined)
          issue(
            ["last_frame_url"],
            "last_frame_url is not supported in reference-to-video",
          );
        if (data.aspect_ratio === "auto")
          issue(
            ["aspect_ratio"],
            "Kling 4.5 Preview reference-to-video does not support aspect_ratio auto",
          );
      } else if (data.first_frame_url !== undefined) {
        if (data.aspect_ratio !== undefined)
          issue(
            ["aspect_ratio"],
            "aspect_ratio is not supported in Kling 4.5 Preview image-to-video",
          );
      } else {
        if (data.last_frame_url !== undefined)
          issue(
            ["last_frame_url"],
            "last_frame_url requires first_frame_url in Kling 4.5 Preview",
          );
        if (data.prompt === undefined || data.prompt.trim().length === 0)
          issue(["prompt"], "text-to-video requires prompt");
      }
      return;
    }

    if (data.prompt === undefined || data.prompt.trim().length === 0) {
      issue(["prompt"], `Kling ${data.model} requires prompt`);
    } else if (data.prompt.length > 8000) {
      issue(
        ["prompt"],
        `Kling ${data.model} prompt must be at most 8000 characters`,
      );
    }

    if (data.model === "4.0") {
      if (
        data.resolution !== undefined &&
        !["720p", "1080p", "4k"].includes(data.resolution)
      ) {
        issue(
          ["resolution"],
          "Kling 4.0 resolution must be 720p, 1080p, or 4k",
        );
      }
      if (data.duration !== undefined && data.duration > 30) {
        issue(
          ["duration"],
          "Kling 4.0 duration must be an integer from 3 to 30 seconds",
        );
      }
      const effectiveResolution = data.resolution ?? "720p";
      if (
        data.dynamic_range === "hdr" &&
        !["1080p", "4k"].includes(effectiveResolution)
      ) {
        issue(
          ["dynamic_range"],
          "dynamic_range hdr requires resolution 1080p or 4k",
        );
      }

      const isReference =
        hasValues(data.image_urls) ||
        hasValues(data.video_urls) ||
        hasValues(data.elements) ||
        hasValues(data.voices);

      if (isReference) {
        for (const key of [
          "first_frame_url",
          "keyframe_urls",
          "last_frame_url",
        ] as const) {
          if (data[key] !== undefined)
            issue(
              [key],
              `${key} is not supported in Kling 4.0 reference-to-video`,
            );
        }

        const seenNames = new Set<string>();
        let videoSubjects = 0;
        data.elements?.forEach((element, index) => {
          if (element.type !== undefined) {
            issue(
              ["elements", index, "type"],
              "type is not supported on Kling 4.0 elements; use image_urls or video_url",
            );
          }
          if (Kling4ReservedElementNamePattern.test(element.name)) {
            issue(
              ["elements", index, "name"],
              "Element name is reserved and cannot be used",
            );
          }
          const lower = element.name.toLowerCase();
          if (seenNames.has(lower)) {
            issue(
              ["elements", index, "name"],
              "Element and voice names must be unique case-insensitively",
            );
          }
          seenNames.add(lower);
          const isVideo = element.video_url !== undefined;
          const hasImages = element.image_urls !== undefined;
          if (isVideo && hasImages) {
            issue(
              ["elements", index],
              "Element accepts either image_urls or video_url, not both",
            );
          } else if (!isVideo && !hasImages) {
            issue(
              ["elements", index],
              "Element requires image_urls (2 to 4 images) or video_url",
            );
          }
          if (isVideo) {
            videoSubjects += 1;
            if (element.tag !== undefined && element.tag !== "character") {
              issue(
                ["elements", index, "tag"],
                "Video subjects must use tag character",
              );
            }
          }
          if (
            element.voice_url !== undefined &&
            hasImages &&
            element.tag !== undefined &&
            element.tag !== "character"
          ) {
            issue(
              ["elements", index, "voice_url"],
              "voice_url requires a character subject",
            );
          }
        });
        data.voices?.forEach((voice, index) => {
          if (Kling4ReservedElementNamePattern.test(voice.name)) {
            issue(
              ["voices", index, "name"],
              "Voice name is reserved and cannot be used",
            );
          }
          const lower = voice.name.toLowerCase();
          if (seenNames.has(lower)) {
            issue(
              ["voices", index, "name"],
              "Element and voice names must be unique case-insensitively",
            );
          }
          seenNames.add(lower);
        });

        if (videoSubjects > 3) {
          issue(["elements"], "At most 3 video subjects are allowed");
        }
        const videoInputs = (data.video_urls?.length ?? 0) + videoSubjects;
        if (videoInputs > 5) {
          issue(
            ["video_urls"],
            "Reference videos plus video subjects cannot exceed 5",
          );
        }
        const totalMaterials =
          (data.image_urls?.length ?? 0) +
          (data.video_urls?.length ?? 0) +
          (data.elements?.length ?? 0) +
          (data.voices?.length ?? 0);
        if (totalMaterials > 15) {
          issue(
            ["elements"],
            "image_urls, video_urls, elements, and voices together cannot exceed 15 items",
          );
        }
      } else {
        for (const key of [
          "image_urls",
          "video_urls",
          "keep_original_sound",
          "elements",
          "voices",
        ] as const) {
          if (data[key] !== undefined)
            issue(
              [key],
              `${key} is not supported in Kling 4.0 keyframe-to-video`,
            );
        }
      }
      return;
    }

    // Kling 4.0 Flash
    if (data.resolution !== undefined && data.resolution !== "720p") {
      issue(["resolution"], "Kling 4.0 Flash only supports resolution 720p");
    }
    if (data.duration !== undefined && data.duration > 20) {
      issue(
        ["duration"],
        "Kling 4.0 Flash duration must be an integer from 3 to 20 seconds",
      );
    }
    for (const key of [
      "keyframe_urls",
      "last_frame_url",
      "dynamic_range",
      "voices",
    ] as const) {
      if (data[key] !== undefined)
        issue([key], `${key} is not supported on Kling 4.0 Flash`);
    }

    const isReference =
      hasValues(data.image_urls) ||
      hasValues(data.video_urls) ||
      hasValues(data.elements);

    if (isReference) {
      if (data.first_frame_url !== undefined) {
        issue(
          ["first_frame_url"],
          "first_frame_url cannot be combined with reference inputs on Kling 4.0 Flash",
        );
      }
      const seenNames = new Set<string>();
      let videoSubjects = 0;
      data.elements?.forEach((element, index) => {
        if (Kling4ReservedElementNamePattern.test(element.name)) {
          issue(
            ["elements", index, "name"],
            "Element name is reserved and cannot be used",
          );
        }
        const lower = element.name.toLowerCase();
        if (seenNames.has(lower)) {
          issue(
            ["elements", index, "name"],
            "Element names must be unique case-insensitively",
          );
        }
        seenNames.add(lower);
        const type = element.type ?? "image";
        if (type === "video") {
          videoSubjects += 1;
          if (element.video_url === undefined)
            issue(
              ["elements", index, "video_url"],
              "Video subject requires video_url",
            );
          if (element.image_urls !== undefined)
            issue(
              ["elements", index, "image_urls"],
              "Video subject cannot include image_urls",
            );
          if (element.tag !== undefined && element.tag !== "character")
            issue(
              ["elements", index, "tag"],
              "Video subjects must use tag character",
            );
        } else {
          if (element.image_urls === undefined)
            issue(
              ["elements", index, "image_urls"],
              "Image subject requires 2 to 4 image_urls",
            );
          if (element.video_url !== undefined)
            issue(
              ["elements", index, "video_url"],
              "Image subject cannot include video_url",
            );
          if (
            element.voice_url !== undefined &&
            element.tag !== undefined &&
            element.tag !== "character"
          ) {
            issue(
              ["elements", index, "voice_url"],
              "voice_url requires a character subject",
            );
          }
        }
      });

      if (videoSubjects > 3) {
        issue(["elements"], "At most 3 video subjects are allowed");
      }
      const videoInputs = (data.video_urls?.length ?? 0) + videoSubjects;
      if (videoInputs > 5) {
        issue(
          ["video_urls"],
          "Reference videos plus video subjects cannot exceed 5",
        );
      }
      const totalMaterials =
        (data.image_urls?.length ?? 0) +
        (data.video_urls?.length ?? 0) +
        (data.elements?.length ?? 0);
      if (totalMaterials > 15) {
        issue(
          ["elements"],
          "image_urls, video_urls, and elements together cannot exceed 15 items",
        );
      }
    } else {
      for (const key of [
        "image_urls",
        "video_urls",
        "keep_original_sound",
        "elements",
      ] as const) {
        if (data[key] !== undefined)
          issue(
            [key],
            `${key} is not supported in Kling 4.0 Flash keyframe-to-video`,
          );
      }
      if (data.aspect_ratio === "auto") {
        issue(
          ["aspect_ratio"],
          "Kling 4.0 Flash keyframe-to-video does not support aspect_ratio auto",
        );
      }
    }
  });

const KlingO3ShotSchema = z.strictObject({
  prompt: z
    .string()
    .min(1)
    .max(512)
    .describe("Shot description, maximum 512 characters"),
  duration: z
    .number()
    .int()
    .min(1)
    .max(12)
    .describe(
      "Shot duration in seconds, 1 to 12. All shots must total at most 15 seconds.",
    ),
});

const KlingO3ElementSchema = z
  .strictObject({
    name: z.string().min(1).describe("Subject name referenced as @name"),
    description: z.string().min(1).describe("Subject description"),
    element_input_urls: z
      .array(z.string().url())
      .min(1)
      .max(4)
      .describe(
        "2 to 4 image URLs for a multi-image subject, or exactly 1 video URL for a video character subject",
      ),
    element_input_audio_urls: z
      .array(z.string().url())
      .optional()
      .describe("Optional subject reference audio URLs"),
    start_time: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe(
        "Optional video character trim start in milliseconds, default 0",
      ),
    end_time: z
      .number()
      .int()
      .min(3000)
      .optional()
      .describe(
        "Optional video character trim end in milliseconds, default 8000",
      ),
  })
  .superRefine((element, ctx) => {
    if (
      element.start_time !== undefined &&
      element.end_time !== undefined &&
      element.end_time <= element.start_time
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: "end_time must be greater than start_time",
      });
    }
  });

const KlingO3DurationSchema = z
  .union([
    z.number().int().min(3).max(15),
    z.string().regex(/^(?:[3-9]|1[0-5])$/, "duration must be 3 to 15 seconds"),
  ])
  .optional()
  .describe(
    "Total video duration in seconds, 3 to 15. Integer for text, image, and reference modes; transformation sends a string.",
  );

export const KlingO3VideoSchema = z
  .strictObject({
    mode: z
      .enum([
        "text-to-video",
        "image-to-video",
        "reference-to-video",
        "transformation",
      ])
      .describe(
        "Required Kling 3.0 Omni mode: text-to-video, image-to-video, reference-to-video, or transformation",
      ),
    prompt: z
      .string()
      .min(1)
      .max(3072)
      .refine((value) => value.trim().length > 0, "prompt must not be blank")
      .describe("Required prompt, 1 to 3072 characters and not blank"),
    image_urls: z
      .array(z.string().url())
      .max(7)
      .optional()
      .describe(
        "Image URLs: 1 or 2 first/last frames for image-to-video; 1 to 7 references without video for reference-to-video; up to 4 with video in reference-to-video and transformation.",
      ),
    video_urls: z
      .array(z.string().url())
      .max(1)
      .optional()
      .describe(
        "Exactly 1 source video URL for reference-to-video and transformation; not accepted in text-to-video or image-to-video",
      ),
    duration: KlingO3DurationSchema,
    resolution: z
      .enum(["720p", "1080p", "4k"])
      .optional()
      .describe("Output resolution: 720p (default), 1080p, or 4k"),
    aspect_ratio: z
      .enum(["16:9", "9:16", "1:1", "auto"])
      .optional()
      .describe(
        "Aspect ratio. Text-to-video accepts 16:9, 9:16, 1:1. Video-only reference and transformation require auto. Image-to-video accepts auto unless customize_multi_shots is true (then 16:9, 9:16, 1:1). Reference without video and video with images accept 16:9, 9:16, 1:1.",
      ),
    audio: z
      .boolean()
      .optional()
      .describe(
        "Enable audio. Must be false when a reference video is provided.",
      ),
    customize_multi_shots: z
      .boolean()
      .optional()
      .describe(
        "Custom multi-shot mode. Requires 1 to 6 multi_prompt shots. Cannot both be true with prefer_multi_shots. Not accepted in transformation or with reference video input.",
      ),
    prefer_multi_shots: z
      .boolean()
      .optional()
      .describe(
        "Intelligent shot planning. Mutually exclusive with customize_multi_shots. Not accepted in transformation or with reference video input.",
      ),
    multi_prompt: z
      .array(KlingO3ShotSchema)
      .max(6)
      .optional()
      .describe(
        "Custom shots, 1 to 6 entries with prompt and duration. Required when customize_multi_shots is true; omit or pass an empty array otherwise.",
      ),
    elements: z
      .array(KlingO3ElementSchema)
      .max(7)
      .optional()
      .describe("Optional one-time subject assets"),
    callBackUrl: callBackUrlField,
  })
  .superRefine((data, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const multiShot = data.customize_multi_shots === true;

    if (multiShot && data.prefer_multi_shots === true) {
      issue(
        ["prefer_multi_shots"],
        "customize_multi_shots and prefer_multi_shots cannot both be true",
      );
    }
    if (multiShot) {
      if (data.multi_prompt === undefined || data.multi_prompt.length === 0) {
        issue(
          ["multi_prompt"],
          "customize_multi_shots true requires 1 to 6 multi_prompt shots",
        );
      } else {
        const total = data.multi_prompt.reduce(
          (sum, shot) => sum + shot.duration,
          0,
        );
        if (total > 15) {
          issue(
            ["multi_prompt"],
            "multi_prompt shot durations must total at most 15 seconds",
          );
        }
      }
    } else if (
      data.multi_prompt !== undefined &&
      data.multi_prompt.length > 0
    ) {
      issue(
        ["multi_prompt"],
        "multi_prompt requires customize_multi_shots true; omit it or pass an empty array",
      );
    }

    if (data.mode === "text-to-video") {
      if (data.image_urls !== undefined)
        issue(["image_urls"], "text-to-video does not accept image_urls");
      if (data.video_urls !== undefined)
        issue(["video_urls"], "text-to-video does not accept video_urls");
      if (data.aspect_ratio === "auto")
        issue(
          ["aspect_ratio"],
          "text-to-video aspect_ratio must be 16:9, 9:16, or 1:1",
        );
      return;
    }

    if (data.mode === "image-to-video") {
      if (data.image_urls === undefined || data.image_urls.length === 0) {
        issue(["image_urls"], "image-to-video requires 1 or 2 image_urls");
      } else if (data.image_urls.length > 2) {
        issue(
          ["image_urls"],
          "image-to-video accepts 1 first frame or 2 first and last frame image_urls",
        );
      }
      if (data.video_urls !== undefined)
        issue(["video_urls"], "image-to-video does not accept video_urls");
      if (multiShot) {
        if (
          data.aspect_ratio !== "16:9" &&
          data.aspect_ratio !== "9:16" &&
          data.aspect_ratio !== "1:1"
        ) {
          issue(
            ["aspect_ratio"],
            "aspect_ratio must be 16:9, 9:16, or 1:1 when customize_multi_shots is true",
          );
        }
      } else if (
        data.aspect_ratio !== undefined &&
        data.aspect_ratio !== "auto"
      ) {
        issue(
          ["aspect_ratio"],
          "aspect_ratio must be auto unless customize_multi_shots is true",
        );
      }
      return;
    }

    if (data.mode === "reference-to-video") {
      if (data.video_urls !== undefined) {
        if (data.video_urls.length !== 1)
          issue(
            ["video_urls"],
            "reference-to-video requires exactly 1 video_urls entry",
          );
        if (data.customize_multi_shots !== undefined)
          issue(
            ["customize_multi_shots"],
            "customize_multi_shots is not accepted when video_urls is provided",
          );
        if (data.prefer_multi_shots !== undefined)
          issue(
            ["prefer_multi_shots"],
            "prefer_multi_shots is not accepted when video_urls is provided",
          );
        if (data.multi_prompt !== undefined)
          issue(
            ["multi_prompt"],
            "multi_prompt is not accepted when video_urls is provided",
          );
        if (data.audio === true)
          issue(["audio"], "audio must be false when video_urls is provided");
        if (data.image_urls !== undefined) {
          if (data.image_urls.length === 0 || data.image_urls.length > 4)
            issue(
              ["image_urls"],
              "reference-to-video accepts 1 to 4 image_urls when video_urls is provided",
            );
          if (data.aspect_ratio === "auto")
            issue(
              ["aspect_ratio"],
              "aspect_ratio auto is not supported when video_urls and image_urls are combined",
            );
        } else {
          if (data.aspect_ratio !== undefined && data.aspect_ratio !== "auto") {
            issue(
              ["aspect_ratio"],
              "aspect_ratio must be auto for video-only reference-to-video",
            );
          }
          if (data.duration !== undefined)
            issue(
              ["duration"],
              "duration is not accepted for video-only reference-to-video",
            );
        }
      } else {
        if (data.image_urls === undefined || data.image_urls.length === 0) {
          issue(
            ["image_urls"],
            "reference-to-video requires image_urls when video_urls is omitted",
          );
        } else if (data.image_urls.length > 7) {
          issue(
            ["image_urls"],
            "reference-to-video accepts at most 7 image_urls without a video",
          );
        }
        if (data.aspect_ratio === "auto")
          issue(
            ["aspect_ratio"],
            "reference-to-video aspect_ratio must be 16:9, 9:16, or 1:1",
          );
      }
      return;
    }

    // transformation
    if (data.video_urls === undefined || data.video_urls.length !== 1) {
      issue(
        ["video_urls"],
        "transformation requires exactly 1 video_urls entry",
      );
    }
    if (data.customize_multi_shots !== undefined)
      issue(
        ["customize_multi_shots"],
        "transformation does not accept customize_multi_shots",
      );
    if (data.prefer_multi_shots !== undefined)
      issue(
        ["prefer_multi_shots"],
        "transformation does not accept prefer_multi_shots",
      );
    if (data.multi_prompt !== undefined)
      issue(["multi_prompt"], "transformation does not accept multi_prompt");
    if (data.image_urls !== undefined) {
      if (data.image_urls.length === 0 || data.image_urls.length > 4)
        issue(
          ["image_urls"],
          "transformation accepts 1 to 4 image_urls when provided",
        );
      if (data.aspect_ratio === "auto")
        issue(
          ["aspect_ratio"],
          "aspect_ratio auto is not supported when image_urls and video_urls are combined",
        );
    } else {
      if (data.aspect_ratio !== undefined && data.aspect_ratio !== "auto")
        issue(
          ["aspect_ratio"],
          "aspect_ratio must be auto for video-only transformation",
        );
      if (data.duration !== undefined)
        issue(
          ["duration"],
          "duration is only accepted when transformation includes image_urls",
        );
    }
  });

export const KlingMotionControlSchema = z
  .strictObject({
    model: z
      .enum(["3.0", "2.6"])
      .default("3.0")
      .describe(
        "Motion Control model version: 3.0 (default, kling-3.0/motion-control) or 2.6 (kling-2.6/motion-control)",
      ),
    prompt: z
      .string()
      .max(2500)
      .optional()
      .describe("Optional text prompt, 0 to 2500 characters"),
    input_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .describe(
        "Required single reference image URL showing the subject's head, shoulders, and torso",
      ),
    video_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .describe("Required single motion reference video URL, 3 to 30 seconds"),
    mode: z
      .enum(["720p", "1080p"])
      .default("720p")
      .describe("Output resolution: 720p (default) or 1080p"),
    character_orientation: z
      .enum(["image", "video"])
      .optional()
      .describe(
        "Character orientation source: image (max 10 second video) or video (max 30 second video). Required for model 2.6; optional for 3.0 with default video.",
      ),
    callBackUrl: callBackUrlField,
  })
  .superRefine((data, ctx) => {
    if (data.model === "2.6" && data.character_orientation === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["character_orientation"],
        message:
          "character_orientation is required for Kling 2.6 motion control",
      });
    }
  });

export const Kling3TurboVideoSchema = z
  .strictObject({
    prompt: z
      .string()
      .min(1)
      .max(2500)
      .describe("Required text prompt, maximum 2500 characters"),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .optional()
      .describe(
        "Optional single image URL. When provided selects image-to-video; omit for text-to-video.",
      ),
    duration: z
      .union([
        z.number().int().min(3).max(15),
        z
          .string()
          .regex(/^(?:[3-9]|1[0-5])$/, "duration must be 3 to 15 seconds"),
      ])
      .describe(
        "Required video duration in seconds, 3 to 15. Sent as the provider string value.",
      ),
    aspect_ratio: z
      .enum(["1:1", "9:16", "16:9"])
      .optional()
      .describe(
        "Required for text-to-video. Not accepted when image_urls is provided.",
      ),
    resolution: z
      .enum(["720p", "1080p"])
      .describe("Required output resolution: 720p or 1080p"),
    callBackUrl: callBackUrlField,
  })
  .superRefine((data, ctx) => {
    if (data.image_urls?.length) {
      if (data.aspect_ratio !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["aspect_ratio"],
          message:
            "aspect_ratio is only supported for text-to-video; omit it when image_urls is provided",
        });
      }
    } else if (data.aspect_ratio === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "text-to-video requires aspect_ratio: 1:1, 9:16, or 16:9",
      });
    }
  });
