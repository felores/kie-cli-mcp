import { KlingImageSchema } from "../schemas/image-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const klingImageTool: ToolDef<typeof KlingImageSchema> = {
  name: "kling_image",
  description:
    "Generate images with Kling Image 4.0. skill routes to the long-image model (ecommerce/webpage); otherwise uses kling-4-0/image with reference images, elements, default or series mode",
  category: "image",
  schema: KlingImageSchema,
  async run(args, ctx) {
    try {
      const request = KlingImageSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const { skill } = request;
      if (skill !== undefined) {
        const resolution = request.resolution ?? "2k";
        const input = compactInput({
          skill,
          prompt: request.prompt,
          image_urls: request.image_urls,
          style_image: request.style_image,
          subject_image: request.subject_image,
          length:
            skill === "ecommerce" ? (request.length ?? "medium") : undefined,
          resolution,
        });
        return await submitJobTask(ctx, {
          apiType: "kling-image",
          model: "kling-4-0/long-image",
          input,
          callBackUrl,
          message: `Kling 4.0 long-image task created successfully (${skill})`,
          parameters: {
            model: "kling-4-0/long-image",
            skill,
            prompt: request.prompt,
            length:
              skill === "ecommerce" ? (request.length ?? "medium") : undefined,
            resolution,
          },
        });
      }
      const mode = request.mode ?? "default";
      const resolution = request.resolution ?? "2k";
      const aspectRatio = request.aspect_ratio ?? "auto";
      const count = request.count ?? (mode === "series" ? undefined : 1);
      const input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        elements: request.elements,
        mode,
        resolution,
        aspect_ratio: aspectRatio,
        count,
      });
      return await submitJobTask(ctx, {
        apiType: "kling-image",
        model: "kling-4-0/image",
        input,
        callBackUrl,
        message: `Kling 4.0 image task created successfully (${mode})`,
        parameters: {
          model: "kling-4-0/image",
          prompt: request.prompt,
          mode,
          resolution,
          aspect_ratio: aspectRatio,
          count,
        },
      });
    } catch (error) {
      return ctx.formatError("kling_image", error, {
        prompt: "Required: text prompt, max 20000 characters",
        skill:
          "Optional: ecommerce or webpage; present routes to kling-4-0/long-image",
        image_urls:
          "Long-image ecommerce: 1-3 required; webpage: not allowed; kling-4-0/image: up to 10",
        style_image: "Optional with skill webpage",
        subject_image: "Optional with skill webpage",
        length: "Ecommerce long-image: short, medium (default) or long",
        elements:
          "Optional for kling-4-0/image: up to 10 objects with name and 2-4 image_urls; total with image_urls max 10",
        mode: "Optional for kling-4-0/image: default or series",
        resolution:
          "Long-image: 1k or 2k; kling-4-0/image: 2k (default), 4k or 8k",
        aspect_ratio: "Optional for kling-4-0/image, default auto",
        count:
          "Optional for kling-4-0/image: default mode 1-9 (default 1); series mode required 2-10",
        callBackUrl: "Optional callback URL",
      });
    }
  },
};
