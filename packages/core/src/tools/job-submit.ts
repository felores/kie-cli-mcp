import type { TaskRecord } from "../types.js";
import type { ToolContext, ToolResult } from "./types.js";

export interface JobTaskSubmission {
  apiType: string;
  model: string;
  input: Record<string, unknown>;
  callBackUrl?: string;
  message: string;
  parameters?: Record<string, unknown>;
}

/** Removes undefined values so only provided inputs reach Kie.ai. */
export function compactInput(
  input: Record<string, unknown>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined),
  );
}

export function jobTaskResponse(value: Record<string, unknown>): ToolResult {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(value, null, 2),
      },
    ],
  };
}

/**
 * Shared submission path for model tools that use `/jobs/createTask` with a
 * model ID and an input object. Persists the task and returns the standard
 * creation envelope.
 */
export async function submitJobTask(
  ctx: ToolContext,
  submission: JobTaskSubmission,
): Promise<ToolResult> {
  const response = await ctx.client.createMediaJob(
    submission.model,
    submission.input,
    submission.callBackUrl,
  );
  if (response.code !== 200 || !response.data?.taskId) {
    throw new Error(
      response.msg || `Failed to create ${submission.model} task`,
    );
  }
  const taskId = response.data.taskId;
  await ctx.db.createTask({
    task_id: taskId,
    api_type: submission.apiType as TaskRecord["api_type"],
    status: "pending",
  });
  return jobTaskResponse({
    success: true,
    task_id: taskId,
    message: submission.message,
    ...(submission.parameters ? { parameters: submission.parameters } : {}),
    next_steps: [
      `Use get_task_status or wait_for_task with task_id: ${taskId}`,
      'Results will be available when status is "completed"',
    ],
  });
}
