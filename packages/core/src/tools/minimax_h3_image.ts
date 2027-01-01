import { MiniMaxH3ImageSchema } from "../schemas/image-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const minimaxH3ImageTool: ToolDef<typeof MiniMaxH3ImageSchema> = {
  name: "minimax_h3_image",
  description:
    "Generate and edit images with MiniMax H3. image_urls selects minimax-h3/image-edit; supports aspect ratios, 1K-4K tiers, custom width/height, prompt expansion and PNG/JPEG",
  category: "image",
  schema: MiniMaxH3ImageSchema,
  async run(args, ctx) {
    try {
      const request = MiniMaxH3ImageSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const isEdit =
        request.image_urls !== undefined && request.image_urls.length > 0;
      const model = isEdit
        ? "minimax-h3/image-edit"
        : "minimax-h3/text-to-image";
      const customSize =
        request.width !== undefined && request.height !== undefined;
      const expandPrompt = request.expand_prompt ?? true;
      const outputFormat = request.output_format ?? "png";
      const input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        aspect_ratio: customSize ? undefined : (request.aspect_ratio ?? "auto"),
        resolution: customSize ? undefined : (request.resolution ?? "2K"),
        width: request.width,
        height: request.height,
        expand_prompt: expandPrompt,
        output_format: outputFormat,
        seed: request.seed,
      });
      return await submitJobTask(ctx, {
        apiType: "minimax-h3-image",
        model,
        input,
        callBackUrl,
        message: `MiniMax H3 ${isEdit ? "image edit" : "text-to-image"} task created successfully`,
        parameters: {
          model,
          prompt: request.prompt,
          ...(customSize
            ? { width: request.width, height: request.height }
            : {
                aspect_ratio: request.aspect_ratio ?? "auto",
                resolution: request.resolution ?? "2K",
              }),
          expand_prompt: expandPrompt,
          output_format: outputFormat,
        },
      });
    } catch (error) {
      return ctx.formatError("minimax_h3_image", error, {
        prompt: "Required: text prompt or edit instruction, 1-5000 characters",
        image_urls:
          "Optional: 1-16 image URLs; present routes to minimax-h3/image-edit",
        aspect_ratio:
          "Optional: auto (default), 1:1, 5:4, 4:3, 3:2, 16:9, 21:9, 4:5, 3:4, 2:3, 9:16; not with width/height",
        resolution: "Optional: 1K, 2K (default) or 4K; not with width/height",
        width:
          "Optional with height: 1-8192, total pixels 655,360-20,000,000, ratio 1:3 to 3:1",
        height: "Optional with width: 1-8192",
        expand_prompt: "Optional boolean, default true",
        output_format: "Optional: png (default) or jpeg",
        seed: "Optional: 0-2147483647",
        callBackUrl: "Optional callback URL",
      });
    }
  },
};
