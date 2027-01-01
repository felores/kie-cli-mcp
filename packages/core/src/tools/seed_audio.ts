import { resolveSeedAudioMode, SeedAudioSchema } from "../schemas/audio-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

const SEED_AUDIO_MODELS = {
  "text-to-audio": "bytedance/seed-audio-1-5-text-to-audio",
  "video-to-audio": "bytedance/seed-audio-1-5-video-to-audio",
  "video-dubbing": "bytedance/seed-audio-1-5-video-dubbing",
  "audio-separation": "bytedance/seed-audio-1-5-audio-separation",
} as const;

export const seedAudioTool: ToolDef<typeof SeedAudioSchema> = {
  name: "seed_audio",
  description:
    "Generate speech, sound effects, and music with Seed Audio 1.5 for text-to-audio, video-to-audio, video-dubbing, and audio-separation.",
  category: "audio",
  schema: SeedAudioSchema,
  async run(args, ctx) {
    try {
      const request = SeedAudioSchema.parse(args);
      const mode = resolveSeedAudioMode(request);
      const model = SEED_AUDIO_MODELS[mode];
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);

      const input =
        mode === "text-to-audio"
          ? compactInput({
              prompt: request.prompt,
              reference_audio_urls: request.reference_audio_urls,
              reference_image_url: request.reference_image_url,
              output_format: request.output_format,
            })
          : mode === "video-to-audio"
            ? compactInput({
                prompt: request.prompt,
                video_url: request.video_url,
                reference_audio_urls: request.reference_audio_urls,
                output_format: request.output_format,
              })
            : mode === "video-dubbing"
              ? compactInput({
                  video_url: request.video_url,
                  target_language: request.target_language,
                  output_format: request.output_format,
                })
              : compactInput({
                  audio_url: request.audio_url,
                  output_format: request.output_format,
                });

      return await submitJobTask(ctx, {
        apiType: "seed-audio",
        model,
        input,
        callBackUrl,
        message: `Seed Audio 1.5 ${mode} task created successfully`,
        parameters: {
          operation: mode,
          model,
          output_format: request.output_format,
          callBackUrl,
        },
      });
    } catch (error) {
      return ctx.formatError("seed_audio", error, {
        prompt:
          "Required for text-to-audio and video-to-audio: exact words to speak in quotes, max 10000 chars",
        video_url:
          "Required for video-to-audio and video-dubbing: MP4 or MOV URL",
        target_language:
          "Required for video-dubbing: target language code such as es-MX",
        audio_url:
          "Required for audio-separation: MP3 or WAV URL, without prompt",
        reference_audio_urls:
          "Optional: up to 6 reference voice URLs for text-to-audio or video-to-audio",
        reference_image_url:
          "Optional: one reference image URL for text-to-audio only",
        output_format: "Optional: mp3 (default) or wav",
      });
    }
  },
};
