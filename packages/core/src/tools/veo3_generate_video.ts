import { z } from "zod";
import { Veo3GenerateSchema } from "../types.js";
import type { ToolContext, ToolDef, ToolResult } from "./types.js";

export const veo3GenerateVideoTool: ToolDef<typeof Veo3GenerateSchema> = {
  name: "veo3_generate_video",
  description:
    "Generate videos with Google Veo 3.1 (model veo-3-1). Supports text-to-video, first/last frames, reference-to-video (1-3 images, 8s), veo3_lite tier, 720p/1080p/4k, and 4/6/8 second durations.",
  category: "video",
  schema: Veo3GenerateSchema,
  async run(args, ctx: ToolContext): Promise<ToolResult> {
    try {
      const request = Veo3GenerateSchema.parse(args);
      request.callBackUrl = ctx.getCallbackUrl(request.callBackUrl);

      const response = await ctx.client.generateVeo3Video(request);

      if (response.code === 200 && response.data?.taskId) {
        await ctx.db.createTask({
          task_id: response.data.taskId,
          api_type: "veo-3-1",
          status: "pending",
        });
      } else {
        throw new Error(response.msg || "Failed to create Veo 3.1 video task");
      }

      const generationType =
        request.generationType ??
        (request.imageUrls?.length === 3
          ? "REFERENCE_2_VIDEO"
          : request.imageUrls?.length
            ? "FIRST_AND_LAST_FRAMES_2_VIDEO"
            : "TEXT_2_VIDEO");

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                task_id: response.data?.taskId,
                message: "Veo 3.1 video generation task created successfully",
                parameters: {
                  model: request.model ?? "veo3_lite",
                  generation_type: generationType,
                  resolution: request.resolution ?? "720p",
                  duration: request.duration ?? 8,
                  aspect_ratio: request.aspectRatio ?? "16:9",
                },
                note: "Use get_task_status or wait_for_task to check progress",
              },
              null,
              2,
            ),
          },
        ],
      };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return ctx.formatError("veo3_generate_video", error, {
          prompt: "Required: video description (max 2000 chars)",
          imageUrls:
            "Optional: 1-2 images for first/last frames, or 1-3 reference images for REFERENCE_2_VIDEO (8 seconds only)",
          model: 'Optional: "veo3_lite" (only tier available since 2026-12-09)',
          generationType:
            'Optional: "TEXT_2_VIDEO", "FIRST_AND_LAST_FRAMES_2_VIDEO", or "REFERENCE_2_VIDEO"',
          aspectRatio: 'Optional: "16:9", "9:16", or "Auto"',
          resolution: 'Optional: "720p", "1080p", or "4k"',
          duration:
            "Optional: 4, 6, or 8 seconds (REFERENCE_2_VIDEO requires 8)",
          watermark: "Optional: watermark text (max 100 chars)",
          callBackUrl: "Optional: callback URL for notifications",
          enableTranslation: "Optional: translate the prompt to English",
        });
      }
      return ctx.formatError("veo3_generate_video", error, {
        prompt: "Required: video description (max 2000 chars)",
      });
    }
  },
};
