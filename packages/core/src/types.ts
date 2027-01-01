import { z } from "zod";

// Kie.ai takes ElevenLabs voice IDs, not names (James is the Kie.ai default).
export const ELEVENLABS_DEFAULT_VOICE_ID = "EkK5I93UQWFDigLMpZcX";
// Only names that map to exactly one voice in the Kie.ai voice list.
export const ELEVENLABS_VOICE_ALIASES: Record<string, string> = {
  Aria: "TC0Zp7WVFzhA8zpTlRqV",
  Laura: "FGY2WhTYpPnrIDTdsKH5",
  Callum: "N2lVS1w4EtoT3dr4eOWO",
  Liam: "TX3LPaxmHKxFdv7VOQHJ",
  Brian: "nPczCjzI2devNBz1zQrb",
};

// Zod schemas for request validation
// Nano Banana 2 / 2 Lite / 2.1 / 3 / Pro and the Nano Banana 3 layer, segment, and upscale tasks
export const NanoBananaImageSchema = z
  .object({
    operation: z
      .enum(["generate", "layer-decomposition", "segment", "upscale"])
      .default("generate")
      .optional()
      .describe(
        "Operation: generate/edit images with a Nano Banana model, or run a Nano Banana 3 layer-decomposition, segment, or upscale task",
      ),
    model: z
      .enum([
        "nano-banana-2",
        "nano-banana-2-lite",
        "nano-banana-2-1",
        "nano-banana-3",
        "nano-banana-pro",
      ])
      .default("nano-banana-2")
      .optional()
      .describe(
        "Nano Banana model: nano-banana-2 (4K, 14 references), nano-banana-2-lite (1K, 10 references), nano-banana-2-1 (4K, 10 references), nano-banana-3 (8K, 14 references, masks and video references), or nano-banana-pro (4K, 8 references)",
      ),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .optional()
      .describe(
        "Text prompt for image generation or editing (max 5000 chars in this schema; the provider accepts up to 20000)",
      ),
    image_input: z
      .array(z.string().url())
      .min(1)
      .max(14)
      .optional()
      .describe(
        "Array of reference image URLs for editing (up to 14 on Nano Banana 2 and 3, 10 on 2 Lite and 2.1, 8 on Pro)",
      ),
    image_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Source image URL for layer-decomposition, segment, and upscale operations, or mask editing source",
      ),
    mask_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Nano Banana 3 mask PNG URL with white as the editable area. Requires image_input and aspect_ratio auto",
      ),
    video_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Nano Banana 3 public YouTube or MP4/MOV/WebM video reference URL (max 100 MB and 10 minutes)",
      ),
    background: z
      .enum(["auto", "transparent", "opaque"])
      .optional()
      .describe("Nano Banana 3 only: output background mode"),
    output_format: z
      .enum(["auto", "png", "jpeg", "jpg", "webp"])
      .default("png")
      .optional()
      .describe(
        "Output format for generate/edit modes. auto is Nano Banana 3 only; other models accept png or jpg",
      ),
    aspect_ratio: z
      .enum([
        "1:1",
        "1:4",
        "1:8",
        "2:3",
        "3:2",
        "3:4",
        "4:1",
        "4:3",
        "4:5",
        "5:4",
        "8:1",
        "9:16",
        "16:9",
        "21:9",
        "auto",
      ])
      .optional()
      .describe(
        "Aspect ratio for generate/edit modes. Defaults to 1:1 for Nano Banana 2 family and auto for Nano Banana 3; layer-decomposition accepts the same values plus auto",
      ),
    resolution: z
      .enum(["1K", "2K", "4K", "8K"])
      .optional()
      .describe(
        "Output resolution: 1K, 2K, or 4K (2 Lite is 1K only); Nano Banana 3 adds 8K. Upscale accepts 2K, 4K, or 8K",
      ),
    google_search: z
      .boolean()
      .optional()
      .describe(
        "Enable Google Search grounding for factual image generation (Nano Banana 2 and 2 Lite)",
      ),
    layer_prompts: z
      .array(z.string().min(1).max(500))
      .min(3)
      .max(6)
      .optional()
      .describe(
        "Nano Banana 3 layer decomposition: 3-6 layer descriptions; the first describes the background",
      ),
    num_layers: z
      .enum(["auto", "3", "4", "5", "6"])
      .optional()
      .describe(
        "Nano Banana 3 layer decomposition: number of layers including the background; auto or equal to layer_prompts length",
      ),
    objects: z
      .array(z.string().min(1).max(200))
      .min(1)
      .max(6)
      .optional()
      .describe(
        "Nano Banana 3 segment: objects to cut out, 1-6 items of up to 200 characters each",
      ),
    marked_image_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Nano Banana 3 segment: copy of the image with the target object marked",
      ),
    placement: z
      .enum(["original", "centered"])
      .optional()
      .describe("Nano Banana 3 segment: output placement"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
      ),
  })
  .superRefine((data, ctx) => {
    const operation = data.operation ?? "generate";
    const issue = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    if (operation === "generate") {
      if (!data.prompt)
        issue(["prompt"], "prompt is required to generate or edit an image");
      const imageCount = data.image_input?.length ?? 0;
      if (data.model === "nano-banana-2-lite") {
        if (imageCount > 10)
          issue(
            ["image_input"],
            "nano-banana-2-lite supports up to 10 references",
          );
        if (data.resolution && data.resolution !== "1K")
          issue(["resolution"], "nano-banana-2-lite supports 1K only");
      }
      if (data.model === "nano-banana-2-1" && imageCount > 10)
        issue(["image_input"], "nano-banana-2-1 supports up to 10 references");
      if (data.model === "nano-banana-pro" && imageCount > 8)
        issue(["image_input"], "nano-banana-pro supports up to 8 references");
      if (data.model === "nano-banana-3") {
        if (data.mask_url) {
          if (imageCount === 0)
            issue(
              ["mask_url"],
              "mask_url requires image_input with the image to edit first",
            );
          if (imageCount > 13)
            issue(
              ["image_input"],
              "mask editing accepts up to 13 reference images",
            );
          if (data.aspect_ratio !== "auto")
            issue(["aspect_ratio"], "mask_url requires aspect_ratio auto");
          if (data.background && data.background !== "auto")
            issue(
              ["background"],
              "mask_url cannot be combined with a fixed background",
            );
          if (data.video_url)
            issue(["video_url"], "mask_url cannot be combined with video_url");
        }
        if (
          data.background === "transparent" &&
          (data.output_format === "jpg" || data.output_format === "jpeg")
        )
          issue(
            ["output_format"],
            "transparent background requires png or webp output",
          );
      } else {
        if (data.background !== undefined)
          issue(
            ["background"],
            "background is only supported by nano-banana-3",
          );
        if (data.mask_url !== undefined)
          issue(["mask_url"], "mask_url is only supported by nano-banana-3");
        if (data.video_url !== undefined)
          issue(["video_url"], "video_url is only supported by nano-banana-3");
        if (data.output_format && !["png", "jpg"].includes(data.output_format))
          issue(
            ["output_format"],
            "This Nano Banana model accepts png or jpg output",
          );
        if (data.resolution === "8K")
          issue(["resolution"], "8K is only supported by nano-banana-3");
      }
      if (
        data.google_search !== undefined &&
        data.model !== "nano-banana-2" &&
        data.model !== "nano-banana-2-lite"
      )
        issue(
          ["google_search"],
          "google_search is only supported by Nano Banana 2 and 2 Lite",
        );
      return;
    }

    if (!data.image_url)
      issue(
        ["image_url"],
        "image_url is required for this Nano Banana 3 operation",
      );
    if (operation === "layer-decomposition") {
      if (
        data.num_layers &&
        data.num_layers !== "auto" &&
        data.layer_prompts &&
        Number(data.num_layers) !== data.layer_prompts.length
      )
        issue(
          ["num_layers"],
          "num_layers must be auto or equal the layer_prompts length",
        );
      return;
    }
    if (operation === "segment") {
      if (!data.objects?.length && !data.marked_image_url)
        issue(["objects"], "Provide objects, marked_image_url, or both");
      if (data.prompt && data.prompt.length > 500)
        issue(["prompt"], "segment prompt is limited to 500 characters");
      return;
    }
    if (
      operation === "upscale" &&
      data.resolution &&
      !["2K", "4K", "8K"].includes(data.resolution)
    )
      issue(["resolution"], "upscale resolution must be 2K, 4K, or 8K");
  });

export const Veo3GenerateSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(2000)
      .describe("Text prompt describing desired video content"),
    imageUrls: z
      .array(z.string().url())
      .min(1)
      .max(3)
      .optional()
      .describe(
        "Image URLs: FIRST_AND_LAST_FRAMES_2_VIDEO takes 1 image (first frame) or 2 images (first and last frame); REFERENCE_2_VIDEO takes 1-3 reference images and always generates 8 seconds",
      ),
    model: z
      .enum(["veo3_lite"])
      .default("veo3_lite")
      .describe(
        "Veo 3.1 tier. veo3_lite is the only available tier since 2026-12-09; veo3_fast and veo3 were retired",
      ),
    generationType: z
      .enum([
        "TEXT_2_VIDEO",
        "FIRST_AND_LAST_FRAMES_2_VIDEO",
        "REFERENCE_2_VIDEO",
      ])
      .optional()
      .describe(
        "Generation mode. When omitted, it is derived from imageUrls: none is text-to-video, 1-2 images are first/last frames, 3 images are reference-to-video",
      ),
    watermark: z
      .string()
      .max(100)
      .optional()
      .describe("Watermark text to add to video"),
    aspectRatio: z
      .enum(["16:9", "9:16", "Auto"])
      .default("16:9")
      .describe("Video aspect ratio"),
    resolution: z
      .enum(["720p", "1080p", "4k"])
      .default("720p")
      .optional()
      .describe("Output resolution: 720p (default), 1080p, or 4k"),
    duration: z
      .union([z.literal(4), z.literal(6), z.literal(8)])
      .default(8)
      .optional()
      .describe(
        "Duration in seconds: 4, 6, or 8. REFERENCE_2_VIDEO only supports 8",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Callback URL for task completion notifications"),
    enableTranslation: z
      .boolean()
      .default(true)
      .optional()
      .describe("Auto-translate prompts to English for better results"),
  })
  .superRefine((data, ctx) => {
    const imageCount = data.imageUrls?.length ?? 0;
    if (data.generationType === "TEXT_2_VIDEO" && imageCount > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["imageUrls"],
        message: "TEXT_2_VIDEO does not accept imageUrls",
      });
    }
    if (
      data.generationType === "FIRST_AND_LAST_FRAMES_2_VIDEO" &&
      (imageCount < 1 || imageCount > 2)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["imageUrls"],
        message: "FIRST_AND_LAST_FRAMES_2_VIDEO takes 1 or 2 image URLs",
      });
    }
    if (data.generationType === "REFERENCE_2_VIDEO") {
      if (imageCount < 1 || imageCount > 3) {
        ctx.addIssue({
          code: "custom",
          path: ["imageUrls"],
          message: "REFERENCE_2_VIDEO takes 1 to 3 reference images",
        });
      }
      if (data.duration !== undefined && data.duration !== 8) {
        ctx.addIssue({
          code: "custom",
          path: ["duration"],
          message: "REFERENCE_2_VIDEO only supports an 8 second duration",
        });
      }
    }
  });

