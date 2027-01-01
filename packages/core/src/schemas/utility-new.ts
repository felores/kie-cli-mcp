import { z } from "zod";

const Seed3DUrl = (description: string) =>
  z.string().url().max(2048).describe(description);

export const Seed3DSchema = z
  .object({
    front_image_url: Seed3DUrl(
      "Required. Publicly accessible image of the object seen from the front. One object on a plain background works best.",
    ),
    back_image_url: Seed3DUrl(
      "Optional. Image of the same object seen from the back.",
    ).optional(),
    left_image_url: Seed3DUrl(
      "Optional. Image of the same object seen from the left.",
    ).optional(),
    right_image_url: Seed3DUrl(
      "Optional. Image of the same object seen from the right.",
    ).optional(),
    top_image_url: Seed3DUrl(
      "Optional. Image of the same object seen from the top.",
    ).optional(),
    bottom_image_url: Seed3DUrl(
      "Optional. Image of the same object seen from the bottom.",
    ).optional(),
    geometry_quality: z
      .enum(["low", "medium", "high", "xhigh", "ultra"])
      .optional()
      .describe(
        "Image-to-3d only. Mesh detail level: low, medium (default), high, xhigh or ultra. Higher levels give more faces and finer geometry, take longer and cost more; ultra is much slower.",
      ),
    face_count: z
      .number()
      .int()
      .min(10000)
      .max(3500000)
      .optional()
      .describe(
        "Image-to-3d only. Target number of faces. Allowed range depends on geometry_quality: low 10,000-500,000; medium 30,000-1,000,000; high 30,000-2,000,000; xhigh 1,500,000-2,500,000; ultra 2,000,000-3,500,000. If omitted, the model decides.",
      ),
    geometry_detail: z
      .enum(["micro", "smooth"])
      .optional()
      .describe(
        "Image-to-3d only. Surface detail mode: micro or smooth. Only available when geometry_quality is high, xhigh or ultra.",
      ),
    texture: z
      .boolean()
      .optional()
      .describe(
        "Image-to-3d only. true (default) builds a textured model with PBR materials. false builds an untextured (white) model, ignores texture_resolution and allows file_format stl.",
      ),
    texture_resolution: z
      .enum(["4k", "8k"])
      .optional()
      .describe(
        "Texture resolution: 4k (default) or 8k. Ignored in image-to-3d when texture is false.",
      ),
    file_format: z
      .enum(["glb", "obj", "usd", "usdz", "fbx", "3mf", "stl"])
      .optional()
      .describe(
        "Format of the 3D file in the result ZIP: glb (default), obj, usd, usdz, fbx, 3mf, or stl (image-to-3d only, and only when texture is false). Mesh-to-texture supports glb, obj, usd, usdz, fbx and 3mf.",
      ),
    mesh_url: Seed3DUrl(
      "Untextured 3D model to texture, as a direct link to a GLB file. When present, mesh-to-texture mode is used. ZIP archives and other 3D formats are not supported.",
    ).optional(),
    preserve_uv: z
      .boolean()
      .optional()
      .describe(
        "Mesh-to-texture only. Whether to keep the UV coordinates of the input model.",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided).",
      ),
  })
  .superRefine((data, ctx) => {
    const meshMode = Boolean(data.mesh_url);
    const quality = data.geometry_quality ?? "medium";

    if (meshMode) {
      if (data.geometry_quality !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["geometry_quality"],
          message:
            "geometry_quality is not supported in mesh-to-texture mode; omit it when mesh_url is provided.",
        });
      }
      if (data.face_count !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["face_count"],
          message:
            "face_count is not supported in mesh-to-texture mode; omit it when mesh_url is provided.",
        });
      }
      if (data.geometry_detail !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["geometry_detail"],
          message:
            "geometry_detail is not supported in mesh-to-texture mode; omit it when mesh_url is provided.",
        });
      }
      if (data.texture !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["texture"],
          message:
            "texture is not supported in mesh-to-texture mode; omit it when mesh_url is provided.",
        });
      }
      if (data.file_format === "stl") {
        ctx.addIssue({
          code: "custom",
          path: ["file_format"],
          message:
            "stl is not supported in mesh-to-texture mode; use glb, obj, usd, usdz, fbx or 3mf.",
        });
      }
      return;
    }

    if (data.preserve_uv !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["preserve_uv"],
        message: "preserve_uv requires mesh_url (mesh-to-texture mode).",
      });
    }

    if (
      data.geometry_detail !== undefined &&
      !["high", "xhigh", "ultra"].includes(quality)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["geometry_detail"],
        message:
          "geometry_detail requires geometry_quality high, xhigh or ultra.",
      });
    }

    if (data.face_count !== undefined) {
      const ranges: Record<typeof quality, [number, number]> = {
        low: [10000, 500000],
        medium: [30000, 1000000],
        high: [30000, 2000000],
        xhigh: [1500000, 2500000],
        ultra: [2000000, 3500000],
      };
      const [min, max] = ranges[quality];
      if (data.face_count < min || data.face_count > max) {
        ctx.addIssue({
          code: "custom",
          path: ["face_count"],
          message: `face_count for geometry_quality ${quality} must be between ${min} and ${max}.`,
        });
      }
    }

    const texture = data.texture ?? true;
    if (data.file_format === "stl" && texture) {
      ctx.addIssue({
        code: "custom",
        path: ["file_format"],
        message:
          "stl requires texture: false (untextured model) in image-to-3d mode.",
      });
    }
  });

