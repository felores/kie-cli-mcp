import { NemotronTranscribeSchema } from "../schemas/audio-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

const NEMOTRON_MODEL = "nvidia/nemotron-3-5-transcribe";

export const nemotronTranscribeTool: ToolDef<typeof NemotronTranscribeSchema> =
  {
    name: "nemotron_transcribe",
    description:
      "Transcribe or translate audio and video speech with Nemotron 3.5 Transcribe, with optional word timestamps and speaker labels.",
    category: "audio",
    schema: NemotronTranscribeSchema,
    async run(args, ctx) {
      try {
        const request = NemotronTranscribeSchema.parse(args);
        const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
        const input = compactInput({
          audio_url: request.audio_url,
          timestamps: request.timestamps,
          target_language: request.target_language,
        });

        return await submitJobTask(ctx, {
          apiType: "nemotron-transcribe",
          model: NEMOTRON_MODEL,
          input,
          callBackUrl,
          message: "Nemotron 3.5 Transcribe task created successfully",
          parameters: {
            model: NEMOTRON_MODEL,
            timestamps: request.timestamps ?? false,
            target_language: request.target_language,
            callBackUrl,
          },
        });
      } catch (error) {
        return ctx.formatError("nemotron_transcribe", error, {
          audio_url:
            "Required: public audio or video URL (MP3, WAV, M4A/AAC, FLAC, OGG/Opus, WEBM, MP4, MOV; max 60 minutes and 200 MB)",
          timestamps:
            "Optional: true for word timestamps and speaker labels; mutually exclusive with target_language",
          target_language:
            "Optional: translate into this language code; mutually exclusive with timestamps",
        });
      }
    },
  };