export const SunoGenerateSchema = z
  .strictObject({
    prompt: z
      .string()
      .max(5000)
      .optional()
      .describe(
        "Optional lyrics fallback in custom mode; core idea in non-custom mode (max 3000 chars). Prompt alone is not sufficient.",
      ),
    lyrics: z
      .string()
      .max(5000)
      .optional()
      .describe(
        "Lyrics, up to 5000 characters; takes priority over prompt in custom mode",
      ),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(5)
      .optional()
      .describe("Non-custom mode image references, up to 5"),
    video_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .optional()
      .describe("Non-custom mode video reference, up to 1"),
    audio_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Non-custom mode audio references; all attachments together must not exceed 10",
      ),
    midi_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Non-custom mode MIDI references (mid/midi files); supported by V6_WILD, V6_1, V6_1_WILD; all attachments together must not exceed 10",
      ),
    customMode: z
      .boolean()
      .describe(
        "Custom mode requires title and at least one of style, lyrics, or negativeTags. Non-custom mode requires style, lyrics, or media references.",
      ),
    instrumental: z
      .boolean()
      .describe(
        "Generate instrumental music (no lyrics). In custom mode: if true, only style and title required; if false, prompt used as exact lyrics",
      ),
    model: z
      .enum(["V6", "V6_MINI", "V6_WILD", "V6_1", "V6_1_WILD"])
      .default("V6")
      .optional()
      .describe(
        "AI model version: V6 (default), V6_MINI, V6_WILD, V6_1, or V6_1_WILD",
      ),
    maxMode: z
      .boolean()
      .optional()
      .describe(
        "Custom mode only: enable Max Mode for more compute and a fuller vocal/style mix",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "URL to receive task completion updates (optional, will use KIE_AI_CALLBACK_URL env var if not provided)",
      ),
    style: z
      .string()
      .max(1000)
      .optional()
      .describe("Music style/genre, up to 1000 characters"),
    title: z
      .string()
      .max(80)
      .optional()
      .describe("Track title (required in custom mode, max 80 chars)"),
    duration: z
      .number()
      .min(10)
      .max(360)
      .optional()
      .describe(
        "Requested track duration in seconds, 10-360, custom mode only; provider default is 20",
      ),
    negativeTags: z.string().optional().describe("Music styles to exclude"),
    variety: z
      .number()
      .int()
      .min(0)
      .max(4)
      .optional()
      .describe("Custom mode variation, 0-4; provider default is 1"),
    personaId: z
      .string()
      .min(1)
      .optional()
      .describe("Existing persona or voice ID"),
    personaModel: z
      .enum(["style_persona", "voice_persona"])
      .optional()
      .describe("Persona model"),
    vocalGender: z
      .enum(["m", "f"])
      .optional()
      .describe(
        "Vocal gender preference (optional, only effective in custom mode)",
      ),
    styleWeight: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe(
        "Strength of style adherence (optional, range 0-1, up to 2 decimal places)",
      ),
    weirdnessConstraint: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe(
        "Controls experimental/creative deviation (optional, range 0-1, up to 2 decimal places)",
      ),
    audioWeight: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe(
        "Balance weight for audio features (optional, range 0-1, up to 2 decimal places)",
      ),
  })
  .superRefine((data, ctx) => {
    const mediaCount =
      (data.image_urls?.length ?? 0) +
      (data.video_urls?.length ?? 0) +
      (data.audio_urls?.length ?? 0) +
      (data.midi_urls?.length ?? 0);
    if (
      data.midi_urls?.length &&
      !["V6_WILD", "V6_1", "V6_1_WILD"].includes(data.model ?? "V6")
    )
      ctx.addIssue({
        code: "custom",
        path: ["midi_urls"],
        message: "midi_urls is supported by V6_WILD, V6_1, and V6_1_WILD",
      });
    if (data.maxMode !== undefined && !data.customMode)
      ctx.addIssue({
        code: "custom",
        path: ["maxMode"],
        message: "maxMode is only supported in custom mode",
      });
    if (data.customMode) {
      if (!data.title?.trim())
        ctx.addIssue({
          code: "custom",
          path: ["title"],
          message: "Custom mode requires title",
        });
      if (
        !data.style?.trim() &&
        !data.lyrics?.trim() &&
        !data.negativeTags?.trim()
      )
        ctx.addIssue({
          code: "custom",
          message: "Custom mode requires style, lyrics, or negativeTags",
        });
      if (mediaCount)
        ctx.addIssue({
          code: "custom",
          message: "Media references are only supported in non-custom mode",
        });
    } else {
      if ((data.prompt?.length ?? 0) > 3000)
        ctx.addIssue({
          code: "custom",
          path: ["prompt"],
          message: "Non-custom prompt must not exceed 3000 characters",
        });
      const attachments =
        mediaCount +
        Number(Boolean(data.style?.trim())) +
        Number(Boolean(data.lyrics?.trim()));
      if (!attachments || attachments > 10)
        ctx.addIssue({
          code: "custom",
          message:
            "Non-custom mode requires 1-10 attachments: style, lyrics, or media references",
        });
      for (const key of [
        "duration",
        "vocalGender",
        "styleWeight",
        "weirdnessConstraint",
        "audioWeight",
        "variety",
        "maxMode",
      ] as const) {
        if (data[key] !== undefined)
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: `${key} is only supported in custom mode`,
          });
      }
    }
    if (data.instrumental && data.audioWeight !== undefined)
      ctx.addIssue({
        code: "custom",
        path: ["audioWeight"],
        message: "audioWeight requires vocals",
      });
  });

const ElevenLabsDialogueItemSchema = z.object({
  text: z.string().min(1).max(10000).describe("Text spoken by this speaker"),
  voice: z
    .string()
    .min(1)
    .describe("ElevenLabs voice ID or accepted voice name for this segment"),
});

export const ElevenLabsAudioEffectsSchema = z
  .object({
    filter_preset_id: z
      .enum([
        "old_radio",
        "robot",
        "cheap_microphone",
        "phone",
        "low_quality_phone",
        "bright_phone",
      ])
      .optional()
      .describe("Voice filter preset"),
    background_noise_id: z
      .enum(["call_center", "cafe", "city", "keyboard"])
      .optional()
      .describe("Background noise loop"),
    environment_id: z
      .enum([
        "small_room",
        "big_room",
        "hall",
        "tunnel",
        "street",
        "valley",
        "forest",
      ])
      .optional()
      .describe("Space or room reverb"),
    distance: z
      .number()
      .min(0)
      .max(1)
      .optional()
      .describe("Speaker distance from the microphone, 0 to 1"),
    send_level: z
      .number()
      .min(0)
      .max(1)
      .optional()
      .describe("Reverb send level when environment_id is set, 0 to 1"),
    pan: z
      .number()
      .min(-1)
      .max(1)
      .optional()
      .describe("Stereo position from -1 left to 1 right"),
  })
  .strict();

