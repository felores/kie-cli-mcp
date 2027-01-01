import { IdeogramImageSchema } from "../schemas/image-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

const ROUTE_MODELS: Record<string, string> = {
  "v3:generate": "ideogram/v3-text-to-image",
  "v3:edit": "ideogram/v3-edit",
  "v3:remix": "ideogram/v3-remix",
  "character:generate": "ideogram/character",
  "character:edit": "ideogram/character-edit",
  "character:remix": "ideogram/character-remix",
  "v4.6:generate": "ideogram/v4-6-dev-text-to-image",
  "v4.6:edit": "ideogram/v4-6-dev-edit",
};

export const ideogramImageTool: ToolDef<typeof IdeogramImageSchema> = {
  name: "ideogram_image",
  description:
    "Generate, edit or remix images with Ideogram v3, Character or v4.6. Routes model and operation to the matching Ideogram endpoint with per-route field validation",
  category: "image",
  schema: IdeogramImageSchema,
  async run(args, ctx) {
    try {
      const request = IdeogramImageSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const route = `${request.model}:${request.operation}`;
      const model = ROUTE_MODELS[route];
      if (!model) {
        throw new Error(`Unsupported Ideogram route: ${route}`);
      }
      let imageSize: string | { width: number; height: number } | undefined;
      if (request.custom_image_size) {
        imageSize = request.custom_image_size;
      } else if (
        request.image_size !== undefined &&
        request.image_size !== "custom"
      ) {
        imageSize = request.image_size;
      }
      const enablePromptExpansion =
        route === "v4.6:generate"
          ? (request.enable_prompt_expansion ?? true)
          : undefined;
      const input = compactInput({
        prompt: request.prompt,
        image_url: request.image_url,
        mask_url: request.mask_url,
        reference_image_urls: request.reference_image_urls,
        image_size: imageSize,
        rendering_speed: request.rendering_speed,
        style: request.style,
        expand_prompt: request.expand_prompt,
        enable_prompt_expansion: enablePromptExpansion,
        num_images: request.num_images,
        seed: request.seed,
        negative_prompt: request.negative_prompt,
        strength: request.strength,
        image_urls: request.image_urls,
        reference_mask_urls: request.reference_mask_urls,
        nsfw_checker: request.nsfw_checker,
      });
      return await submitJobTask(ctx, {
        apiType: "ideogram-image",
        model,
        input,
        callBackUrl,
        message: `Ideogram ${request.model} ${request.operation} task created successfully`,
        parameters: {
          model,
          operation: request.operation,
          prompt: request.prompt,
          ...(request.image_url ? { image_url: request.image_url } : {}),
          ...(request.mask_url ? { mask_url: request.mask_url } : {}),
          ...(request.reference_image_urls
            ? { reference_image_urls: request.reference_image_urls }
            : {}),
          ...(imageSize !== undefined ? { image_size: imageSize } : {}),
          ...(request.rendering_speed
            ? { rendering_speed: request.rendering_speed }
            : {}),
          ...(request.style ? { style: request.style } : {}),
          ...(request.num_images ? { num_images: request.num_images } : {}),
          ...(request.strength !== undefined
            ? { strength: request.strength }
            : {}),
        },
      });
    } catch (error) {
      return ctx.formatError("ideogram_image", error, {
        model: "Optional: v3 (default), character or v4.6",
        operation:
          "Optional: generate (default), edit or remix; v4.6 rejects remix",
        prompt: "Required: 1-5000 characters",
        image_url: "Required for edit and remix",
        mask_url: "Required for v3 edit and character edit",
        reference_image_urls:
          "Required for character operations (1 image); optional 0-4 for v4.6 edit",
        image_size:
          "Optional: presets, auto for v4.6, or {width, height} for v4.6",
        custom_image_size:
          "Optional for v4.6: {width, height}, 256-4096 multiples of 32",
        rendering_speed: "v3 and character: TURBO, BALANCED or QUALITY",
        style:
          "v3: AUTO, GENERAL, REALISTIC, DESIGN; character: AUTO, REALISTIC, FICTION",
        expand_prompt: "v3 and character boolean, default true",
        enable_prompt_expansion: "v4.6 generate only boolean, default true",
        num_images: "Optional string 1-4, default 1",
        seed: "Optional integer 0-2147483647",
        negative_prompt: "Optional, max 5000 characters (500 character remix)",
        strength:
          "Optional remix strength: 0.01-1 for v3, 0.1-1 for character remix",
        image_urls: "Style references for character remix only",
        reference_mask_urls: "Mask URL for character remix only",
        nsfw_checker: "Optional boolean",
        callBackUrl: "Optional callback URL",
      });
    }
  },
};
