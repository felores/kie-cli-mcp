import { MuseImageSchema } from "../schemas/image-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const museImageTool: ToolDef<typeof MuseImageSchema> = {
  name: "muse_image",
  description:
    "Generate, edit or combine images with Muse Image 2.0. Sends one of prompt, prompt with reference images, or up to 10 images referenced as @Image1; controls aspect ratio, resolution or exact WxH",
  category: "image",
  schema: MuseImageSchema,
  async run(args, ctx) {
    try {
      const request = MuseImageSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const hasImageSize = request.image_size !== undefined;
      const outputFormat = request.output_format ?? "webp";
      const aspectRatio = hasImageSize
        ? undefined
        : (request.aspect_ratio ?? "auto");
      const resolution = hasImageSize
        ? undefined
        : (request.resolution ?? "1K");
      const input = compactInput({
        prompt: request.prompt,
        images: request.images,
        image_size: request.image_size,
        aspect_ratio: aspectRatio,
        resolution,
        output_format: outputFormat,
        nsfw_checker: request.nsfw_checker,
      });
      return await submitJobTask(ctx, {
        apiType: "muse-image",
        model: "muse/image-2-0",
        input,
        callBackUrl,
        message: "Muse Image 2.0 task created successfully",
        parameters: {
          model: "muse/image-2-0",
          prompt: request.prompt,
          ...(request.images ? { images: request.images } : {}),
          ...(hasImageSize
            ? { image_size: request.image_size }
            : { aspect_ratio: aspectRatio, resolution }),
          output_format: outputFormat,
        },
      });
    } catch (error) {
      return ctx.formatError("muse_image", error, {
        prompt: "Required: text prompt, 1-32000 characters",
        images: "Optional: 1-10 reference image URLs referenced as @Image1",
        aspect_ratio:
          "Optional: auto (default), 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, 1:4, 4:1",
        resolution: "Optional: 1K (default) or 2K",
        image_size:
          "Optional: exact WxH, total pixels 262,144-4,608,000, ratio 1:4 to 4:1",
        output_format: "Optional: webp (default), png or jpeg",
        nsfw_checker: "Optional boolean content filter flag",
        callBackUrl: "Optional callback URL",
      });
    }
  },
};
