import { z } from "zod";
import { NanoBananaImageSchema } from "../types.js";
import type { ToolContext, ToolDef, ToolResult } from "./types.js";

export const nanoBananaImageTool: ToolDef<typeof NanoBananaImageSchema> = {
  name: "nano_banana_image",
  description:
    "Generate and edit images with Nano Banana 2, 2 Lite, 2.1, 3, or Pro. Nano Banana 3 adds 8K, masks, video references, and the layer-decomposition, segment, and upscale operations.",
  category: "image",
  schema: NanoBananaImageSchema,
  async run(args, ctx: ToolContext): Promise<ToolResult> {
    try {
      const request = NanoBananaImageSchema.parse(args);

      const response = await ctx.client.generateNanoBananaImage(request);

      const operation = request.operation ?? "generate";
      const isEdit = !!request.image_input && request.image_input.length > 0;
      const apiType =
        operation !== "generate"
          ? "nano-banana-image"
          : isEdit
            ? "nano-banana-edit"
            : "nano-banana-image";
      const modeDescription =
        operation !== "generate" ? operation : isEdit ? "edit" : "generate";

      if (response.code === 200 && response.data?.taskId) {
        await ctx.db.createTask({
          task_id: response.data.taskId,
          api_type: apiType as any,
          status: "pending",
          result_url: response.data.imageUrl,
        });
      } else {
        throw new Error(
          response.msg || "Failed to create Nano Banana image task",
        );
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                response: response,
                mode: modeDescription,
                message: `${operation === "generate" ? (request.model ?? "nano-banana-2") : "Nano Banana 3"} image ${modeDescription} initiated`,
              },
              null,
              2,
            ),
          },
        ],
      };
    } catch (error) {
      return ctx.formatError("nano_banana_image", error, {
        prompt:
          "Required for generate/edit modes: text description (max 5000 chars)",
        model:
          'Optional: "nano-banana-2" (default), "nano-banana-2-lite", "nano-banana-2-1", "nano-banana-3", or "nano-banana-pro"',
        operation:
          'Optional: "generate" (default), "layer-decomposition", "segment", or "upscale"',
        image_input:
          "Optional for edit mode: up to 14 reference URLs (10 on 2 Lite and 2.1, 8 on Pro)",
        image_url:
          "Required for layer-decomposition, segment, and upscale operations",
        output_format:
          'Optional: "png" (default), "jpg", "jpeg", "auto", or "webp" (auto and webp are Nano Banana 3 only)',
        aspect_ratio: 'Optional: aspect ratio like "16:9", "1:1", "auto", etc.',
        resolution:
          'Optional: "1K", "2K", "4K", or "8K" (8K is Nano Banana 3 only; upscale accepts 2K-8K)',
        google_search:
          "Optional: enable Google Search grounding (Nano Banana 2 and 2 Lite)",
      });
    }
  },
};