export const ElevenLabsTTSSchema = z
  .object({
    text: z
      .string()
      .min(1)
      .max(10000)
      .optional()
      .describe(
        "Single-speaker text. Required for turbo, multilingual, and v4 without dialogue. Max 5000 chars on turbo/multilingual, 10000 on V4",
      ),
    model: z
      .enum(["turbo", "multilingual", "v4", "v4-turbo", "v3-dialogue"])
      .default("turbo")
      .optional()
      .describe(
        "TTS model: turbo (default), multilingual, v4, v4-turbo, or v3-dialogue (ElevenLabs V3 dialogue)",
      ),
    voice: z
      .string()
      .min(1)
      .optional()
      .describe(
        "Kie.ai ElevenLabs voice ID or accepted voice name. Defaults to James when text is used without a voice",
      ),
    dialogue: z
      .array(ElevenLabsDialogueItemSchema)
      .min(1)
      .optional()
      .describe(
        "Multi-speaker dialogue segments, each with text and voice. Up to 3 different voices per request. Combined text max 5000 chars on v3-dialogue and 10000 on v4",
      ),
    stability: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe("Voice stability (0-1, step 0.01)"),
    similarity_boost: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe("Similarity boost (0-1, step 0.01)"),
    style: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe(
        "Style exaggeration (0-1, step 0.01); turbo and multilingual only",
      ),
    speed: z
      .number()
      .min(0.7)
      .max(1.2)
      .multipleOf(0.01)
      .optional()
      .describe(
        "Speech speed (0.7-1.2, step 0.01); turbo and multilingual only",
      ),
    timestamps: z
      .boolean()
      .optional()
      .describe("Return timestamps for each word; turbo and multilingual only"),
    previous_text: z
      .string()
      .max(5000)
      .optional()
      .describe("Text before the current request; multilingual only, max 5000"),
    next_text: z
      .string()
      .max(5000)
      .optional()
      .describe("Text after the current request; multilingual only, max 5000"),
    language_code: z
      .string()
      .max(500)
      .optional()
      .describe("ISO 639-1 language code or empty for auto detection"),
    audio_effects: ElevenLabsAudioEffectsSchema.optional().describe(
      "V4 and V4 Turbo only: optional filter, noise, space, and distance effects",
    ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .superRefine((data, ctx) => {
    const add = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const model = data.model ?? "turbo";
    const dialogue = data.dialogue ?? [];
    const dialogueChars = dialogue.reduce(
      (sum, item) => sum + item.text.length,
      0,
    );
    const distinctVoices = new Set(dialogue.map((item) => item.voice));

    if (model === "turbo" || model === "multilingual") {
      if (!data.text)
        add(["text"], "text is required for turbo and multilingual");
      if (data.text && data.text.length > 5000)
        add(["text"], "turbo and multilingual accept up to 5000 characters");
      if (data.dialogue !== undefined)
        add(
          ["dialogue"],
          "dialogue is only supported on v4, v4-turbo, and v3-dialogue",
        );
      if (data.audio_effects !== undefined)
        add(
          ["audio_effects"],
          "audio_effects is only supported on v4 and v4-turbo",
        );
      if (data.language_code && data.language_code.length > 500)
        add(["language_code"], "language_code is too long");
      return;
    }

    if (model === "v3-dialogue") {
      if (dialogue.length === 0)
        add(["dialogue"], "v3-dialogue requires dialogue segments");
      if (data.text !== undefined || data.voice !== undefined)
        add([], "v3-dialogue uses dialogue items, not top-level text or voice");
      if (dialogueChars > 5000)
        add(
          ["dialogue"],
          "v3-dialogue combined dialogue must not exceed 5000 characters",
        );
      if (distinctVoices.size > 3)
        add(["dialogue"], "v3-dialogue supports up to 3 different voices");
      if (data.stability !== undefined && ![0, 0.5, 1].includes(data.stability))
        add(["stability"], "v3-dialogue stability must be 0, 0.5, or 1");
      for (const key of [
        "similarity_boost",
        "style",
        "speed",
        "timestamps",
        "previous_text",
        "next_text",
        "audio_effects",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} is not supported by v3-dialogue`);
      return;
    }

    if (!data.text && dialogue.length === 0)
      add(["text"], "V4 requires text or dialogue");
    if (data.text !== undefined && data.text.length > 10000)
      add(["text"], "V4 text must not exceed 10000 characters");
    if (dialogueChars > 10000)
      add(
        ["dialogue"],
        "V4 combined dialogue must not exceed 10000 characters",
      );
    if (distinctVoices.size > 3)
      add(["dialogue"], "V4 supports up to 3 different voices");
    for (const key of [
      "style",
      "speed",
      "timestamps",
      "previous_text",
      "next_text",
    ] as const)
      if (data[key] !== undefined)
        add([key], `${key} is only supported on turbo and multilingual`);
  });

export const ElevenLabsSoundEffectsSchema = z.object({
  text: z
    .string()
    .min(1)
    .max(5000)
    .describe(
      "The text describing the sound effect to generate (max 5000 characters)",
    ),
  loop: z
    .boolean()
    .default(false)
    .optional()
    .describe("Whether to create a sound effect that loops smoothly"),
  duration_seconds: z
    .number()
    .min(0.5)
    .max(22)
    .multipleOf(0.1)
    .optional()
    .describe(
      "Duration in seconds (0.5-22). If not specified, optimal duration will be determined from prompt",
    ),
  prompt_influence: z
    .number()
    .min(0)
    .max(1)
    .multipleOf(0.01)
    .default(0.3)
    .optional()
    .describe(
      "How closely to follow the prompt (0-1). Higher values mean less variation",
    ),
  output_format: z
    .enum([
      "mp3_22050_32",
      "mp3_44100_32",
      "mp3_44100_64",
      "mp3_44100_96",
      "mp3_44100_128",
      "mp3_44100_192",
      "pcm_8000",
      "pcm_16000",
      "pcm_22050",
      "pcm_24000",
      "pcm_44100",
      "pcm_48000",
      "ulaw_8000",
      "alaw_8000",
      "opus_48000_32",
      "opus_48000_64",
      "opus_48000_96",
      "opus_48000_128",
      "opus_48000_192",
    ])
    .default("mp3_44100_192")
    .optional()
    .describe("Output format of the generated audio"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
    ),
});

// ByteDance Seedance 2.5 video generation.
export const ByteDanceSeedanceVideoSchema = z
  .object({
    prompt: z.string().min(1).describe("Text prompt for video generation"),
    extension_task_id: z
      .string()
      .min(1)
      .optional()
      .describe(
        "Experimental: previous Seedance task ID used as semantic continuation context; does not guarantee frame-to-frame continuity",
      ),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe("URL of the first-frame image for image-to-video"),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe("URL of the last-frame image; requires first_frame_url"),
    reference_image_urls: z
      .array(z.string().url())
      .optional()
      .describe("Reference image URLs for multimodal reference-to-video"),
    reference_video_urls: z
      .array(z.string().url())
      .optional()
      .describe("Reference video URLs for multimodal reference-to-video"),
    reference_audio_urls: z
      .array(z.string().url())
      .optional()
      .describe("Reference audio URLs for multimodal reference-to-video"),
    return_last_frame: z
      .boolean()
      .optional()
      .describe("Return the generated last frame when requested"),
    generate_audio: z
      .boolean()
      .optional()
      .describe("Generate audio for the video when requested"),
    resolution: z
      .string()
      .min(1)
      .optional()
      .describe("Output resolution (the official example uses 720p)"),
    aspect_ratio: z
      .string()
      .min(1)
      .optional()
      .describe("Aspect ratio of the generated video"),
    duration: z
      .number()
      .int()
      .optional()
      .describe("Video duration in seconds (the official example uses 15)"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .strict()
  .superRefine((data, ctx) => {
    const hasFrames = Boolean(data.first_frame_url || data.last_frame_url);
    const hasReferences = Boolean(
      data.reference_image_urls?.length ||
        data.reference_video_urls?.length ||
        data.reference_audio_urls?.length,
    );

    if (data.last_frame_url && !data.first_frame_url) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["last_frame_url"],
        message: "last_frame_url requires first_frame_url.",
      });
    }

    if (hasFrames && hasReferences) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [],
        message:
          "Frame inputs and multimodal reference inputs are mutually exclusive.",
      });
    }
  });

export const RunwayAlephVideoSchema = z.object({
  prompt: z
    .string()
    .min(1)
    .max(1000)
    .describe(
      "Text prompt describing the desired video transformation (max 1000 characters)",
    ),
  videoUrl: z.string().url().describe("URL of the input video to transform"),
  waterMark: z
    .string()
    .max(100)
    .default("")
    .optional()
    .describe("Watermark text to add to the video"),
  uploadCn: z
    .boolean()
    .default(false)
    .optional()
    .describe("Whether to upload to China servers"),
  aspectRatio: z
    .enum(["16:9", "9:16", "4:3", "3:4", "1:1", "21:9"])
    .default("16:9")
    .optional()
    .describe("Aspect ratio of the output video"),
  seed: z
    .number()
    .int()
    .min(1)
    .max(999999)
    .optional()
    .describe("Random seed for reproducible results (1-999999)"),
  referenceImage: z
    .string()
    .url()
    .optional()
    .describe("URL of reference image for style guidance"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
    ),
});

export const Wan30VideoSchema = z
  .object({
    model: z
      .enum(["wan/3-0-video", "wan/3-0-video-prime"])
      .default("wan/3-0-video")
      .optional()
      .describe("Wan 3.0 standard or high-speed Prime"),
    prompt: z
      .string()
      .min(1)
      .max(20000)
      .optional()
      .describe(
        "Text prompt for video generation (max 20000 characters). Required when no media reference is provided.",
      ),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "URL of the first-frame image (cannot be mixed with reference_*_urls)",
      ),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe("URL of the last-frame image; requires first_frame_url"),
    reference_image_urls: z
      .array(z.string().url())
      .max(10)
      .optional()
      .describe(
        "Reference image URLs mapped to Image1, Image2, and so on (up to 10)",
      ),
    reference_video_urls: z
      .array(z.string().url())
      .max(5)
      .optional()
      .describe(
        "Reference video URLs mapped to Video1, Video2, and so on (up to 5)",
      ),
    reference_audio_urls: z
      .array(z.string().url())
      .max(5)
      .optional()
      .describe(
        "Reference audio URLs mapped to Audio1, Audio2, and so on (up to 5)",
      ),
    reference_file_urls: z
      .array(z.string().url())
      .max(1)
      .optional()
      .describe("Public document URL for file-to-video generation (maximum 1)"),
    reference_link_urls: z
      .array(z.string().url())
      .max(1)
      .optional()
      .describe("Public webpage URL for link-to-video generation (maximum 1)"),
    resolution: z
      .enum(["480P", "720P", "1080P"])
      .default("1080P")
      .optional()
      .describe("Video resolution"),
    aspect_ratio: z
      .enum(["adaptive", "16:9", "4:3", "1:1", "3:4", "9:16"])
      .default("adaptive")
      .optional()
      .describe("Aspect ratio of the generated video"),
    duration: z
      .union([z.literal(-1), z.number().int().min(2).max(30)])
      .default(5)
      .optional()
      .describe("Duration in seconds (2-30), or -1 for smart duration"),
    audio: z
      .boolean()
      .default(true)
      .optional()
      .describe("Whether the generated video includes an audio track"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed for reproducible results (0-2147483647)"),
    nsfw_checker: z.boolean().optional().describe("Enable NSFW content filter"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional: URL for task completion notifications"),
  })
  .strict()
  .superRefine((data, ctx) => {
    const hasReferences = Boolean(
      data.reference_image_urls?.length ||
        data.reference_video_urls?.length ||
        data.reference_audio_urls?.length ||
        data.reference_file_urls?.length ||
        data.reference_link_urls?.length,
    );
    if (!data.prompt && !data.first_frame_url && !hasReferences) {
      ctx.addIssue({
        code: "custom",
        message:
          "Provide prompt, first_frame_url, or at least one reference URL",
      });
    }
    if (data.last_frame_url && !data.first_frame_url) {
      ctx.addIssue({
        code: "custom",
        path: ["last_frame_url"],
        message: "last_frame_url requires first_frame_url",
      });
    }
    if ((data.first_frame_url || data.last_frame_url) && hasReferences) {
      ctx.addIssue({
        code: "custom",
        message:
          "First/last frame URLs cannot be combined with reference_*_urls",
      });
    }
    if (data.reference_file_urls?.length && data.reference_link_urls?.length) {
      ctx.addIssue({
        code: "custom",
        message:
          "reference_file_urls and reference_link_urls are mutually exclusive",
      });
    }
  });

export const ByteDanceSeedreamImageSchema = z
  .strictObject({
    version: z
      .enum(["5-pro", "5-flash", "5-5", "4-5"])
      .default("5-pro")
      .optional()
      .describe("Seedream 5 Pro, 5 Flash, 5.5, or 4.5"),
    operation: z
      .enum(["generate", "layer-decomposition"])
      .optional()
      .describe(
        "Defaults to layer-decomposition with image_url, otherwise generate/edit",
      ),
    prompt: z
      .string()
      .max(5000)
      .optional()
      .describe(
        "3-5000 characters for generation/editing; optional for layer decomposition",
      ),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(14)
      .optional()
      .describe(
        "Reference images for editing: up to 10 on Seedream 5 models, up to 14 on Seedream 4.5",
      ),
    image_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Single source image for layer decomposition; cannot be combined with image_urls",
      ),
    aspect_ratio: z
      .enum(["1:1", "4:3", "3:4", "16:9", "9:16", "2:3", "3:2", "21:9"])
      .optional()
      .describe("Generation/edit aspect ratio, default 1:1"),
    quality: z
      .enum(["basic", "high"])
      .optional()
      .describe("Pro generation/edit only: basic = 1K, high = 2K"),
    size: z
      .enum(["auto", "1K", "1.5K", "2K", "3K"])
      .optional()
      .describe(
        "Seedream 5.5 output size 1K/1.5K/2K/3K; Flash 1K/1.5K/2K; layer decomposition accept auto; 3K is 5.5 only",
      ),
    background: z
      .enum(["auto", "transparent", "opaque"])
      .optional()
      .describe("Seedream 5.5 only: output background mode"),
    max_images: z
      .number()
      .int()
      .min(1)
      .max(30)
      .optional()
      .describe(
        "Seedream 5.5 layer decomposition only: maximum output images including the base image (default 30)",
      ),
    text_recognition: z
      .boolean()
      .optional()
      .describe(
        "Seedream 5.5 layer decomposition only: recognize text in layers",
      ),
    output_format: z
      .enum(["png", "jpeg"])
      .optional()
      .describe(
        "Generation default png; layer base image default jpeg, separated layers are PNG",
      ),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe(
        "Generation/edit content filtering; unavailable for layer decomposition",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional callback URL, with KIE_AI_CALLBACK_URL fallback"),
  })
  .superRefine((data, ctx) => {
    const issue = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const version = data.version ?? "5-pro";
    const layers =
      data.operation === "layer-decomposition" ||
      (!data.operation && Boolean(data.image_url));

    if (version === "4-5" && layers)
      issue(["version"], "Seedream 4.5 supports generation and editing only");

    if (layers) {
      if (!data.image_url)
        issue(["image_url"], "Layer decomposition requires image_url");
      for (const key of [
        "image_urls",
        "aspect_ratio",
        "quality",
        "background",
      ] as const) {
        if (data[key] !== undefined)
          issue([key], `${key} is not supported for layer decomposition`);
      }
      if (data.nsfw_checker !== undefined && version !== "5-5")
        issue(
          ["nsfw_checker"],
          "nsfw_checker is only supported on Seedream 5.5 layers",
        );
      if (data.max_images !== undefined && version !== "5-5")
        issue(
          ["max_images"],
          "max_images is only supported on Seedream 5.5 layers",
        );
      if (data.text_recognition !== undefined && version !== "5-5")
        issue(
          ["text_recognition"],
          "text_recognition is only supported on Seedream 5.5 layers",
        );
      if (data.size === "3K")
        issue(["size"], "3K is not supported for layer decomposition");
      if (
        version === "5-flash" &&
        data.prompt !== undefined &&
        data.prompt.length < 3
      )
        issue(
          ["prompt"],
          "Flash layer prompt must contain at least 3 characters when provided",
        );
      return;
    }

    if (!data.prompt || data.prompt.length < 3)
      issue(
        ["prompt"],
        "Generation/editing requires a prompt of 3-5000 characters",
      );
    if (data.image_url)
      issue(
        ["image_url"],
        "image_url is only supported for layer decomposition",
      );
    if (data.max_images !== undefined)
      issue(
        ["max_images"],
        "max_images is only supported for layer decomposition",
      );
    if (data.text_recognition !== undefined)
      issue(
        ["text_recognition"],
        "text_recognition is only supported for layer decomposition",
      );
    if ((data.image_urls?.length ?? 0) > 10 && version !== "4-5")
      issue(
        ["image_urls"],
        "Seedream 5 models accept up to 10 reference images",
      );

    if (version === "5-pro") {
      if (data.size !== undefined)
        issue(["size"], "Seedream 5 Pro generation uses quality, not size");
      for (const key of [
        "background",
        "max_images",
        "text_recognition",
      ] as const)
        if (data[key] !== undefined)
          issue([key], `${key} is only supported on Seedream 5.5`);
    } else if (version === "5-flash") {
      if (
        data.quality !== undefined ||
        data.size === "auto" ||
        data.size === "3K"
      )
        issue(
          [],
          "Flash generation uses size 1K/1.5K/2K, not quality, auto, or 3K",
        );
      for (const key of ["background"] as const)
        if (data[key] !== undefined)
          issue([key], `${key} is only supported on Seedream 5.5`);
    } else if (version === "5-5") {
      if (data.quality !== undefined)
        issue(["quality"], "Seedream 5.5 generation uses size, not quality");
      if (data.size === "auto")
        issue(
          ["size"],
          "Seedream 5.5 generation size must be 1K, 1.5K, 2K, or 3K",
        );
      if (data.background === "transparent" && data.output_format === "jpeg")
        issue(["background"], "Transparent background requires PNG output");
    } else {
      if (data.background !== undefined || data.size !== undefined)
        issue(
          [],
          "Seedream 4.5 uses quality and aspect_ratio, not size or background",
        );
    }
  });

export const WanImageSchema = z
  .strictObject({
    model: z
      .enum(["wan/2-7-image", "wan/2-7-image-pro"])
      .default("wan/2-7-image")
      .optional()
      .describe("Wan 2.7 Image standard or Pro"),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Image generation/editing prompt, up to 5000 characters"),
    input_urls: z
      .array(z.string().url())
      .min(1)
      .max(9)
      .optional()
      .describe("Up to 9 input images; omit for text-to-image"),
    aspect_ratio: z
      .enum(["1:1", "16:9", "4:3", "21:9", "3:4", "9:16", "8:1", "1:8"])
      .optional()
      .describe("Output ratio for text-to-image only"),
    enable_sequential: z
      .boolean()
      .default(false)
      .optional()
      .describe("Enable group/sequential image generation"),
    n: z
      .number()
      .int()
      .min(1)
      .max(12)
      .optional()
      .describe(
        "1-4 in standard mode, 1-12 in sequential mode; default 4 or 12 respectively",
      ),
    resolution: z
      .enum(["1K", "2K", "4K"])
      .default("2K")
      .optional()
      .describe(
        "Output resolution; Pro 4K is only available for non-sequential text-to-image",
      ),
    thinking_mode: z
      .boolean()
      .optional()
      .describe("Available only for non-sequential text-to-image"),
    color_palette: z
      .array(
        z.strictObject({
          hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
          ratio: z.string().regex(/^\d{1,3}\.\d{2}%$/),
        }),
      )
      .min(3)
      .max(10)
      .optional()
      .describe("3-10 colors with xx.xx% ratios; non-sequential mode only"),
    bbox_list: z
      .array(
        z
          .array(
            z.tuple([
              z.number().int(),
              z.number().int(),
              z.number().int(),
              z.number().int(),
            ]),
          )
          .max(2),
      )
      .optional()
      .describe(
        "Editing boxes, one list per input image, up to two [x1,y1,x2,y2] boxes per image",
      ),
    watermark: z.boolean().optional().describe("Add a watermark"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed"),
    nsfw_checker: z.boolean().optional().describe("Enable content filtering"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional callback URL, with KIE_AI_CALLBACK_URL fallback"),
  })
  .superRefine((data, ctx) => {
    const editing = Boolean(data.input_urls?.length);
    if (!data.enable_sequential && (data.n ?? 4) > 4)
      ctx.addIssue({
        code: "custom",
        path: ["n"],
        message: "Non-sequential mode supports at most 4 images",
      });
    if (data.thinking_mode && (editing || data.enable_sequential))
      ctx.addIssue({
        code: "custom",
        path: ["thinking_mode"],
        message: "Thinking mode requires non-sequential text-to-image",
      });
    if (data.color_palette && data.enable_sequential)
      ctx.addIssue({
        code: "custom",
        path: ["color_palette"],
        message: "Color palettes are unavailable in sequential mode",
      });
    if (editing && data.aspect_ratio !== undefined)
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "aspect_ratio is only supported for text-to-image",
      });
    if (
      data.bbox_list &&
      (!editing || data.bbox_list.length !== data.input_urls?.length)
    )
      ctx.addIssue({
        code: "custom",
        path: ["bbox_list"],
        message: "bbox_list must have one entry per input image",
      });
    if (
      data.model === "wan/2-7-image-pro" &&
      data.resolution === "4K" &&
      (editing || data.enable_sequential)
    )
      ctx.addIssue({
        code: "custom",
        path: ["resolution"],
        message: "Pro 4K requires non-sequential text-to-image",
      });
  });
export type WanImageRequest = z.infer<typeof WanImageSchema>;

export const OmniHumanVideoSchema = z
  .object({
    version: z
      .enum(["1-5", "2-0"])
      .default("1-5")
      .optional()
      .describe("OmniHuman model: 1-5 (default) or 2-0"),
    image_url: z
      .string()
      .url()
      .optional()
      .describe("OmniHuman 1.5: portrait image URL to animate"),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .optional()
      .describe("OmniHuman 2.0: one-element array with the source image URL"),
    audio_url: z.string().url().describe("Audio URL that drives the animation"),
    mask_url: z.array(z.string().url()).max(5).optional(),
    prompt: z
      .string()
      .max(1000)
      .optional()
      .describe("Optional prompt; up to 300 characters on OmniHuman 2.0"),
    output_resolution: z.enum(["720", "1080"]).optional(),
    pe_fast_mode: z.boolean().optional(),
    seed: z.number().int().optional(),
    enable_watermark: z
      .boolean()
      .optional()
      .describe("OmniHuman 2.0 only: add a watermark (provider default true)"),
    callBackUrl: z.string().url().optional(),
  })
  .superRefine((data, ctx) => {
    const add = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const version = data.version ?? "1-5";
    if (version === "1-5") {
      if (!data.image_url)
        add(["image_url"], "OmniHuman 1.5 requires image_url");
      if (data.image_urls !== undefined)
        add(["image_urls"], "image_urls is only supported by OmniHuman 2.0");
      if (data.enable_watermark !== undefined)
        add(
          ["enable_watermark"],
          "enable_watermark is only supported by OmniHuman 2.0",
        );
      return;
    }
    if (!data.image_urls?.length)
      add(
        ["image_urls"],
        "OmniHuman 2.0 requires a one-element image_urls array",
      );
    if (data.prompt && data.prompt.length > 300)
      add(["prompt"], "OmniHuman 2.0 prompt is limited to 300 characters");
    for (const key of [
      "image_url",
      "mask_url",
      "output_resolution",
      "pe_fast_mode",
      "seed",
    ] as const)
      if (data[key] !== undefined)
        add([key], `${key} is only supported by OmniHuman 1.5`);
  });

const GeminiOmniVideoSegmentSchema = z.object({
  url: z.string().url(),
  start: z.number().min(0),
  ends: z.number().min(0),
});

export const GeminiOmniSchema = z
  .object({
    operation: z
      .enum(["video", "character", "audio", "extend"])
      .default("video")
      .optional()
      .describe(
        "Operation: video (default), extend a 1.2 Flash video, create a character, or create an audio voice",
      ),
    model: z
      .enum([
        "gemini-omni-video",
        "google/gemini-omni-flash-1-1",
        "google/gemini-omni-flash-1-2",
      ])
      .default("gemini-omni-video")
      .optional()
      .describe(
        "Video model: gemini-omni-video (base, default), google/gemini-omni-flash-1-1, or google/gemini-omni-flash-1-2",
      ),
    task_id: z
      .string()
      .min(1)
      .optional()
      .describe(
        "extend operation only: source task ID of a successful 1.2 Flash video",
      ),
    prompt: z.string().max(20000).optional(),
    image_urls: z.array(z.string().url()).max(7).optional(),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe("Flash 1.1 and 1.2 only: first frame image URL"),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Flash 1.1 and 1.2 only: last frame image URL, requires first_frame_url",
      ),
    audio_ids: z.array(z.string()).max(3).optional(),
    video_list: z
      .array(z.union([GeminiOmniVideoSegmentSchema, z.string().url()]))
      .max(1)
      .optional()
      .describe(
        "Optional input video: an object {url,start,ends} for base/1.1 or a URL string for Flash 1.2 video edit",
      ),
    character_ids: z.array(z.string()).max(3).optional(),
    duration: z
      .union([z.enum(["4", "6", "8", "10"]), z.number().int().min(3).max(15)])
      .optional()
      .describe(
        "Video duration. Base/1.1 use 4/6/8/10 strings; Flash 1.2 uses an integer 3-15 (3-10 with first and last frames) and omits it for video edit; extend uses 3-10 seconds",
      ),
    aspect_ratio: z.enum(["16:9", "9:16", "auto"]).optional(),
    resolution: z
      .enum(["360p", "720p", "1080p", "4k"])
      .optional()
      .describe("720p (default), 1080p, or 4k; 360p is Flash-only"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Base and Flash 1.1 random seed"),
    seeds: z
      .number()
      .int()
      .min(10000)
      .max(99999)
      .optional()
      .describe("Flash 1.2 random seed, 10000-99999"),
    character_name: z.string().max(210).optional(),
    descriptions: z.string().max(20000).optional(),
    audio_id: z.string().optional(),
    name: z.string().max(210).optional(),
    voice_description: z.string().max(20000).optional(),
    example_dialogue: z.string().max(120).optional(),
    callBackUrl: z.string().url().optional(),
  })
  .superRefine((data, ctx) => {
    const add = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const op = data.operation ?? "video";
    if (op === "audio") {
      if (!data.audio_id || !data.name)
        add(["audio_id"], "audio requires audio_id and name");
      return;
    }
    if (op === "character") {
      if (!data.descriptions || data.image_urls?.length !== 1)
        add(
          ["descriptions"],
          "character requires descriptions and exactly one image URL",
        );
      return;
    }
    if (op === "extend") {
      if (!data.task_id) add(["task_id"], "extend requires task_id");
      if (!data.prompt) add(["prompt"], "extend requires prompt");
      if (
        typeof data.duration !== "number" ||
        data.duration < 3 ||
        data.duration > 10
      )
        add(["duration"], "extend duration must be an integer from 3 to 10");
      if ((data.image_urls?.length ?? 0) > 3)
        add(["image_urls"], "extend accepts up to 3 reference images");
      return;
    }

    const model = data.model ?? "gemini-omni-video";
    if (!data.prompt) add(["prompt"], "prompt is required for video");
    const firstVideo = data.video_list?.[0];
    const isStringVideo = typeof firstVideo === "string";
    const videoObject =
      firstVideo && typeof firstVideo === "object" ? firstVideo : undefined;
    const isObjectVideo = videoObject !== undefined;

    if (model === "gemini-omni-video") {
      if (isStringVideo)
        add(["video_list"], "base Gemini Omni expects a video_list object");
      for (const key of [
        "first_frame_url",
        "last_frame_url",
        "seeds",
        "task_id",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} requires a Gemini Omni Flash model`);
      if (data.resolution === "360p" || data.aspect_ratio === "auto")
        add(
          ["resolution"],
          "base Gemini Omni supports 720p, 1080p, or 4k and 16:9 or 9:16",
        );
      const quota =
        (data.image_urls?.length ?? 0) +
        (isObjectVideo ? 2 : 0) +
        (data.character_ids?.length ?? 0);
      if (quota > 7) add(["image_urls"], "total image slots must not exceed 7");
      if (videoObject && videoObject.ends <= videoObject.start)
        add(
          ["video_list"],
          "video_list item must have ends greater than start",
        );
      return;
    }

    if (model === "google/gemini-omni-flash-1-1") {
      if (!data.duration)
        add(["duration"], "Flash 1.1 requires duration 4, 6, 8, or 10");
      if (typeof data.duration !== "string")
        add(["duration"], "Flash 1.1 duration must be 4, 6, 8, or 10");
      if (isStringVideo)
        add(["video_list"], "Flash 1.1 expects a video_list object");
      if (data.seeds !== undefined)
        add(["seeds"], "Flash 1.1 uses seed, not seeds");
      if (data.aspect_ratio === "auto")
        add(["aspect_ratio"], "Flash 1.1 supports 16:9 or 9:16");
      if (data.last_frame_url && !data.first_frame_url)
        add(["last_frame_url"], "last_frame_url requires first_frame_url");
      const quota =
        (data.image_urls?.length ?? 0) +
        (isObjectVideo ? 2 : 0) +
        (data.character_ids?.length ?? 0);
      if (quota > 7) add(["image_urls"], "total image slots must not exceed 7");
      if (videoObject && videoObject.ends <= videoObject.start)
        add(
          ["video_list"],
          "video_list item must have ends greater than start",
        );
      return;
    }

    if (isObjectVideo)
      add(["video_list"], "Flash 1.2 video_list accepts URL strings");
    if (data.seed !== undefined)
      add(["seed"], "Flash 1.2 uses seeds (10000-99999), not seed");
    if (data.audio_ids !== undefined)
      add(["audio_ids"], "audio_ids is not supported by Flash 1.2");
    if ((data.image_urls?.length ?? 0) > 6)
      add(["image_urls"], "Flash 1.2 accepts up to 6 reference images");
    if ((data.character_ids?.length ?? 0) > 2)
      add(["character_ids"], "Flash 1.2 accepts up to 2 character IDs");
    if (data.last_frame_url && !data.first_frame_url)
      add(["last_frame_url"], "last_frame_url requires first_frame_url");
    if (data.first_frame_url) {
      if (
        data.image_urls?.length ||
        data.video_list?.length ||
        data.character_ids?.length
      )
        add(
          ["first_frame_url"],
          "first_frame_url excludes image_urls, video_list, and character_ids",
        );
    } else if (isStringVideo) {
      if (data.duration !== undefined)
        add(["duration"], "Flash 1.2 video edit does not accept duration");
      if (data.first_frame_url || data.last_frame_url)
        add(
          ["video_list"],
          "video_list excludes first_frame_url and last_frame_url",
        );
    } else {
      const duration = Number(data.duration);
      if (data.duration === undefined)
        add(["duration"], "Flash 1.2 requires duration 3-15");
      else if (!Number.isInteger(duration) || duration < 3 || duration > 15)
        add(["duration"], "Flash 1.2 duration must be an integer from 3 to 15");
    }
    if (data.first_frame_url && data.last_frame_url) {
      const duration = Number(data.duration);
      if (duration < 3 || duration > 10)
        add(
          ["duration"],
          "With first and last frames, duration must be 3 to 10",
        );
    }
  });

// Z-Image - Tongyi-MAI fast text-to-image with bilingual text rendering
export const ZImageSchema = z.object({
  prompt: z
    .string()
    .min(1)
    .max(5000)
    .describe(
      "Text prompt describing the desired image (max 5000 characters). Supports bilingual prompts.",
    ),
  aspect_ratio: z
    .enum(["1:1", "4:3", "3:4", "16:9", "9:16"])
    .default("1:1")
    .describe("Aspect ratio for the generated image"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
    ),
});

export type ZImageRequest = z.infer<typeof ZImageSchema>;

// Grok Imagine - xAI multimodal image/video generation.
// Image modes use Grok Imagine Image 2.0; video and upscale remain on Grok Imagine.
export const GrokImagineSchema = z
  .object({
    prompt: z
      .string()
      .max(5000)
      .optional()
      .describe(
        "Text prompt describing the desired content (required for text modes, optional for image-to-video)",
      ),
    // Image-to-video mode: use image_urls OR task_id+index. Image edit accepts up to five URLs.
    image_urls: z
      .array(z.string().url())
      .max(7)
      .optional()
      .describe(
        "Reference image URLs. image-to-video accepts exactly one; image-to-image accepts one to five; video 1.5 Preview accepts up to seven",
      ),
    image_url: z
      .string()
      .url()
      .optional()
      .describe("segment-map: source image URL"),
    task_id: z
      .string()
      .optional()
      .describe(
        "Task ID from a previous Grok generation (for upscale or image-to-video from generated image)",
      ),
    index: z
      .number()
      .int()
      .min(0)
      .max(5)
      .optional()
      .describe(
        "Image index from task_id (0-5, Grok generates 6 images per task)",
      ),
    // Common parameters
    aspect_ratio: z
      .enum(["1:1", "2:3", "3:2", "16:9", "9:16", "auto"])
      .optional()
      .describe(
        "Aspect ratio. Image 2.0 image modes default to 1:1; image-to-image also accepts auto.",
      ),
    mode: z
      .enum(["fun", "normal", "spicy"])
      .optional()
      .describe(
        "Video generation style: fun, normal, or spicy (spicy is not available with external images)",
      ),
    // Mode selection (auto-detected if not provided)
    generation_mode: z
      .enum([
        "text-to-image",
        "image-to-image",
        "text-to-video",
        "image-to-video",
        "upscale",
        "video-1.5-preview",
        "extend",
        "segment-map",
      ])
      .optional()
      .describe(
        "Explicit mode selection: text-to-image, image-to-image, text-to-video, image-to-video, upscale, video-1.5-preview, extend, or segment-map",
      ),
    first_frame_url: z
      .string()
      .url()
      .optional()
      .describe("Video 1.5 Preview: optional first-frame image URL"),
    last_frame_url: z
      .string()
      .url()
      .optional()
      .describe("Video 1.5 Preview: optional last-frame image URL"),
    loop_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Video 1.5 Preview: loop image used as both start and end; cannot combine with first/last frames",
      ),
    keyframes: z
      .array(
        z.object({
          url: z.string().url(),
          timestamp_s: z.number(),
        }),
      )
      .max(4)
      .optional()
      .describe("Video 1.5 Preview: up to 4 mid-video keyframes"),
    enable_audio: z
      .boolean()
      .optional()
      .describe("Video 1.5 Preview: generate audio (provider default true)"),
    duration: z
      .number()
      .int()
      .min(1)
      .max(15)
      .optional()
      .describe("Video 1.5 Preview: duration in seconds (1-15, default 8)"),
    resolution: z
      .enum(["480p", "720p", "1080p"])
      .optional()
      .describe("Video 1.5 Preview: output resolution"),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe("Video 1.5 Preview: content filtering"),
    extend_at: z
      .number()
      .min(2)
      .optional()
      .describe("extend: extension start time, at least 2 seconds"),
    extend_times: z
      .enum(["6", "10"])
      .optional()
      .describe("extend: extended duration"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional: URL for task completion notifications"),
  })
  .superRefine((data, ctx) => {
    const hasImages = (data.image_urls?.length ?? 0) > 0;
    const effectiveMode =
      data.generation_mode ??
      (data.task_id && !data.prompt && !hasImages
        ? "upscale"
        : data.task_id || hasImages
          ? "image-to-video"
          : "text-to-video");
    const addIssue = (message: string, path: string[]) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, message, path });
    const reject = (field: keyof typeof data, message: string) => {
      if (data[field] !== undefined) addIssue(message, [field]);
    };
    const imageRatios = ["1:1", "2:3", "3:2", "16:9", "9:16"];
    const videoRatios = ["1:1", "2:3", "3:2", "16:9", "9:16"];

    switch (effectiveMode) {
      case "text-to-image":
        if (!data.prompt)
          addIssue("prompt is required for text-to-image", ["prompt"]);
        if (data.aspect_ratio && !imageRatios.includes(data.aspect_ratio))
          addIssue(
            "text-to-image aspect_ratio must be 1:1, 2:3, 3:2, 16:9, or 9:16",
            ["aspect_ratio"],
          );
        reject("image_urls", "image_urls is not supported for text-to-image");
        reject("task_id", "task_id is not supported for text-to-image");
        reject("index", "index is not supported for text-to-image");
        reject("mode", "mode is not supported for text-to-image");
        break;
      case "image-to-image":
        if (!data.prompt)
          addIssue("prompt is required for image-to-image", ["prompt"]);
        if (!hasImages)
          addIssue(
            "image_urls with one to five URLs is required for image-to-image",
            ["image_urls"],
          );
        if ((data.image_urls?.length ?? 0) > 5)
          addIssue("image-to-image accepts one to five image URLs", [
            "image_urls",
          ]);
        reject("task_id", "task_id is not supported for image-to-image");
        reject("index", "index is not supported for image-to-image");
        reject("mode", "mode is not supported for image-to-image");
        break;
      case "text-to-video":
        if (!data.prompt)
          addIssue("prompt is required for text-to-video", ["prompt"]);
        if (data.aspect_ratio && !videoRatios.includes(data.aspect_ratio))
          addIssue("text-to-video aspect_ratio must be 1:1, 2:3, or 3:2", [
            "aspect_ratio",
          ]);
        reject("image_urls", "image_urls is not supported for text-to-video");
        reject("task_id", "task_id is not supported for text-to-video");
        reject("index", "index is not supported for text-to-video");
        break;
      case "image-to-video":
        if (!hasImages && !data.task_id)
          addIssue("image_urls or task_id is required for image-to-video", [
            "image_urls",
          ]);
        if (hasImages && data.image_urls?.length !== 1)
          addIssue("image-to-video accepts exactly one image URL", [
            "image_urls",
          ]);
        if (hasImages && data.task_id)
          addIssue("image-to-video accepts image_urls or task_id, not both", [
            "task_id",
          ]);
        if (data.index !== undefined && !data.task_id)
          addIssue("index requires task_id", ["index"]);
        if (data.mode === "spicy" && hasImages)
          addIssue("mode spicy is not available with external images", [
            "mode",
          ]);
        break;
      case "upscale":
        if (!data.task_id)
          addIssue("task_id is required for upscale", ["task_id"]);
        reject("prompt", "prompt is not supported for upscale");
        reject("image_urls", "image_urls is not supported for upscale");
        reject("index", "index is not supported for upscale");
        reject("aspect_ratio", "aspect_ratio is not supported for upscale");
        reject("mode", "mode is not supported for upscale");
        break;
      case "video-1.5-preview": {
        const hasFrameReference = Boolean(
          data.image_urls?.length ||
            data.first_frame_url ||
            data.last_frame_url ||
            data.loop_url,
        );
        if (!hasFrameReference)
          addIssue(
            "video-1.5-preview requires image_urls, first_frame_url, last_frame_url, or loop_url",
            ["image_urls"],
          );
        if (data.loop_url && (data.first_frame_url || data.last_frame_url))
          addIssue("loop_url cannot be combined with first/last frames", [
            "loop_url",
          ]);
        if (
          data.aspect_ratio &&
          !["auto", "1:1", "16:9", "9:16", "3:2", "2:3"].includes(
            data.aspect_ratio,
          )
        )
          addIssue("Unsupported video 1.5 preview aspect ratio", [
            "aspect_ratio",
          ]);
        const duration = data.duration ?? 8;
        for (const frame of data.keyframes ?? []) {
          if (frame.timestamp_s <= 0 || frame.timestamp_s >= duration)
            addIssue(
              "keyframe timestamps must be greater than 0 and less than duration",
              ["keyframes"],
            );
        }
        break;
      }
      case "extend":
        if (!data.task_id) addIssue("extend requires task_id", ["task_id"]);
        if (!data.prompt) addIssue("extend requires prompt", ["prompt"]);
        if (data.extend_at === undefined)
          addIssue("extend requires extend_at", ["extend_at"]);
        if (!data.extend_times)
          addIssue("extend requires extend_times", ["extend_times"]);
        break;
      case "segment-map":
        if (!data.task_id && !data.image_url)
          addIssue("segment-map requires task_id or image_url", ["task_id"]);
        break;
    }
  });

export type GrokImagineRequest = z.infer<typeof GrokImagineSchema>;

// InfiniTalk - MeiGen-AI lip sync video generator (image + audio to talking video)
export const InfiniTalkSchema = z.object({
  image_url: z
    .string()
    .url()
    .describe(
      "URL of the portrait image to animate (JPEG, PNG, WEBP, max 10MB)",
    ),
  audio_url: z
    .string()
    .url()
    .describe(
      "URL of the audio file for lip sync (MPEG, WAV, AAC, MP4, OGG, max 10MB)",
    ),
  prompt: z
    .string()
    .min(1)
    .max(1500)
    .describe(
      "Text prompt to guide video generation (e.g., 'A young woman talking on a podcast')",
    ),
  resolution: z
    .enum(["480p", "720p"])
    .default("480p")
    .optional()
    .describe(
      "Video resolution: 480p (faster, cheaper) or 720p (higher quality)",
    ),
  seed: z
    .number()
    .int()
    .min(10000)
    .max(1000000)
    .optional()
    .describe("Random seed for reproducibility (10000-1000000)"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional: URL for task completion notifications"),
});

export type InfiniTalkRequest = z.infer<typeof InfiniTalkSchema>;

// Kling Avatar - Kuaishou talking avatar video generator (image + audio to avatar video)
export const KlingAvatarSchema = z.object({
  image_url: z
    .string()
    .url()
    .describe(
      "URL of the portrait image for avatar (JPEG, PNG, WEBP, max 10MB)",
    ),
  audio_url: z
    .string()
    .url()
    .describe(
      "URL of the audio file for the avatar to speak (MPEG, WAV, AAC, MP4, OGG, max 10MB)",
    ),
  prompt: z
    .string()
    .min(1)
    .max(1500)
    .describe(
      "Text prompt to guide video generation (emotions, expressions, scene settings)",
    ),
  // Quality: standard (720P) or pro (1080P)
  quality: z
    .enum(["standard", "pro"])
    .default("standard")
    .optional()
    .describe(
      "Video quality: standard (720P, faster) or pro (1080P, higher quality)",
    ),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional: URL for task completion notifications"),
});

export type KlingAvatarRequest = z.infer<typeof KlingAvatarSchema>;

// HappyHorse 1.0 Video - Alibaba ATH multi-mode video generation
export const HappyHorseVideoSchema = z
  .strictObject({
    mode: z
      .enum(["text-to-video", "image-to-video", "reference-to-video"])
      .optional()
      .describe(
        "HappyHorse 1.1 mode, auto-detected from image_urls or reference_image. Video editing from 1.0 is removed.",
      ),
    prompt: z
      .string()
      .max(5000)
      .optional()
      .describe(
        "Required for text/reference-to-video, optional for image-to-video; max 4999 for text, 5000 for other modes",
      ),
    // I2V
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(1)
      .optional()
      .describe("Input image URL for image-to-video mode (max 1)"),
    // R2V
    reference_image: z
      .array(z.string().url())
      .min(1)
      .max(9)
      .optional()
      .describe("Reference images for reference-to-video mode (up to 9)"),
    // Common
    resolution: z
      .enum(["720p", "1080p"])
      .default("1080p")
      .optional()
      .describe("Video resolution"),
    aspect_ratio: z
      .enum(["16:9", "9:16", "1:1", "4:3", "3:4", "4:5", "5:4", "9:21", "21:9"])
      .optional()
      .describe(
        "Text/reference mode aspect ratio, default 16:9; not available in image-to-video",
      ),
    duration: z
      .number()
      .int()
      .min(3)
      .max(15)
      .default(5)
      .optional()
      .describe("Duration in seconds (3-15)"),
  })
  .superRefine((data, ctx) => {
    const mode =
      data.mode ??
      (data.reference_image?.length
        ? "reference-to-video"
        : data.image_urls?.length
          ? "image-to-video"
          : "text-to-video");
    if (mode !== "image-to-video" && !data.prompt?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["prompt"],
        message: "Text/reference-to-video requires prompt",
      });
    if (
      mode === "text-to-video" &&
      (data.image_urls ||
        data.reference_image ||
        (data.prompt?.length ?? 0) > 4999)
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Text-to-video accepts no image inputs and at most 4999 prompt characters",
      });
    if (
      mode === "image-to-video" &&
      (!data.image_urls || data.reference_image || data.aspect_ratio)
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Image-to-video requires image_urls and accepts neither reference_image nor aspect_ratio",
      });
    if (
      mode === "reference-to-video" &&
      (!data.reference_image || data.image_urls)
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Reference-to-video requires reference_image and does not accept image_urls",
      });
    if ((data.prompt?.match(/[\u3400-\u9fff]/g)?.length ?? 0) > 2500)
      ctx.addIssue({
        code: "custom",
        path: ["prompt"],
        message: "Prompt must not exceed 2500 Chinese characters",
      });
  });

