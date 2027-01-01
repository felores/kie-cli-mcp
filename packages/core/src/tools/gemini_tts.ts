import { GeminiTtsSchema } from "../schemas/audio-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const geminiTtsTool: ToolDef<typeof GeminiTtsSchema> = {
  name: "gemini_tts",
  description:
    "Generate multi-speaker dialogue speech with Gemini 2.5 Pro, 3.1 Flash, 3.8 Flash, or 3.8 Flash Lite TTS.",
  category: "audio",
  schema: GeminiTtsSchema,
  async run(args, ctx) {
    try {
      const request = GeminiTtsSchema.parse(args);
      const model = request.model;
      const legacy =
        model === "google/gemini-2-5-pro-tts" ||
        model === "google/gemini-3-1-flash-tts";
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);

      const speakers = request.speakers.map((speaker) =>
        compactInput({
          speaker_id: speaker.speaker_id,
          voice_name: speaker.voice_name,
          ...(speaker.replica
            ? {
                replica: compactInput({
                  source_audio_url: speaker.replica.source_audio_url,
                  consent_audio_url: speaker.replica.consent_audio_url,
                }),
              }
            : {}),
          audio_profile: speaker.audio_profile,
          accent: speaker.accent,
          style: speaker.style,
          pace: speaker.pace,
        }),
      );
      const dialogue_turns = request.dialogue_turns.map((turn) =>
        compactInput({
          speaker_id: turn.speaker_id,
          text: turn.text,
          style: turn.style,
        }),
      );

      const input = compactInput({
        temperature: request.temperature,
        ...(legacy
          ? {
              scene: request.scene,
              sample_context: request.sample_context,
            }
          : { filler_words: request.filler_words }),
        speakers,
        dialogue_turns,
      });

      return await submitJobTask(ctx, {
        apiType: "gemini-tts",
        model,
        input,
        callBackUrl,
        message: `Gemini TTS (${model}) task created successfully`,
        parameters: {
          model,
          speaker_count: speakers.length,
          dialogue_turn_count: dialogue_turns.length,
          temperature: request.temperature,
          callBackUrl,
        },
      });
    } catch (error) {
      return ctx.formatError("gemini_tts", error, {
        model:
          "Optional: google/gemini-2-5-pro-tts, google/gemini-3-1-flash-tts, google/gemini-3-8-flash-tts (default), or google/gemini-3-8-flash-lite-tts",
        speakers:
          "Required: speaker objects with speaker_id in Speaker N format. Gemini 2.5/3.1 require voice_name and accent; Gemini 3.8 accepts voice_name or replica",
        dialogue_turns:
          "Required: turn objects with speaker_id and text (max 10000 chars); style is Gemini 3.8 only",
        temperature: "Optional: 0 to 2, default 1",
        scene: "Optional: Gemini 2.5 and 3.1 only",
        sample_context: "Optional: Gemini 2.5 and 3.1 only",
        filler_words: "Optional: Gemini 3.8 models only",
      });
    }
  },
};
