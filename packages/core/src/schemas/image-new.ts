import { z } from "zod";

const callbackUrlField = z
  .string()
  .url()
  .optional()
  .describe(
    "Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if omitted)",
  );

export const Flux3ImageSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Text prompt or edit instruction, 1-5000 characters"),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Up to 10 input image URLs for edit mode; omit for text-to-image",
      ),
    aspect_ratio: z
      .enum([
        "1:1",
        "4:3",
        "3:4",
        "3:2",
        "2:3",
        "16:9",
        "9:16",
        "21:9",
        "9:21",
        "auto",
      ])
      .optional()
      .describe(
        "Output aspect ratio; auto is only valid in edit mode and matches the first input image",
      ),
    resolution: z
      .enum(["1K", "2K", "4K"])
      .optional()
      .describe("Output resolution tier, default 1K"),
    width: z
      .number()
      .int()
      .min(256)
      .max(4096)
      .optional()
      .describe(
        "Custom output width in pixels, 256-4096; must be sent together with height",
      ),
    height: z
      .number()
      .int()
      .min(256)
      .max(4096)
      .optional()
      .describe(
        "Custom output height in pixels, 256-4096; must be sent together with width",
      ),
    output_format: z
      .enum(["png", "jpeg", "webp"])
      .optional()
      .describe("Output image format, default png"),
    num_images: z
      .number()
      .int()
      .min(1)
      .max(4)
      .optional()
      .describe("Number of images to generate, 1-4, default 1"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed, 0-2147483647"),
    enhance_prompt: z
      .boolean()
      .optional()
      .describe("Rewrite the prompt into a fuller description, default true"),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe("Enable content filtering, default false"),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const isEdit = (data.image_urls?.length ?? 0) > 0;
    if (!isEdit && data.aspect_ratio === "auto") {
      ctx.addIssue({
        code: "custom",
        path: ["aspect_ratio"],
        message: "aspect_ratio auto is only valid when image_urls is provided",
      });
    }
    const hasWidth = data.width !== undefined;
    const hasHeight = data.height !== undefined;
    if (hasWidth !== hasHeight) {
      ctx.addIssue({
        code: "custom",
        path: [hasWidth ? "height" : "width"],
        message: "width and height must be provided together",
      });
    }
    if (data.width !== undefined && data.height !== undefined) {
      const ratio = data.width / data.height;
      if (ratio < 1 / 2.5 || ratio > 2.5) {
        ctx.addIssue({
          code: "custom",
          path: ["width"],
          message: "width:height must be between 1:2.5 and 2.5:1",
        });
      }
    }
  });

const KlingElementSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(20)
    .describe(
      "Element name referenced as @name in prompt; letters, digits, underscore or Chinese characters, max 20",
    ),
  image_urls: z
    .array(z.string().url())
    .min(2)
    .max(4)
    .describe("2-4 images of the same subject from different angles"),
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
    .describe("Subject category, inferred automatically when omitted"),
  description: z
    .string()
    .max(100)
    .optional()
    .describe("Optional subject description, max 100 characters"),
});

