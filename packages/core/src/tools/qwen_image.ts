import { QwenImageSchema } from "../types.js";
import type { ToolDef } from "./types.js";

export const qwenImageTool: ToolDef<typeof QwenImageSchema> = {
  name: "qwen_image",
  description:
    "Generate and edit images with Qwen3 / Qwen3 Pro, Qwen Image 3.5, or Qwen Image 2.1. image_urls selects editing. Qwen3 and 3.5 accept up to 10 references on 3.5; 2.1 adds masks and transparency.",
  category: "image",
  schema: QwenImageSchema,
  async run(args, ctx) {
    try {
      const request = QwenImageSchema.parse(args);
      request.callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const response = await ctx.client.generateQwenImage(request);
      if (response.code !== 200 || !response.data?.taskId)
        throw new Error(response.msg || "Failed to create Qwen3 task");
      await ctx.db.createTask({
        task_id: response.data.taskId,
        api_type: "qwen-image",
        status: "pending",
      });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                task_id: response.data.taskId,
                message: `${request.model ?? "qwen3"} ${request.image_urls?.length ? "Image-to-Image" : "Text-to-Image"} task created successfully`,
                parameters: {
                  model: request.model,
                  image_size: request.image_size,
                  resolution: request.resolution,
                  output_format: request.output_format,
                },
                next_steps: [
                  "Use get_task_status or wait_for_task with this task_id",
                ],
              },
              null,
              2,
            ),
          },
        ],
      };
    } catch (error) {
      return ctx.formatError("qwen_image", error, {
        model:
          "qwen3 (default), qwen3-pro, qwen3-5 (Qwen Image 3.5), or qwen2-1 (Qwen Image 2.1)",
        prompt: "Required: positive prompt, up to 5000 characters",
        image_urls:
          "Optional: 1-3 image URLs on qwen3/qwen3-pro, up to 10 on qwen3-5 and qwen2-1",
        image_size:
          "Supported aspect ratio, default 16:9; qwen3-5 adds auto, qwen2-1 adds 9:21 and auto",
        resolution: "1K (default) or 2K",
        n: "Qwen Image 3.5 only: 1-6 images",
        mask_url: "Qwen Image 2.1 only: inpainting mask URL",
      });
    }
  },
};
