import { NsfwModerationSchema } from "../schemas/utility-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const nsfwModerationTool: ToolDef<typeof NsfwModerationSchema> = {
  name: "nsfw_moderation",
  description:
    "Check text, one image, or both for sexual content with KIE NSFW Moderation at the adult, social or strict scene; resultObject.suggestion returns pass or block",
  category: "utility",
  schema: NsfwModerationSchema,
  async run(args, ctx) {
    try {
      const request = NsfwModerationSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const input = compactInput({
        text: request.text,
        image_url: request.image_url,
        scene: request.scene,
      });

      return await submitJobTask(ctx, {
        apiType: "nsfw-moderation",
        model: "kie/nsfw-moderation",
        input,
        callBackUrl,
        message: "KIE NSFW Moderation task created successfully",
        parameters: {
          model: "kie/nsfw-moderation",
          scene: request.scene,
          ...(request.text !== undefined
            ? { text_length: request.text.length }
            : {}),
          ...(request.image_url !== undefined
            ? { image_url: request.image_url }
            : {}),
        },
      });
    } catch (error) {
      return ctx.formatError("nsfw_moderation", error, {
        text: "Optional (required without image_url): text to review, up to 12,000 characters",
        image_url:
          "Optional (required without text): publicly downloadable HTTP(S) URL of one image to review",
        scene:
          "Optional: adult, social (default) or strict. Sexual content involving minors is blocked in every scene.",
        callBackUrl:
          "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
      });
    }
  },
};