export const KlingImageSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(20000)
      .describe("Text prompt, max 20000 characters"),
    skill: z
      .enum(["ecommerce", "webpage"])
      .optional()
      .describe(
        "Long-image skill; when present routes to kling-4-0/long-image instead of kling-4-0/image",
      ),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Reference image URLs: 1-3 product images for ecommerce long-image, up to 10 for kling-4-0/image",
      ),
    style_image: z
      .string()
      .url()
      .optional()
      .describe(
        "Style reference image for skill webpage, referenced as @style",
      ),
    subject_image: z
      .string()
      .url()
      .optional()
      .describe(
        "Subject reference image for skill webpage, referenced as @subject",
      ),
    length: z
      .enum(["short", "medium", "long"])
      .optional()
      .describe("Ecommerce long-image page length, default medium"),
    elements: z
      .array(KlingElementSchema)
      .max(10)
      .optional()
      .describe(
        "Subjects created for this task only, referenced as @name; for kling-4-0/image",
      ),
    mode: z
      .enum(["default", "series"])
      .optional()
      .describe(
        "Generation mode for kling-4-0/image, default default; series generates a coherent set",
      ),
    resolution: z
      .enum(["1k", "2k", "4k", "8k"])
      .optional()
      .describe(
        "Output resolution: 1k or 2k for long-image; 2k, 4k or 8k for kling-4-0/image",
      ),
    aspect_ratio: z
      .enum(["auto", "9:16", "2:3", "3:4", "1:1", "4:3", "3:2", "16:9", "21:9"])
      .optional()
      .describe("Output aspect ratio for kling-4-0/image, default auto"),
    count: z
      .number()
      .int()
      .min(1)
      .max(10)
      .optional()
      .describe(
        "Image count for kling-4-0/image: 1-9 for default mode (default 1), required 2-10 for series mode",
      ),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const add = (path: Array<string | number>, message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    if (data.skill !== undefined) {
      for (const field of [
        "elements",
        "mode",
        "aspect_ratio",
        "count",
      ] as const) {
        if (data[field] !== undefined) {
          add([field], `${field} is not valid with skill (long-image route)`);
        }
      }
      if (data.resolution === "4k" || data.resolution === "8k") {
        add(["resolution"], "long-image supports resolution 1k or 2k");
      }
      if (data.skill === "ecommerce") {
        if (!data.image_urls || data.image_urls.length === 0) {
          add(
            ["image_urls"],
            "image_urls is required for skill ecommerce (1-3 URLs)",
          );
        } else if (data.image_urls.length > 3) {
          add(["image_urls"], "skill ecommerce accepts at most 3 image_urls");
        }
        if (data.style_image !== undefined) {
          add(["style_image"], "style_image is only valid for skill webpage");
        }
        if (data.subject_image !== undefined) {
          add(
            ["subject_image"],
            "subject_image is only valid for skill webpage",
          );
        }
      } else {
        if (data.image_urls !== undefined) {
          add(["image_urls"], "image_urls is not valid for skill webpage");
        }
        if (data.length !== undefined) {
          add(["length"], "length is only valid for skill ecommerce");
        }
      }
    } else {
      if (data.style_image !== undefined) {
        add(["style_image"], "style_image requires skill webpage");
      }
      if (data.subject_image !== undefined) {
        add(["subject_image"], "subject_image requires skill webpage");
      }
      if (data.length !== undefined) {
        add(["length"], "length requires skill ecommerce");
      }
      if (data.resolution === "1k") {
        add(["resolution"], "kling-4-0/image supports resolution 2k, 4k or 8k");
      }
      const mode = data.mode ?? "default";
      if (mode === "series") {
        if (data.count === undefined) {
          add(["count"], "count is required for mode series (2-10)");
        } else if (data.count < 2) {
          add(["count"], "count must be 2-10 for mode series");
        }
      } else if (data.count !== undefined && data.count > 9) {
        add(["count"], "count must be 1-9 for mode default");
      }
      const total =
        (data.image_urls?.length ?? 0) + (data.elements?.length ?? 0);
      if (total > 10) {
        add(
          ["elements"],
          "image_urls and elements together cannot exceed 10 items",
        );
      }
      const names = new Set<string>();
      data.elements?.forEach((element, index) => {
        if (!/^[A-Za-z0-9_\u4e00-\u9fff]+$/.test(element.name)) {
          add(
            ["elements", index, "name"],
            "name may contain only letters, Chinese characters, digits and underscore",
          );
        }
        if (/^(image|object)_\d+$/i.test(element.name)) {
          add(
            ["elements", index, "name"],
            "reserved element name: image_N and object_N cannot be used",
          );
        }
        const lower = element.name.toLowerCase();
        if (names.has(lower)) {
          add(
            ["elements", index, "name"],
            "element names must be unique (case-insensitive)",
          );
        }
        names.add(lower);
      });
    }
  });