export type HappyHorseVideoRequest = z.infer<typeof HappyHorseVideoSchema>;

export const QwenImageSchema = z
  .strictObject({
    model: z
      .enum(["qwen3", "qwen3-pro", "qwen3-5", "qwen2-1"])
      .default("qwen3")
      .optional()
      .describe(
        "Qwen image model: qwen3 (default), qwen3-pro, qwen3-5 (Qwen Image 3.5), or qwen2-1 (Qwen Image 2.1)",
      ),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Positive prompt, up to 5000 characters"),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Reference image URLs; omit for text-to-image. Up to 3 on qwen3/qwen3-pro, up to 10 on qwen3-5 and qwen2-1",
      ),
    mask_url: z
      .string()
      .url()
      .optional()
      .describe("Qwen Image 2.1 only: optional inpainting mask URL"),
    resolution: z
      .enum(["1K", "2K"])
      .default("1K")
      .optional()
      .describe("Output resolution"),
    image_size: z
      .enum([
        "1:1",
        "3:2",
        "2:3",
        "4:3",
        "3:4",
        "16:9",
        "9:16",
        "21:9",
        "9:21",
        "auto",
      ])
      .default("16:9")
      .optional()
      .describe(
        "Output aspect ratio (sent as aspect_ratio on qwen2-1). qwen3/qwen3-pro accept 8 preset ratios; qwen3-5 adds auto; qwen2-1 adds 9:21 and auto",
      ),
    width: z
      .number()
      .int()
      .optional()
      .describe(
        "Qwen Image 3.5 only: custom width with height, area 512x512 to 2048x2048",
      ),
    height: z
      .number()
      .int()
      .optional()
      .describe("Qwen Image 3.5 only: custom height, set together with width"),
    n: z
      .number()
      .int()
      .min(1)
      .max(6)
      .optional()
      .describe("Qwen Image 3.5 only: number of images to generate, 1-6"),
    output_format: z
      .enum(["png", "jpeg", "webp"])
      .optional()
      .describe(
        "Image format for qwen3/qwen3-pro (png, jpeg) and qwen2-1 (png, webp, jpeg)",
      ),
    prompt_extend: z
      .boolean()
      .default(true)
      .optional()
      .describe("Enable intelligent prompt rewriting"),
    prompt_extend_mode: z
      .enum(["agent", "direct"])
      .optional()
      .describe("Qwen Image 3.5 only: prompt rewriting method"),
    enable_thinking: z
      .boolean()
      .optional()
      .describe("Qwen Image 3.5 only: think during prompt rewriting"),
    consistent_edit: z
      .boolean()
      .optional()
      .describe(
        "Qwen Image 3.5 image-to-image only: keep edits consistent with the first reference",
      ),
    force_rgba: z
      .boolean()
      .optional()
      .describe(
        "Qwen Image 3.5 only: force RGBA output; cannot combine with consistent_edit",
      ),
    watermark: z
      .boolean()
      .optional()
      .describe("Qwen Image 3.5 only: add a visible watermark"),
    background: z
      .enum(["opaque", "transparent"])
      .optional()
      .describe("Qwen Image 2.1 only: background type"),
    enhance_prompt: z
      .boolean()
      .optional()
      .describe("Qwen Image 2.1 only: rewrite the prompt"),
    nsfw_checker: z.boolean().optional().describe("Enable content filtering"),
    negative_prompt: z
      .string()
      .max(5000)
      .optional()
      .describe("qwen3/qwen3-pro only: negative prompt"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe("Optional callback URL, with KIE_AI_CALLBACK_URL fallback"),
  })
  .superRefine((data, ctx) => {
    const add = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const model = data.model ?? "qwen3";
    const count = data.image_urls?.length ?? 0;
    if (model === "qwen3" || model === "qwen3-pro") {
      if (count > 3)
        add(["image_urls"], "qwen3 and qwen3-pro accept up to 3 references");
      if (data.image_size === "auto" || data.image_size === "9:21")
        add(["image_size"], "qwen3 and qwen3-pro accept 8 preset ratios");
      for (const key of [
        "mask_url",
        "width",
        "height",
        "n",
        "prompt_extend_mode",
        "enable_thinking",
        "consistent_edit",
        "force_rgba",
        "watermark",
        "background",
        "enhance_prompt",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} is not supported by qwen3 and qwen3-pro`);
      return;
    }
    if (model === "qwen3-5") {
      if (count > 10)
        add(["image_urls"], "qwen3-5 accepts up to 10 references");
      if (data.image_size === "9:21")
        add(["image_size"], "qwen3-5 does not support 9:21");
      if ((data.width === undefined) !== (data.height === undefined))
        add(["width"], "width and height must be set together");
      if (data.width !== undefined && data.height !== undefined) {
        const area = data.width * data.height;
        if (area < 512 * 512 || area > 2048 * 2048)
          add(
            ["width"],
            "width and height area must be between 512x512 and 2048x2048",
          );
        const ratio = data.width / data.height;
        if (ratio < 1 / 8 || ratio > 8)
          add(["width"], "width to height ratio must be between 1:8 and 8:1");
      }
      if (data.consistent_edit && count === 0)
        add(["consistent_edit"], "consistent_edit requires image_urls");
      if (data.consistent_edit && data.force_rgba)
        add(
          ["force_rgba"],
          "force_rgba cannot be combined with consistent_edit",
        );
      for (const key of [
        "mask_url",
        "output_format",
        "background",
        "enhance_prompt",
        "negative_prompt",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} is not supported by qwen3-5`);
      return;
    }
    if (count > 10) add(["image_urls"], "qwen2-1 accepts up to 10 references");
    if (data.mask_url && data.background === "transparent")
      add(
        ["mask_url"],
        "mask_url cannot be combined with a transparent background",
      );
    if (data.background === "transparent" && data.output_format === "jpeg")
      add(["output_format"], "A transparent background cannot use JPEG output");
    for (const key of [
      "width",
      "height",
      "n",
      "prompt_extend_mode",
      "enable_thinking",
      "consistent_edit",
      "force_rgba",
      "watermark",
      "negative_prompt",
    ] as const)
      if (data[key] !== undefined)
        add([key], `${key} is not supported by qwen2-1`);
  });

