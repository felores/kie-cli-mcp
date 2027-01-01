import { z } from "zod";
import { ElevenLabsTTSSchema } from "../types.js";
import type { ToolContext, ToolDef, ToolResult } from "./types.js";

export const elevenlabsTtsTool: ToolDef<typeof ElevenLabsTTSSchema> = {
  name: "elevenlabs_tts",
  description:
    "Generate speech with ElevenLabs TTS: Turbo 2.5 (default), Multilingual v2, V4, V4 Turbo with multi-speaker dialogue and audio effects, or V3 text-to-dialogue",
  category: "audio",
  schema: ElevenLabsTTSSchema,
  async run(args, ctx: ToolContext): Promise<ToolResult> {
    try {
      const request = ElevenLabsTTSSchema.parse(args);

      // Use intelligent callback URL fallback
      request.callBackUrl = ctx.getCallbackUrl(request.callBackUrl);

      const response = await ctx.client.generateElevenLabsTTS(request);

      if (response.code === 200 && response.data?.taskId) {
        // Store task in database
        await ctx.db.createTask({
          task_id: response.data.taskId,
          api_type: "elevenlabs-tts",
          status: "pending",
        });

        const modelLabel: Record<string, string> = {
          turbo: "Turbo 2.5",
          multilingual: "Multilingual v2",
          v4: "V4",
          "v4-turbo": "V4 Turbo",
          "v3-dialogue": "V3 Dialogue",
        };
        const model = modelLabel[request.model ?? "turbo"] ?? "Turbo 2.5";
        const textPreview = request.text
          ? request.text.substring(0, 100) +
            (request.text.length > 100 ? "..." : "")
          : `${request.dialogue?.length ?? 0} dialogue segments`;

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  success: true,
                  task_id: response.data.taskId,
                  message: `ElevenLabs TTS (${model}) generation task created successfully`,
                  parameters: {
                    model: model,
                    text: textPreview,
                    voice: request.voice || "James",
                    ...(request.dialogue?.length
                      ? { dialogue_segments: request.dialogue.length }
                      : {}),
                    stability: request.stability ?? 0.5,
                    similarity_boost: request.similarity_boost ?? 0.75,
                    ...(request.audio_effects
                      ? { audio_effects: request.audio_effects }
                      : {}),
                    ...(request.model === "multilingual" && {
                      previous_text: request.previous_text || "None",
                      next_text: request.next_text || "None",
                    }),
                    ...(request.model === "turbo" && {
                      language_code: request.language_code || "None",
                    }),
                  },
                  next_steps: [
                    "Use get_task_status to check generation progress",
                    "Task completion will be sent to the provided callback URL",
                    request.model === "turbo"
                      ? "Turbo 2.5 generation is faster and supports language enforcement (15-60 seconds)"
                      : "Multilingual v2 generation supports context and continuity (30-120 seconds)",
                  ],
                },
                null,
                2,
              ),
            },
          ],
        };
      } else {
        throw new Error(response.msg || "Failed to create TTS generation task");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return ctx.formatError("elevenlabs_tts", error, {
          text: "Single-speaker text: required for turbo, multilingual, and V4 without dialogue (max 5000 on turbo/multilingual, 10000 on V4)",
          model:
            "Optional: turbo (default), multilingual, v4, v4-turbo, or v3-dialogue",
          dialogue:
            "Optional multi-speaker segments: array of { text, voice } with up to 3 different voices; v3-dialogue requires it (max 5000 chars combined) and V4 allows 10000",
          audio_effects:
            "V4 and V4 Turbo only: optional filter_preset_id, background_noise_id, environment_id, distance, send_level, pan",
          voice:
            "Optional: Kie.ai voice ID (default: James). The names Aria, Laura, Callum, Liam, and Brian are accepted as aliases.",
          stability: "Optional: Voice stability (0-1, default: 0.5)",
          similarity_boost: "Optional: Similarity boost (0-1, default: 0.75)",
          style: "Optional: Style exaggeration (0-1, default: 0)",
          speed: "Optional: Speech speed (0.7-1.2, default: 1.0)",
          timestamps: "Optional: Return word timestamps (default: false)",
          previous_text:
            "Optional: Previous text for continuity (multilingual model only, max 5000 chars)",
          next_text:
            "Optional: Next text for continuity (multilingual model only, max 5000 chars)",
          language_code:
            "Optional: ISO 639-1 language code for enforcement (turbo model only)",
          callBackUrl:
            "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL env var if not provided)",
        });
      }

      return ctx.formatError("elevenlabs_tts", error, {
        text: "Single-speaker text (or provide dialogue)",
        model:
          "Optional: turbo (default), multilingual, v4, v4-turbo, or v3-dialogue",
        voice: "Optional: Kie.ai voice ID (default: James)",
        callBackUrl: "Optional: URL for task completion notifications",
      });
    }
  },
};
