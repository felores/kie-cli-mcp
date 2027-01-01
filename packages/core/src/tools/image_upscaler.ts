import { ImageUpscalerSchema } from "../schemas/utility-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const imageUpscalerTool: ToolDef<typeof ImageUpscalerSchema> = {
  name: "image_upscaler",
  description:
    "Upscale images with Kie Image Upscaler (1x/2x/4x/8x, text-preserving) or Recraft Crisp Upscale (crisp resolution enhancement)",
  category: "image",
  schema: ImageUpscalerSchema,
  async run(args, ctx) {
    try {
      const request = ImageUpscalerSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const isRecraft = request.model === "recraft";
      const model = isRecraft ? "recraft/crisp-upscale" : "kie/image-upscale";
      const input = isRecraft
        ? compactInput({
            image: request.image_url,
            nsfw_checker: request.nsfw_checker,
          })
        : compactInput({
            image_url: request.image_url,
            upscale_factor: request.upscale_factor ?? "2",
          });

      return await submitJobTask(ctx, {
        apiType: "image-upscaler",
        model,
        input,
        callBackUrl,
        message: `${isRecraft ? "Recraft Crisp Upscale" : "Kie Image Upscaler"} task created successfully`,
        parameters: { model, ...input },
      });
    } catch (error) {
      return ctx.formatError("image_upscaler", error, {
        model: 'Optional: "kie" (default) or "recraft"',
        image_url:
          "Required: publicly downloadable image URL (Kie: JPG, PNG, WEBP or GIF first frame up to 20 MB; Recraft: JPG, PNG or WEBP up to 10 MB)",
        upscale_factor:
          'Kie only: "1", "2" (default), "4" or "8". Omit for model "recraft".',
        nsfw_checker:
          'Recraft only: optional boolean NSFW filter setting. Omit for model "kie".',
        callBackUrl:
          "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
      });
    }
  },
};