export const MidjourneyGenerateSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(4000)
      .describe(
        "Text prompt describing the desired image or video (max 2000 characters)",
      ),
    fileUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Single image URL for image-to-image or video generation (legacy - use fileUrls instead)",
      ),
    fileUrls: z
      .array(z.string().url())
      .max(5)
      .optional()
      .describe(
        "Array of image URLs for image-to-image or video generation (recommended)",
      ),
    taskType: z
      .enum([
        "mj_txt2img",
        "mj_img2img",
        "mj_style_reference",
        "mj_omni_reference",
        "mj_video",
        "mj_video_hd",
      ])
      .optional()
      .describe(
        "Task type for generation mode (auto-detected if not provided)",
      ),
    aspectRatio: z
      .enum(["1:1", "9:16", "16:9", "4:3", "3:4", "21:9", "2:3", "3:2"])
      .default("1:1")
      .optional()
      .describe("Output aspect ratio"),
    processMode: z.enum(["relax", "fast"]).default("relax").optional(),
    weird: z.number().int().min(0).max(1000).optional(),
    raw: z.boolean().default(false).optional(),
    seed: z.number().int().min(0).max(4294967295).optional(),
    stylize: z.number().int().min(0).max(1000).optional(),
    quality: z.number().min(0.1).max(1).multipleOf(0.1).optional(),
    chaos: z.number().int().min(0).max(100).optional(),
    repeat: z.number().int().min(1).max(40).optional(),
    stop: z.number().int().min(10).max(100).optional(),
    // Video-specific parameters
    motion: z
      .number()
      .min(0)
      .max(100)
      .optional()
      .describe("Motion level for video generation (required for video mode)"),
    videoBatchSize: z
      .number()
      .int()
      .min(1)
      .max(4)
      .optional()
      .describe("Number of videos to generate (video mode only)"),
    high_definition_video: z
      .boolean()
      .default(false)
      .optional()
      .describe(
        "Use high definition video generation instead of standard definition",
      ),
    // Omni reference specific
    ow: z
      .string()
      .min(1)
      .max(4000)
      .optional()
      .describe("Omni intensity parameter for omni reference tasks (1-1000)"),
    // Style reference specific
    sref: z.string().min(1).max(4000).optional(),
    // Additional parameters used by client code
    version: z.string().optional().describe("Midjourney model version"),
    speed: z
      .enum(["relax", "fast", "turbo"])
      .optional()
      .describe("Generation speed (not required for video/omni tasks)"),
    variety: z
      .number()
      .int()
      .min(0)
      .max(100)
      .optional()
      .describe(
        "Controls diversity of generated results (0-100, increment by 5)",
      ),
    stylization: z
      .number()
      .int()
      .min(0)
      .max(1000)
      .optional()
      .describe("Artistic style intensity (0-1000, suggested multiple of 50)"),
    weirdness: z
      .number()
      .int()
      .min(0)
      .max(3000)
      .optional()
      .describe(
        "Creativity and uniqueness level (0-3000, suggested multiple of 100)",
      ),
    enableTranslation: z
      .boolean()
      .optional()
      .describe("Auto-translate non-English prompts to English"),
    waterMark: z.string().max(100).optional().describe("Watermark identifier"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .refine(
    (data) => {
      // Auto-detect and validate task type based on parameters
      const hasImage =
        data.fileUrl || (data.fileUrls && data.fileUrls.length > 0);
      const isVideoMode =
        data.motion || data.videoBatchSize || data.high_definition_video;
      const isOmniMode = data.taskType === "mj_omni_reference" || data.ow;
      const isStyleMode = data.taskType === "mj_style_reference";

      // If taskType is explicitly provided, validate it
      if (data.taskType) {
        // Video tasks require motion parameter
        if (
          (data.taskType === "mj_video" || data.taskType === "mj_video_hd") &&
          !data.motion
        ) {
          return false;
        }
        // Omni tasks require ow parameter
        if (data.taskType === "mj_omni_reference" && !data.ow) {
          return false;
        }
        // Image tasks require image URL
        if (
          (data.taskType === "mj_img2img" ||
            data.taskType === "mj_style_reference" ||
            data.taskType === "mj_omni_reference") &&
          !hasImage
        ) {
          return false;
        }
        // Video tasks require image URL
        if (
          (data.taskType === "mj_video" || data.taskType === "mj_video_hd") &&
          !hasImage
        ) {
          return false;
        }
        // Text-to-image should not have image URL
        if (data.taskType === "mj_txt2img" && hasImage) {
          return false;
        }
      }

      return true;
    },
    {
      message: "Invalid combination of parameters for the detected task type",
      path: [],
    },
  );

export const GptImage2Schema = z
  .strictObject({
    version: z
      .enum(["2.5", "2.6"])
      .default("2.5")
      .optional()
      .describe("GPT Image version: 2.5 (default) or 2.6"),
    model: z
      .enum(["flare", "sunburst", "economy"])
      .default("flare")
      .optional()
      .describe("Variant: flare (default), sunburst, or economy (2.6 only)"),
    prompt: z
      .string()
      .min(1)
      .max(20000)
      .describe(
        "Text prompt describing the desired image (max 20000 characters)",
      ),
    input_urls: z
      .array(z.string().url())
      .min(1)
      .max(16)
      .optional()
      .describe(
        "Array of up to 16 image URLs for image-to-image mode. Omit for text-to-image.",
      ),
    aspect_ratio: z
      .enum([
        "auto",
        "1:1",
        "3:2",
        "2:3",
        "4:3",
        "3:4",
        "5:4",
        "4:5",
        "16:9",
        "9:16",
        "2:1",
        "1:2",
        "21:9",
        "9:21",
        "3:1",
        "1:3",
        "27:16",
        "16:27",
        "9:8",
        "8:9",
      ])
      .default("auto")
      .optional()
      .describe("Image aspect ratio"),
    resolution: z
      .enum(["1K", "2K", "4K"])
      .optional()
      .describe(
        "Output resolution (default 1K for 2.5 and 2.6 Flare/Sunburst)",
      ),
    background: z
      .enum(["transparent", "opaque", "auto"])
      .optional()
      .describe("Image background"),
    quality: z
      .enum(["low", "medium", "high", "xhigh", "max", "auto"])
      .optional()
      .describe("GPT Image 2.6 flare/sunburst only: image quality"),
    output_format: z
      .enum(["png", "jpeg", "webp", "gif", "svg"])
      .optional()
      .describe("GPT Image 2.6 output format"),
    complexity: z
      .enum(["low", "medium", "high"])
      .optional()
      .describe("GPT Image 2.6 flare/sunburst only: planning complexity"),
    moderation: z
      .enum(["auto", "low"])
      .optional()
      .describe("GPT Image 2.6 flare/sunburst only: audit intensity"),
    output_compression: z
      .number()
      .int()
      .min(0)
      .max(100)
      .optional()
      .describe("GPT Image 2.6 flare/sunburst only: JPEG/WEBP compression"),
    size: z
      .string()
      .optional()
      .describe("GPT Image 2.6 flare/sunburst only: requested size"),
    frame_count: z
      .union([z.number().int().min(2).max(64), z.literal("auto")])
      .optional()
      .describe("GPT Image 2.6 only: animation frame count"),
    frame_duration_ms: z
      .number()
      .int()
      .min(20)
      .max(2000)
      .optional()
      .describe("GPT Image 2.6 only: frame duration in milliseconds"),
    svg: z
      .record(z.string(), z.unknown())
      .optional()
      .describe("GPT Image 2.6 flare/sunburst only: SVG output options"),
    mask_url: z
      .string()
      .url()
      .optional()
      .describe(
        "GPT Image 2.6 flare/sunburst image-to-image only: redraw mask URL",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .superRefine((data, ctx) => {
    const add = (path: string[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const version = data.version ?? "2.5";
    const variant = data.model ?? "flare";
    const mode = data.input_urls?.length ? "image-to-image" : "text-to-image";

    if (version === "2.5") {
      if (variant === "economy")
        add(["model"], "economy is only available on GPT Image 2.6");
      for (const key of [
        "quality",
        "output_format",
        "complexity",
        "moderation",
        "output_compression",
        "size",
        "frame_count",
        "frame_duration_ms",
        "svg",
        "mask_url",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} is only supported by GPT Image 2.6`);
      if (
        ["27:16", "16:27", "9:8", "8:9"].includes(
          data.aspect_ratio ?? "auto",
        ) &&
        (data.resolution ?? "1K") !== "1K"
      )
        add(["resolution"], "27:16, 16:27, 9:8 and 8:9 support 1K only");
      return;
    }

    if (variant === "economy") {
      if (mode !== "image-to-image" && data.input_urls !== undefined)
        add(["input_urls"], "Provide at least one input URL");
      if (
        data.aspect_ratio &&
        ["auto", "1:1", "16:9", "9:16", "3:2", "2:3", "21:9", "4:3"].includes(
          data.aspect_ratio,
        ) === false
      )
        add(
          ["aspect_ratio"],
          "Economy supports auto, 1:1, 16:9, 9:16, 3:2, 2:3, 21:9, 4:3",
        );
      if (data.output_format && !["png", "gif"].includes(data.output_format))
        add(["output_format"], "Economy supports png or gif output");
      for (const key of [
        "resolution",
        "quality",
        "complexity",
        "moderation",
        "output_compression",
        "size",
        "svg",
        "mask_url",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} is not supported by GPT Image 2.6 Economy`);
      if (
        typeof data.frame_count === "number" &&
        ![4, 9, 16, 25, 36, 64].includes(data.frame_count)
      )
        add(
          ["frame_count"],
          "Economy frame_count supports auto, 4, 9, 16, 25, 36, or 64",
        );
    } else if (data.mask_url && !data.input_urls?.length) {
      add(["mask_url"], "mask_url requires input_urls");
    }
  });

// TypeScript types
export type NanoBananaImageRequest = z.infer<typeof NanoBananaImageSchema>;
export type Veo3GenerateRequest = z.infer<typeof Veo3GenerateSchema>;
export type SunoGenerateRequest = z.infer<typeof SunoGenerateSchema>;
export type ElevenLabsTTSRequest = z.infer<typeof ElevenLabsTTSSchema>;
export type ElevenLabsSoundEffectsRequest = z.infer<
  typeof ElevenLabsSoundEffectsSchema
>;
export type ByteDanceSeedanceVideoRequest = z.infer<
  typeof ByteDanceSeedanceVideoSchema
>;
export type RunwayAlephVideoRequest = z.infer<typeof RunwayAlephVideoSchema>;
export type WanVideoRequest = z.infer<typeof Wan30VideoSchema>;
export type ByteDanceSeedreamImageRequest = z.infer<
  typeof ByteDanceSeedreamImageSchema
>;
export type OmniHumanVideoRequest = z.infer<typeof OmniHumanVideoSchema>;
export type GeminiOmniRequest = z.infer<typeof GeminiOmniSchema>;
export type QwenImageRequest = z.infer<typeof QwenImageSchema>;
export type MidjourneyGenerateRequest = z.infer<
  typeof MidjourneyGenerateSchema
>;
export type GptImage2Request = z.infer<typeof GptImage2Schema>;

// Flux Kontext Image - Unified text-to-image and image editing
export const FluxKontextImageSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe(
        "Text prompt describing the desired image or edit (max 5000 characters, English recommended)",
      ),
    enableTranslation: z
      .boolean()
      .default(true)
      .describe("Automatically translate non-English prompts to English"),
    uploadCn: z
      .boolean()
      .default(false)
      .describe(
        "Route uploads via China servers for better performance in Asia",
      ),
    inputImage: z
      .string()
      .url()
      .optional()
      .describe(
        "Input image URL for editing mode (required for image editing, omit for text-to-image generation)",
      ),
    aspectRatio: z
      .enum(["21:9", "16:9", "4:3", "1:1", "3:4", "9:16"])
      .default("16:9")
      .describe("Output image aspect ratio (default: 16:9)"),
    outputFormat: z
      .enum(["jpeg", "png"])
      .default("jpeg")
      .describe("Output image format"),
    promptUpsampling: z
      .boolean()
      .default(false)
      .describe(
        "Enable prompt enhancement for better results (may increase processing time)",
      ),
    model: z
      .enum(["flux-kontext-pro", "flux-kontext-max"])
      .default("flux-kontext-pro")
      .describe("Model version to use for generation"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
    safetyTolerance: z
      .number()
      .int()
      .min(0)
      .max(6)
      .default(6)
      .describe(
        "Content moderation level (0-6 for generation, 0-2 for editing)",
      ),
    watermark: z
      .string()
      .optional()
      .describe("Watermark identifier to add to the generated image"),
  })
  .refine(
    (data) => {
      // Validate safetyTolerance range based on mode
      const hasInputImage = !!data.inputImage;
      if (hasInputImage && data.safetyTolerance > 2) {
        return false;
      }
      return true;
    },
    {
      message:
        "For image editing mode, safetyTolerance must be between 0 and 2",
      path: ["safetyTolerance"],
    },
  );

export type FluxKontextImageRequest = z.infer<typeof FluxKontextImageSchema>;

// Topaz Image Upscale - AI-powered image enhancement and upscaling
export const TopazUpscaleImageSchema = z.object({
  image_url: z
    .string()
    .url()
    .describe("URL of image to upscale (JPEG, PNG, WEBP, max 10MB)"),
  upscale_factor: z
    .enum(["1", "2", "4"])
    .default("2")
    .describe(
      "Upscale factor: 1x (enhance only), 2x (default), or 4x. Max output dimension is 20,000px.",
    ),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
    ),
});

export type TopazUpscaleImageRequest = z.infer<typeof TopazUpscaleImageSchema>;

// Recraft Remove Background
export const RecraftRemoveBackgroundSchema = z
  .object({
    image: z
      .string()
      .url()
      .describe(
        "URL of image to remove background from (PNG, JPG, WEBP, max 5MB, 16MP, 4096px max, 256px min)",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .refine((data) => {
    // Check if callBackUrl is provided directly or via environment variable
    const hasCallBackUrl = data.callBackUrl || process.env.KIE_AI_CALLBACK_URL;
    return true; // callBackUrl is optional for this tool
  });

export type RecraftRemoveBackgroundRequest = z.infer<
  typeof RecraftRemoveBackgroundSchema
>;

// Ideogram V3 Reframe
export const IdeogramReframeSchema = z
  .object({
    image_url: z
      .string()
      .url()
      .describe("URL of image to reframe (JPEG, PNG, WEBP, max 10MB)"),
    image_size: z
      .enum([
        "square",
        "square_hd",
        "portrait_4_3",
        "portrait_16_9",
        "landscape_4_3",
        "landscape_16_9",
      ])
      .default("square_hd")
      .describe("Output size for the reframed image"),
    rendering_speed: z
      .enum(["TURBO", "BALANCED", "QUALITY"])
      .default("BALANCED")
      .optional()
      .describe("Rendering speed for generation"),
    style: z
      .enum(["AUTO", "GENERAL", "REALISTIC", "DESIGN"])
      .default("AUTO")
      .optional()
      .describe("Style type for generation"),
    num_images: z
      .enum(["1", "2", "3", "4"])
      .default("1")
      .optional()
      .describe("Number of images to generate"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .default(0)
      .optional()
      .describe("Seed for reproducible results"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .refine((data) => {
    // Check if callBackUrl is provided directly or via environment variable
    const hasCallBackUrl = data.callBackUrl || process.env.KIE_AI_CALLBACK_URL;
    return true; // callBackUrl is optional for this tool
  });

export type IdeogramReframeRequest = z.infer<typeof IdeogramReframeSchema>;

// Kling 3.0 Video - text-to-video, image-to-video with native audio, multi-shots, and elements
export const KlingVideoSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe(
        "Text prompt describing the desired video content (max 5000 characters). For audio: use [Character name, voice style] format for dialogue",
      ),
    // Up to 2 images: first = start frame, second = end frame
    image_urls: z
      .array(z.string().url())
      .max(2)
      .optional()
      .describe(
        "Up to 2 image URLs: first = start frame, second = end frame (optional - if not provided, uses text-to-video)",
      ),
    duration: z
      .string()
      .refine(
        (val) => {
          const num = parseInt(val);
          return !isNaN(num) && num >= 3 && num <= 15;
        },
        {
          message: "Duration must be a string number between 3 and 15",
        },
      )
      .default("5")
      .optional()
      .describe("Duration of video in seconds (3-15)"),
    aspect_ratio: z
      .enum(["16:9", "9:16", "1:1"])
      .default("16:9")
      .optional()
      .describe("Aspect ratio of video (text-to-video mode only)"),
    mode: z
      .enum(["std", "pro"])
      .default("std")
      .optional()
      .describe(
        "Quality mode: 'std' for standard (faster, cheaper), 'pro' for professional quality",
      ),
    sound: z
      .boolean()
      .default(false)
      .optional()
      .describe(
        "Enable native audio generation including multilingual speech, sound effects, and ambient sound. Pricing: with audio is 2x credits",
      ),
    multi_shots: z
      .boolean()
      .default(false)
      .optional()
      .describe(
        "Enable multi-shot mode for cinematic storytelling with multiple scenes (requires multi_prompt)",
      ),
    multi_prompt: z
      .array(
        z.object({
          prompt: z.string(),
          duration: z.number().int().min(1).max(12),
        }),
      )
      .optional()
      .describe(
        "Array of shot definitions for multi-shot mode. Each shot has a prompt and duration (1-12s)",
      ),
    kling_elements: z
      .array(
        z.object({
          name: z.string(),
          description: z.string(),
          element_input_urls: z.array(z.string().url()).optional(),
          element_input_video_urls: z.array(z.string().url()).optional(),
        }),
      )
      .optional()
      .describe(
        "Character/object elements for consistent identity across shots. Provide name, description, and reference images/videos",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .refine(
    (data) => {
      // multi_shots requires multi_prompt
      if (
        data.multi_shots &&
        (!data.multi_prompt || data.multi_prompt.length === 0)
      ) {
        return false;
      }
      return true;
    },
    {
      message:
        "multi_shots requires multi_prompt array with at least one shot definition",
      path: [],
    },
  );

export type KlingVideoRequest = z.infer<typeof KlingVideoSchema>;

// MiniMax H3 (Hailuo 03) video generation.
export const HailuoVideoSchema = z
  .object({
    model: z
      .enum([
        "minimax-h3",
        "hailuo/2-3-image-to-video-standard",
        "hailuo/2-3-image-to-video-pro",
      ])
      .default("minimax-h3")
      .optional()
      .describe(
        "Model: minimax-h3 (default, MiniMax H3) or Hailuo 2.3 image-to-video standard/pro",
      ),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Text prompt describing the desired video content"),
    imageUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "First-frame image URL for image-to-video mode. Cannot be combined with reference inputs.",
      ),
    endImageUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional last-frame image URL for image-to-video mode. Requires imageUrl.",
      ),
    referenceImageUrls: z
      .array(z.string().url())
      .min(1)
      .max(9)
      .optional()
      .describe(
        "Reference image URLs for reference-to-video mode (up to 9 images).",
      ),
    referenceVideoUrls: z
      .array(z.string().url())
      .min(1)
      .max(3)
      .optional()
      .describe(
        "Reference video URLs for reference-to-video mode (up to 3 videos).",
      ),
    referenceAudioUrls: z
      .array(z.string().url())
      .min(1)
      .max(3)
      .optional()
      .describe(
        "Reference audio URLs for reference-to-video mode (up to 3 audio files).",
      ),
    duration: z
      .union([z.number().int().min(4).max(15), z.enum(["6", "10"])])
      .describe(
        "Video duration. MiniMax H3 uses 4-15 seconds; Hailuo 2.3 uses 6 or 10 seconds",
      ),
    aspectRatio: z
      .enum(["adaptive", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"])
      .optional()
      .describe(
        "Output aspect ratio. Required for text-to-video; reference-to-video also supports adaptive.",
      ),
    resolution: z
      .enum(["768p", "768P", "1080P"])
      .optional()
      .describe(
        "MiniMax H3 reference-to-video uses 768p; Hailuo 2.3 requires 768P or 1080P",
      ),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe("Hailuo 2.3 only: enable additional content filtering"),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .strict()
  .superRefine((data, ctx) => {
    const add = (path: string[], message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path, message });
    const model = data.model ?? "minimax-h3";
    if (model !== "minimax-h3") {
      if (!data.imageUrl) add(["imageUrl"], "Hailuo 2.3 requires imageUrl");
      if (data.endImageUrl !== undefined)
        add(["endImageUrl"], "Hailuo 2.3 does not accept endImageUrl");
      for (const key of [
        "referenceImageUrls",
        "referenceVideoUrls",
        "referenceAudioUrls",
        "aspectRatio",
      ] as const)
        if (data[key] !== undefined)
          add([key], `${key} is not supported by Hailuo 2.3`);
      if (
        typeof data.duration !== "number" &&
        !["6", "10"].includes(data.duration)
      )
        add(["duration"], "Hailuo 2.3 duration must be 6 or 10");
      if (typeof data.duration === "number" && ![6, 10].includes(data.duration))
        add(["duration"], "Hailuo 2.3 duration must be 6 or 10");
      if (data.resolution !== "768P" && data.resolution !== "1080P")
        add(["resolution"], "Hailuo 2.3 requires resolution 768P or 1080P");
      if (Number(data.duration) === 10 && data.resolution === "1080P")
        add(["duration"], "Hailuo 2.3 does not support 10 seconds at 1080P");
      return;
    }
    if (data.nsfw_checker !== undefined)
      add(["nsfw_checker"], "nsfw_checker is only supported by Hailuo 2.3");
    if (typeof data.duration !== "number")
      add(["duration"], "MiniMax H3 duration must be a number");
    if (data.resolution === "1080P")
      add(["resolution"], "MiniMax H3 only supports 768p");
    const hasReferenceInputs = Boolean(
      data.referenceImageUrls?.length ||
        data.referenceVideoUrls?.length ||
        data.referenceAudioUrls?.length,
    );

    if (data.endImageUrl && !data.imageUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endImageUrl"],
        message: "endImageUrl requires imageUrl.",
      });
    }

    if (data.imageUrl && hasReferenceInputs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [],
        message:
          "imageUrl and reference inputs select different MiniMax H3 modes and cannot be combined.",
      });
    }

    if (data.imageUrl && data.aspectRatio) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["aspectRatio"],
        message: "aspectRatio is not supported for image-to-video mode.",
      });
    }

    if (data.resolution && !hasReferenceInputs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["resolution"],
        message:
          "resolution is currently supported only for reference-to-video mode.",
      });
    }

    if (!data.imageUrl && !hasReferenceInputs) {
      if (!data.aspectRatio) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["aspectRatio"],
          message: "aspectRatio is required for text-to-video mode.",
        });
      } else if (data.aspectRatio === "adaptive") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["aspectRatio"],
          message:
            "adaptive aspectRatio is only supported for reference-to-video mode.",
        });
      }
    }
  });