export const MiniMaxH3ImageSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Text prompt or edit instruction, 1-5000 characters"),
    image_urls: z
      .array(z.string().url())
      .min(1)
      .max(16)
      .optional()
      .describe(
        "1-16 reference image URLs; when present routes to minimax-h3/image-edit",
      ),
    aspect_ratio: z
      .enum([
        "auto",
        "1:1",
        "5:4",
        "4:3",
        "3:2",
        "16:9",
        "21:9",
        "4:5",
        "3:4",
        "2:3",
        "9:16",
      ])
      .optional()
      .describe(
        "Output aspect ratio, default auto; do not combine with width and height",
      ),
    resolution: z
      .enum(["1K", "2K", "4K"])
      .optional()
      .describe(
        "Output size tier, default 2K; do not combine with width and height",
      ),
    width: z
      .number()
      .int()
      .min(1)
      .max(8192)
      .optional()
      .describe(
        "Custom output width 1-8192; must be sent together with height and not with aspect_ratio or resolution",
      ),
    height: z
      .number()
      .int()
      .min(1)
      .max(8192)
      .optional()
      .describe(
        "Custom output height 1-8192; must be sent together with width and not with aspect_ratio or resolution",
      ),
    expand_prompt: z
      .boolean()
      .optional()
      .describe(
        "Rewrite the prompt into English before generating, default true",
      ),
    output_format: z
      .enum(["png", "jpeg"])
      .optional()
      .describe("Output image format, default png"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed, 0-2147483647"),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const add = (path: Array<string | number>, message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const hasWidth = data.width !== undefined;
    const hasHeight = data.height !== undefined;
    if (hasWidth !== hasHeight) {
      add(
        [hasWidth ? "height" : "width"],
        "width and height must be provided together",
      );
    }
    if (data.width !== undefined && data.height !== undefined) {
      if (data.aspect_ratio !== undefined) {
        add(
          ["aspect_ratio"],
          "aspect_ratio cannot be combined with width and height",
        );
      }
      if (data.resolution !== undefined) {
        add(
          ["resolution"],
          "resolution cannot be combined with width and height",
        );
      }
      const pixels = data.width * data.height;
      if (pixels < 655360 || pixels > 20000000) {
        add(
          ["width"],
          "width times height must be between 655,360 and 20,000,000 pixels",
        );
      }
      const ratio = data.width / data.height;
      if (ratio < 1 / 3 || ratio > 3) {
        add(["width"], "width:height must be between 1:3 and 3:1");
      }
    }
  });

const IDEOGRAM_PRESET_SIZES = [
  "square",
  "square_hd",
  "portrait_4_3",
  "portrait_16_9",
  "landscape_4_3",
  "landscape_16_9",
] as const;

const IdeogramCustomSizeSchema = z.object({
  width: z
    .number()
    .int()
    .min(256)
    .max(4096)
    .multipleOf(32)
    .describe("Width in pixels, 256-4096, multiple of 32"),
  height: z
    .number()
    .int()
    .min(256)
    .max(4096)
    .multipleOf(32)
    .describe("Height in pixels, 256-4096, multiple of 32"),
});

const IdeogramImageSizeSchema = z
  .union([
    z.enum([...IDEOGRAM_PRESET_SIZES, "auto", "custom"]),
    IdeogramCustomSizeSchema,
  ])
  .describe(
    "Output size: preset name, auto or custom for v4.6, or a custom {width, height} object",
  );

const IDEOGRAM_FIELDS = [
  "image_url",
  "mask_url",
  "reference_image_urls",
  "image_size",
  "custom_image_size",
  "rendering_speed",
  "style",
  "expand_prompt",
  "enable_prompt_expansion",
  "num_images",
  "seed",
  "negative_prompt",
  "strength",
  "image_urls",
  "reference_mask_urls",
] as const;

const IDEOGRAM_ROUTE_FIELDS: Record<string, readonly string[]> = {
  "v3:generate": [
    "rendering_speed",
    "style",
    "expand_prompt",
    "image_size",
    "seed",
    "negative_prompt",
  ],
  "v3:edit": [
    "image_url",
    "mask_url",
    "rendering_speed",
    "expand_prompt",
    "seed",
  ],
  "v3:remix": [
    "image_url",
    "rendering_speed",
    "style",
    "expand_prompt",
    "image_size",
    "num_images",
    "seed",
    "strength",
    "negative_prompt",
  ],
  "character:generate": [
    "reference_image_urls",
    "rendering_speed",
    "style",
    "expand_prompt",
    "num_images",
    "image_size",
    "seed",
    "negative_prompt",
  ],
  "character:edit": [
    "image_url",
    "mask_url",
    "reference_image_urls",
    "rendering_speed",
    "style",
    "expand_prompt",
    "num_images",
    "seed",
  ],
  "character:remix": [
    "image_url",
    "reference_image_urls",
    "rendering_speed",
    "style",
    "expand_prompt",
    "image_size",
    "num_images",
    "seed",
    "strength",
    "negative_prompt",
    "image_urls",
    "reference_mask_urls",
  ],
  "v4.6:generate": [
    "image_size",
    "custom_image_size",
    "enable_prompt_expansion",
    "seed",
  ],
  "v4.6:edit": [
    "image_url",
    "reference_image_urls",
    "image_size",
    "custom_image_size",
    "seed",
  ],
};

