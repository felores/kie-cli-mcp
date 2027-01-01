import { Veo3ExtendVideoSchema } from "../types.js";
import type { ToolContext, ToolDef, ToolResult } from "./types.js";

export const veo3ExtendVideoTool: ToolDef<typeof Veo3ExtendVideoSchema> = {
  name: "veo3_extend_video",
  description:
    "Extend a completed Veo 3.1 video with a new prompt. Uses the lite tier; returns a new task_id to poll.",
  category: "video",
  schema: Veo3ExtendVideoSchema,
  async run(args, ctx: ToolContext): Promise<ToolResult> {
    try {
      const request = Veo3ExtendVideoSchema.parse(args);
      request.callBackUrl = ctx.getCallbackUrl(request.callBackUrl);

      const response = await ctx.client.extendVeo3Video(request);
      if (response.code !== 200 || !response.data?.taskId) {
        throw new Error(
          response.msg || "Failed to create Veo 3.1 extension task",
        );
      }
      await ctx.db.createTask({
        task_id: response.data.taskId,
        api_type: "veo-3-1",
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
                source_task_id: request.task_id,
                message: "Veo 3.1 extension task created successfully",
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
      return ctx.formatError("veo3_extend_video", error, {
        task_id: "Required: task ID of a successful Veo 3.1 generation task",
        prompt: "Required: prompt describing how the video continues",
        model: 'Optional: "lite" (only tier available)',
        seeds: "Optional: seed, 10000-99999",
        watermark: "Optional: watermark text",
      });
    }
  },
};