export type HailuoVideoRequest = z.infer<typeof HailuoVideoSchema>;

// Flux-2 Image - Unified text-to-image and image-to-image (Pro/Flex)
export const Flux2ImageSchema = z
  .object({
    prompt: z
      .string()
      .min(3)
      .max(5000)
      .describe("Text prompt describing the desired image (3-5000 characters)"),
    input_urls: z
      .array(z.string().url())
      .min(1)
      .max(8)
      .optional()
      .describe(
        "Reference images for image-to-image mode (1-8 URLs). Omit for text-to-image mode.",
      ),
    aspect_ratio: z
      .enum(["1:1", "4:3", "3:4", "16:9", "9:16", "3:2", "2:3", "auto"])
      .default("1:1")
      .describe(
        "Aspect ratio for the generated image. 'auto' only valid with input_urls.",
      ),
    resolution: z
      .enum(["1K", "2K"])
      .default("1K")
      .describe("Output resolution."),
    model_type: z
      .enum(["pro", "flex"])
      .default("pro")
      .optional()
      .describe(
        "Model variant: 'pro' for fast reliable results, 'flex' for more control and fine-tuning.",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
      ),
  })
  .refine(
    (data) => {
      // "auto" aspect_ratio only valid with input_urls (image-to-image mode)
      if (data.aspect_ratio === "auto") {
        return data.input_urls && data.input_urls.length > 0;
      }
      return true;
    },
    {
      message:
        "aspect_ratio 'auto' is only valid in image-to-image mode (requires input_urls)",
      path: ["aspect_ratio"],
    },
  );

