import { Veo3Get1080pVideoSchema } from "../types.js";
import type { ToolContext, ToolDef, ToolResult } from "./types.js";

export const veo3Get1080pVideoTool: ToolDef<typeof Veo3Get1080pVideoSchema> = {
  name: "veo3_get_1080p_video",
  description:
    "Request a 1080P upgrade task for a completed Veo 3.1 video. Returns a new task_id to poll.",
  category: "video",
  schema: Veo3Get1080pVideoSchema,
  async run(args, ctx: ToolContext): Promise<ToolResult> {
    try {
      const request = Veo3Get1080pVideoSchema.parse(args);
      request.callBackUrl = ctx.getCallbackUrl(request.callBackUrl);

      const response = await ctx.client.upgradeVeo1080pVideo(request);
      if (response.code !== 200 || !response.data?.taskId) {
        throw new Error(
          response.msg || "Failed to create Veo 1080P upgrade task",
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
                message: "Veo 1080P upgrade task created successfully",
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
      return ctx.formatError("veo3_get_1080p_video", error, {
        task_id: "Required: completed Veo 3.1 task ID",
        index: "Optional: video index",
      });
    }
  },
};