export const ImageUpscalerSchema = z
  .object({
    model: z
      .enum(["kie", "recraft"])
      .default("kie")
      .describe(
        'Upscaler backend: "kie" (kie/image-upscale, default) supports upscale_factor 1/2/4/8; "recraft" (recraft/crisp-upscale) is fixed-scale crisp enhancement and accepts nsfw_checker.',
      ),
    image_url: z
      .string()
      .url()
      .describe(
        "Required. Publicly downloadable HTTP(S) image URL. Kie supports JPG, PNG, WEBP and GIF (first frame) up to 20 MB. Recraft supports JPG, PNG and WEBP up to 10 MB.",
      ),
    upscale_factor: z
      .enum(["1", "2", "4", "8"])
      .optional()
      .describe(
        'Kie only. Multiplies width and height while keeping aspect ratio: "1" (same-size quality enhancement), "2" (default), "4" or "8". Output must stay within 67 MP and 16,384 px per side.',
      ),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe(
        "Recraft only. Provider NSFW filter setting. Defaults to true in the Recraft playground.",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided).",
      ),
  })
  .superRefine((data, ctx) => {
    if (data.model === "recraft") {
      if (data.upscale_factor !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["upscale_factor"],
          message:
            'upscale_factor is only supported for model "kie"; remove it when model is "recraft".',
        });
      }
      return;
    }
    if (data.nsfw_checker !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["nsfw_checker"],
        message:
          'nsfw_checker is only supported for model "recraft"; remove it when model is "kie".',
      });
    }
  });

export const VideoUpscalerSchema = z
  .object({
    model: z
      .enum(["kie", "topaz"])
      .default("kie")
      .describe(
        'Upscaler backend: "kie" (video/upscale, default) selects an output box with resolution; "topaz" (topaz/video-upscale) applies upscale_factor and accepts nsfw_checker.',
      ),
    video_url: z
      .string()
      .url()
      .describe(
        "Required. Publicly downloadable HTTP(S) video URL. Kie supports MP4, MOV and MKV up to 50 MB and 60 seconds. Topaz supports MP4, MOV and MKV up to 50 MB.",
      ),
    resolution: z
      .enum(["1080P", "2K", "4K"])
      .optional()
      .describe(
        "Kie only. Target output box: 1080P, 2K (default) or 4K. The source is fitted without cropping.",
      ),
    upscale_factor: z
      .enum(["1", "2", "4"])
      .optional()
      .describe('Topaz only. Upscale factor: "1", "2" (default) or "4".'),
    nsfw_checker: z
      .boolean()
      .optional()
      .describe(
        "Topaz only. Provider NSFW filter setting. Defaults to true in the Topaz playground.",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided).",
      ),
  })
  .superRefine((data, ctx) => {
    if (data.model === "topaz") {
      if (data.resolution !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["resolution"],
          message:
            'resolution is only supported for model "kie"; remove it when model is "topaz".',
        });
      }
      return;
    }
    if (data.upscale_factor !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["upscale_factor"],
        message:
          'upscale_factor is only supported for model "topaz"; remove it when model is "kie".',
      });
    }
    if (data.nsfw_checker !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["nsfw_checker"],
        message:
          'nsfw_checker is only supported for model "topaz"; remove it when model is "kie".',
      });
    }
  });

export const NsfwModerationSchema = z
  .object({
    text: z
      .string()
      .min(1)
      .max(12000)
      .optional()
      .describe(
        "Text to review, such as a generation prompt. Any language, up to 12,000 characters. Provide text, image_url, or both.",
      ),
    image_url: z
      .string()
      .url()
      .refine((value) => /^https?:\/\//i.test(value), {
        message: "image_url must be a publicly accessible http(s) URL",
      })
      .optional()
      .describe(
        "Publicly downloadable URL of one image to review. JPG, PNG, WEBP or GIF (first frame), up to 20 MB and 50 megapixels. Provide text, image_url, or both.",
      ),
    scene: z
      .enum(["adult", "social", "strict"])
      .default("social")
      .describe(
        "Moderation level: adult allows adult content and blocks detected sexual content involving minors; social (default) blocks nudity and explicit content and usually allows content that is only suggestive; strict blocks anything above none, including suggestive content. Sexual content involving minors is blocked in every scene.",
      ),
    callBackUrl: z
      .string()
      .url()
      .optional()
      .describe(
        "Optional callback URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided).",
      ),
  })
  .superRefine((data, ctx) => {
    if (!data.text && !data.image_url) {
      ctx.addIssue({
        code: "custom",
        path: ["text"],
        message: "Provide text, image_url, or both.",
      });
    }
  });