export type Flux2ImageRequest = z.infer<typeof Flux2ImageSchema>;

// Wan 2.2 Animate - Animation and character replacement
export const WanAnimateSchema = z.object({
  video_url: z
    .string()
    .url()
    .describe(
      "URL of the reference video (MP4, QUICKTIME, X-MATROSKA, max 10MB, max 30 seconds)",
    ),
  image_url: z
    .string()
    .url()
    .describe(
      "URL of the character image (JPEG, PNG, WEBP, max 10MB). Will be resized and center-cropped to match video aspect ratio.",
    ),
  mode: z
    .enum(["animate", "replace"])
    .default("animate")
    .describe(
      "Animation mode: 'animate' transfers motion/expressions from video to image, 'replace' swaps the character in video with the image",
    ),
  resolution: z
    .enum(["480p", "580p", "720p"])
    .default("480p")
    .optional()
    .describe("Output resolution: 480p, 580p, or 720p"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
    ),
});

export type WanAnimateRequest = z.infer<typeof WanAnimateSchema>;

export interface KieAiResponse<T = any> {
  code: number;
  msg: string;
  data?: T;
}

export interface ImageResponse {
  imageUrl?: string;
  taskId?: string;
}

export interface TaskResponse {
  taskId: string;
}

export interface TaskRecord {
  id?: number;
  task_id: string;
  api_type:
    | "nano-banana"
    | "nano-banana-edit"
    | "nano-banana-image"
    | "veo3"
    | "veo-3-1"
    | "suno"
    | "suno-v6"
    | "wan-image"
    | "elevenlabs-tts"
    | "elevenlabs-sound-effects"
    | "bytedance-seedance-video"
    | "runway-aleph-video"
    | "wan-video"
    | "bytedance-seedream-image"
    | "qwen-image"
    | "midjourney"
    | "gpt-image-2"
    | "flux-kontext-image"
    | "recraft-remove-background"
    | "ideogram-reframe"
    | "kling-3.0-video"
    | "hailuo"
    | "flux2-image"
    | "wan-animate"
    | "z-image"
    | "grok-imagine"
    | "infinitalk"
    | "kling-avatar"
    | "topaz-upscale"
    | "happyhorse-video"
    | "omnihuman-video"
    | "gemini-omni-video"
    | "flux3-image"
    | "gemini-tts"
    | "happywan-video"
    | "ideogram-image"
    | "image-upscaler"
    | "kling-3-turbo-video"
    | "kling-4-video"
    | "kling-image"
    | "kling-motion-control"
    | "kling-o3-video"
    | "longcat-avatar"
    | "ltx-video"
    | "magi-video"
    | "minimax-h3-image"
    | "muse-image"
    | "muse-video"
    | "nemotron-transcribe"
    | "nsfw-moderation"
    | "pixverse-video"
    | "seed-audio"
    | "seed3d"
    | "suno-music-api"
    | "video-upscaler"
    | "vidu-video"
    | "volcengine-lip-sync"
    | "wan-2-7-video"
    | "mcp-task";
  status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
  updated_at: string;
  result_url?: string;
  error_message?: string;
  credits_consumed?: number;
}

