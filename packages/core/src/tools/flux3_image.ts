import { Flux3ImageSchema } from "../schemas/image-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const flux3ImageTool: ToolDef<typeof Flux3ImageSchema> = {
  name: "flux3_image",
  description:
    "Generate and edit images with FLUX 3 Klein. image_urls selects the edit model; supports custom width/height, 1K-4K, PNG/JPEG/WebP and up to 4 images",
  category: "image",
  schema: Flux3ImageSchema,
  async run(args, ctx) {
    try {
      const request = Flux3ImageSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const isEdit =
        request.image_urls !== undefined && request.image_urls.length > 0;
      const model = isEdit
        ? "flux-3/klein-edit-image"
        : "flux-3/klein-text-to-image";
      const aspectRatio = request.aspect_ratio ?? (isEdit ? "auto" : "1:1");
      const resolution = request.resolution ?? "1K";
      const outputFormat = request.output_format ?? "png";
      const numImages = request.num_images ?? 1;
      const enhancePrompt = request.enhance_prompt ?? true;
      const input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        aspect_ratio: aspectRatio,
        resolution,
        width: request.width,
        height: request.height,
        output_format: outputFormat,
        num_images: numImages,
        seed: request.seed,
        enhance_prompt: enhancePrompt,
        nsfw_checker: request.nsfw_checker,
      });
      return await submitJobTask(ctx, {
        apiType: "flux3-image",
        model,
        input,
        callBackUrl,
        message: `FLUX 3 Klein ${isEdit ? "edit" : "text-to-image"} task created successfully`,
        parameters: {
          model,
          prompt: request.prompt,
          aspect_ratio: aspectRatio,
          resolution,
          width: request.width,
          height: request.height,
          output_format: outputFormat,
          num_images: numImages,
          enhance_prompt: enhancePrompt,
        },
      });
    } catch (error) {
      return ctx.formatError("flux3_image", error, {
        prompt: "Required: text prompt or edit instruction, 1-5000 characters",
        image_urls:
          "Optional: 1-10 image URLs for edit mode (model flux-3/klein-edit-image)",
        aspect_ratio:
          "Optional: 1:1, 4:3, 3:4, 3:2, 2:3, 16:9, 9:16, 21:9, 9:21; auto only with image_urls",
        resolution: "Optional: 1K (default), 2K or 4K",
        width: "Optional with height: 256-4096, ratio between 1:2.5 and 2.5:1",
        height: "Optional with width: 256-4096",
        output_format: "Optional: png (default), jpeg or webp",
        num_images: "Optional: 1-4, default 1",
        seed: "Optional: 0-2147483647",
        enhance_prompt: "Optional boolean, default true",
        nsfw_checker: "Optional boolean, default false",
        callBackUrl: "Optional callback URL",
      });
    }
  },
};