export const IdeogramImageSchema = z
  .object({
    model: z
      .enum(["v3", "character", "v4.6"])
      .default("v3")
      .describe("Ideogram model family, default v3"),
    operation: z
      .enum(["generate", "edit", "remix"])
      .default("generate")
      .describe("Operation, default generate; v4.6 does not support remix"),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .describe("Text prompt or edit instruction, 1-5000 characters"),
    image_url: z
      .string()
      .url()
      .optional()
      .describe("Source image URL for edit and remix operations"),
    mask_url: z
      .string()
      .url()
      .optional()
      .describe("Mask image URL for v3 edit and character edit"),
    reference_image_urls: z
      .array(z.string().url())
      .optional()
      .describe(
        "Character reference image URLs: required for character operations (1 image); optional 0-4 references for v4.6 edit",
      ),
    image_size: IdeogramImageSizeSchema.optional(),
    custom_image_size: IdeogramCustomSizeSchema.optional().describe(
      "Custom output size for v4.6, mapped to image_size {width, height}",
    ),
    rendering_speed: z
      .enum(["TURBO", "BALANCED", "QUALITY"])
      .optional()
      .describe("Rendering speed for v3 and character, default BALANCED"),
    style: z
      .enum(["AUTO", "GENERAL", "REALISTIC", "DESIGN", "FICTION"])
      .optional()
      .describe(
        "Style: v3 allows AUTO, GENERAL, REALISTIC, DESIGN; character allows AUTO, REALISTIC, FICTION",
      ),
    expand_prompt: z
      .boolean()
      .optional()
      .describe("MagicPrompt expansion for v3 and character, default true"),
    enable_prompt_expansion: z
      .boolean()
      .optional()
      .describe("Prompt expansion for v4.6 generate only, default true"),
    num_images: z
      .enum(["1", "2", "3", "4"])
      .optional()
      .describe("Number of images as a string, 1-4, default 1"),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional()
      .describe("Random seed, 0-2147483647"),
    negative_prompt: z
      .string()
      .max(5000)
      .optional()
      .describe(
        "Negative prompt, max 5000 characters (500 for character remix)",
      ),
    strength: z
      .number()
      .min(0.01)
      .max(1)
      .optional()
      .describe(
        "Remix strength 0.01-1 (provider default 0.8); character remix accepts 0.1-1",
      ),
    image_urls: z
      .array(z.string().url())
      .optional()
      .describe("Style reference images for character-remix only"),
    reference_mask_urls: z
      .string()
      .url()
      .optional()
      .describe(
        "Mask URL applied to character references (character-remix only)",
      ),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe("Optional content filter flag"),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const add = (path: Array<string | number>, message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    const checkCustomSize = (
      size: { width: number; height: number },
      path: Array<string | number>,
    ) => {
      const longSide = Math.max(size.width, size.height);
      const shortSide = Math.min(size.width, size.height);
      if (longSide > shortSide * 6) {
        add(path, "long side may be at most 6 times the short side");
      }
    };

    if (typeof data.image_size === "object") {
      checkCustomSize(data.image_size, ["image_size"]);
    }
    if (data.custom_image_size !== undefined) {
      checkCustomSize(data.custom_image_size, ["custom_image_size"]);
    }

    if (data.model === "v4.6" && data.operation === "remix") {
      add(["operation"], "model v4.6 does not support operation remix");
      return;
    }

    const route = `${data.model}:${data.operation}`;
    const allowed = IDEOGRAM_ROUTE_FIELDS[route] ?? [];

    for (const field of IDEOGRAM_FIELDS) {
      if (data[field] !== undefined && !allowed.includes(field)) {
        add([field], `${field} is not valid for ${route}`);
      }
    }

    if (data.model !== "v4.6") {
      if (data.image_size === "auto" || data.image_size === "custom") {
        add(
          ["image_size"],
          "image_size auto and custom are only valid for v4.6",
        );
      } else if (typeof data.image_size === "object") {
        add(["image_size"], "custom image_size object is only valid for v4.6");
      }
    } else {
      if (data.custom_image_size !== undefined) {
        if (
          data.image_size !== undefined &&
          data.image_size !== "custom" &&
          typeof data.image_size !== "object"
        ) {
          add(
            ["custom_image_size"],
            "custom_image_size cannot be combined with a preset image_size",
          );
        }
      }
      if (
        data.image_size === "custom" &&
        data.custom_image_size === undefined
      ) {
        add(["image_size"], "image_size custom requires custom_image_size");
      }
    }

    if (data.style !== undefined && data.model === "v3") {
      if (!["AUTO", "GENERAL", "REALISTIC", "DESIGN"].includes(data.style)) {
        add(["style"], "v3 style allows AUTO, GENERAL, REALISTIC or DESIGN");
      }
    }
    if (data.style !== undefined && data.model === "character") {
      if (!["AUTO", "REALISTIC", "FICTION"].includes(data.style)) {
        add(["style"], "character style allows AUTO, REALISTIC or FICTION");
      }
    }

    const requiresImageUrl = data.operation !== "generate";
    if (requiresImageUrl && data.image_url === undefined) {
      add(["image_url"], "image_url is required for edit and remix");
    }
    const requiresMask =
      (data.model === "v3" && data.operation === "edit") ||
      (data.model === "character" && data.operation === "edit");
    if (requiresMask && data.mask_url === undefined) {
      add(["mask_url"], "mask_url is required for edit");
    }
    const requiresReferences =
      data.model === "character" && allowed.includes("reference_image_urls");
    if (
      requiresReferences &&
      (!data.reference_image_urls || data.reference_image_urls.length === 0)
    ) {
      add(
        ["reference_image_urls"],
        "reference_image_urls is required for character operations",
      );
    }
    if (
      data.model === "character" &&
      data.operation === "edit" &&
      data.reference_image_urls &&
      data.reference_image_urls.length > 1
    ) {
      add(
        ["reference_image_urls"],
        "character edit accepts only 1 reference image",
      );
    }
    if (
      data.model === "v4.6" &&
      data.operation === "edit" &&
      data.reference_image_urls &&
      data.reference_image_urls.length > 4
    ) {
      add(
        ["reference_image_urls"],
        "v4.6 edit accepts at most 4 reference images",
      );
    }
    if (
      data.model === "character" &&
      data.operation === "remix" &&
      data.strength !== undefined &&
      data.strength < 0.1
    ) {
      add(["strength"], "character remix strength must be 0.1-1");
    }
    if (
      data.model === "character" &&
      data.operation === "remix" &&
      data.negative_prompt !== undefined &&
      data.negative_prompt.length > 500
    ) {
      add(
        ["negative_prompt"],
        "character remix negative_prompt is max 500 characters",
      );
    }
  });

export const MuseImageSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(32000)
      .describe(
        "What to make or change, 1-32000 characters; reference images as @Image1, @Image2 in array order",
      ),
    images: z
      .array(z.string().url())
      .min(1)
      .max(10)
      .optional()
      .describe("Up to 10 reference image URLs; omit for text-to-image"),
    aspect_ratio: z
      .enum([
        "auto",
        "1:1",
        "2:3",
        "3:2",
        "3:4",
        "4:3",
        "4:5",
        "5:4",
        "9:16",
        "16:9",
        "21:9",
        "1:4",
        "4:1",
      ])
      .optional()
      .describe(
        "Output aspect ratio, default auto; ignored when image_size is set",
      ),
    resolution: z
      .enum(["1K", "2K"])
      .optional()
      .describe(
        "Detail level, default 1K; only applies with a specific aspect_ratio and is ignored when image_size is set",
      ),
    image_size: z
      .string()
      .regex(/^[0-9]+x[0-9]+$/)
      .optional()
      .describe(
        "Exact output size as WxH, for example 1280x720; takes priority over aspect_ratio and resolution",
      ),
    output_format: z
      .enum(["webp", "png", "jpeg"])
      .optional()
      .describe("Output image format, default webp"),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe(
        "Optional content filter flag; the Playground defaults to true",
      ),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    if (data.image_size === undefined) return;
    const [width, height] = data.image_size.split("x").map(Number);
    if (width < 1 || height < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["image_size"],
        message: "image_size sides must be positive integers",
      });
      return;
    }
    const roundedWidth = Math.ceil(width / 16) * 16;
    const roundedHeight = Math.ceil(height / 16) * 16;
    const pixels = roundedWidth * roundedHeight;
    if (pixels < 262144 || pixels > 4608000) {
      ctx.addIssue({
        code: "custom",
        path: ["image_size"],
        message:
          "total pixels after rounding each side up to a multiple of 16 must be 262,144 to 4,608,000",
      });
    }
    const ratio = width / height;
    if (ratio < 1 / 4 || ratio > 4) {
      ctx.addIssue({
        code: "custom",
        path: ["image_size"],
        message: "image_size aspect ratio must be between 1:4 and 4:1",
      });
    }
  });