// Utility tools (task management). Schemas live here so the MCP inputSchema and
// the CLI flags derive from the same definition as every model tool.
export const GetTaskStatusSchema = z.object({
  task_id: z.string().min(1).describe("Task ID to check status for"),
});
export type GetTaskStatusRequest = z.infer<typeof GetTaskStatusSchema>;

export const ListTasksSchema = z.object({
  limit: z
    .number()
    .int()
    .max(100)
    .default(20)
    .describe("Maximum number of tasks to return"),
  status: z
    .enum(["pending", "processing", "completed", "failed"])
    .optional()
    .describe("Filter by status"),
});
export type ListTasksRequest = z.infer<typeof ListTasksSchema>;

// Biome disallows control-character escapes in regex literals, so file-name
// validation is an explicit code-point check instead. It also rejects a
// trailing newline that the previous regex `$` anchor would have accepted.
function isSafeFileName(value: string): boolean {
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (ch === "/" || ch === "\\" || code < 0x20 || code === 0x7f) {
      return false;
    }
  }
  return true;
}

const UploadFileNameSchema = z
  .string()
  .min(1)
  .max(160)
  .refine(
    isSafeFileName,
    "file_name must not contain path separators or control characters",
  );

export const UploadFileSchema = z
  .object({
    file_base64: z
      .string()
      .min(1)
      .max(14_000_000)
      .optional()
      .describe("Base64 media bytes or a data URL (maximum 10 MiB decoded)"),
    file_path: z
      .string()
      .min(1)
      .max(4096)
      .optional()
      .describe(
        "CLI-only local media path. Requires KIE_CLI_UPLOAD_ROOTS and is unavailable to MCP adapters",
      ),
    file_name: UploadFileNameSchema.optional().describe(
      "Optional output filename including extension",
    ),
    content_type: z
      .string()
      .min(1)
      .max(100)
      .optional()
      .describe("MIME type for raw Base64; data URLs provide it inline"),
  })
  .superRefine((data, ctx) => {
    const sources =
      Number(data.file_path !== undefined) +
      Number(data.file_base64 !== undefined);
    if (sources !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide exactly one of file_path or file_base64",
        path: [],
      });
    }
    if (data.file_path && data.content_type) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "content_type is only supported with file_base64",
        path: ["content_type"],
      });
    }
  });

export type UploadFileRequest = z.infer<typeof UploadFileSchema>;

export const GetUploadUrlSchema = z.object({
  app_grant: z.string().min(32).max(200).describe("Short-lived widget grant"),
  filename: UploadFileNameSchema.describe(
    "Original filename shown in download metadata",
  ),
  content_type: z
    .enum([
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "audio/mpeg",
      "audio/wav",
      "audio/x-wav",
      "audio/ogg",
      "audio/aac",
      "audio/mp4",
    ])
    .describe("Declared media MIME type; bytes are checked after upload"),
  size: z
    .number()
    .int()
    .positive()
    .max(25 * 1024 * 1024)
    .describe("Exact upload size in bytes, maximum 25 MiB"),
});

export type GetUploadUrlRequest = z.infer<typeof GetUploadUrlSchema>;

export const FinalizeUploadSchema = z.object({
  app_grant: z.string().min(32).max(200).describe("Short-lived widget grant"),
  media_id: z
    .string()
    .uuid()
    .describe("Opaque media ID returned after browser upload"),
});

export type FinalizeUploadRequest = z.infer<typeof FinalizeUploadSchema>;

export const UploadWidgetSchema = z.object({});
export type UploadWidgetRequest = z.infer<typeof UploadWidgetSchema>;

export const ListModelsSchema = z.object({
  filter: z
    .string()
    .min(1)
    .optional()
    .describe("Optional text or capability filter, for example: lip sync"),
});
export type ListModelsRequest = z.infer<typeof ListModelsSchema>;

export const PrepareMediaGenerationSchema = z.object({
  items: z
    .array(
      z.object({
        tool: z.string().min(1).describe("Registered generation tool name"),
        args: z
          .record(z.string(), z.unknown())
          .describe("Arguments for that tool"),
      }),
    )
    .min(1)
    .max(6)
    .describe("One to six independent generation requests"),
  defaultProfile: z
    .enum(["safe"])
    .optional()
    .describe(
      "Optional explicit safe default policy. The current catalog policy is safe.",
    ),
  maxConcurrency: z
    .number()
    .int()
    .min(1)
    .max(4)
    .optional()
    .describe("Maximum concurrent task creates for this plan (1-4, default 4)"),
  expiresInSeconds: z
    .number()
    .int()
    .min(60)
    .max(3600)
    .optional()
    .describe("Plan expiry in seconds (60-3600, default 900)"),
});
export type PrepareMediaGenerationRequest = z.infer<
  typeof PrepareMediaGenerationSchema
>;

export const SubmitMediaGenerationSchema = z.object({
  planId: z.string().uuid().describe("Approved plan ID to submit exactly once"),
  approve: z
    .string()
    .uuid()
    .optional()
    .describe(
      "Chat approval fallback for clients without form elicitation: must equal planId. Pass it only after the user saw the full plan with price and said yes in chat for this exact plan.",
    ),
});
export type SubmitMediaGenerationRequest = z.infer<
  typeof SubmitMediaGenerationSchema
>;

export const WaitForTaskSchema = z.object({
  task_id: z
    .string()
    .min(1)
    .describe("Task ID returned by a generation tool to wait for"),
  timeout_seconds: z
    .number()
    .int()
    .min(5)
    .max(600)
    .default(180)
    .describe("Max seconds to wait before giving up"),
  interval_seconds: z
    .number()
    .int()
    .min(1)
    .max(60)
    .default(5)
    .describe("Seconds between status checks while waiting"),
  rendezvous_url: z
    .string()
    .url()
    .optional()
    .describe(
      "Optional callback rendezvous result base URL (e.g. https://felo-workers.felo.workers.dev/kie/result). Omit to poll the Kie API directly (the default). When set, or when KIE_AI_RESULT_URL / a KIE_AI_CALLBACK_URL ending in /kie/callback is configured, it waits on the rendezvous instead",
    ),
});
export type WaitForTaskRequest = z.infer<typeof WaitForTaskSchema>;

export const Veo3Get1080pVideoSchema = z.object({
  task_id: z
    .string()
    .min(1)
    .describe("Veo 3.1 task ID to get a 1080p video for"),
  index: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Video index (optional, for multiple video results)"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional callback URL for the 1080p upgrade task"),
});
export type Veo3Get1080pVideoRequest = z.infer<typeof Veo3Get1080pVideoSchema>;

export const Veo3ExtendVideoSchema = z.object({
  task_id: z
    .string()
    .min(1)
    .describe("Task ID of the video generation to extend"),
  prompt: z
    .string()
    .min(1)
    .max(2000)
    .describe("Prompt describing how the video should continue"),
  model: z
    .enum(["lite"])
    .default("lite")
    .optional()
    .describe(
      "Extension tier. lite is the only available tier since 2026-12-09; fast and quality were retired",
    ),
  seeds: z
    .number()
    .int()
    .min(10000)
    .max(99999)
    .optional()
    .describe("Random seed, 10000-99999"),
  watermark: z.string().max(100).optional().describe("Optional watermark text"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional callback URL for the extension task"),
});
export type Veo3ExtendVideoRequest = z.infer<typeof Veo3ExtendVideoSchema>;

export const Veo3Get4kVideoSchema = z.object({
  task_id: z.string().min(1).describe("Veo 3.1 task ID to get a 4K video for"),
  index: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Video index (optional, for multiple video results)"),
  callBackUrl: z
    .string()
    .url()
    .optional()
    .describe("Optional callback URL for the 4K upgrade task"),
});
export type Veo3Get4kVideoRequest = z.infer<typeof Veo3Get4kVideoSchema>;

export * from "./schemas/index.js";

export interface KieAiConfig {
  apiKey: string;
  baseUrl: string;
  timeout: number;
  callbackUrlFallback: string;
  fileUploadBaseUrl?: string;
}
