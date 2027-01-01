import type { z } from "zod";
import {
  SUNO_MUSIC_API_MODEL_IDS,
  SUNO_MUSIC_API_SYNC_OPERATIONS,
  SunoMusicApiSchema,
} from "../schemas/audio-new.js";
import { compactInput, jobTaskResponse, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

type SunoMusicApiRequest = z.infer<typeof SunoMusicApiSchema>;

function buildSunoInput(request: SunoMusicApiRequest): Record<string, unknown> {
  switch (request.operation) {
    case "extend":
      return compactInput({
        audio_id: request.audio_id,
        prompt: request.prompt,
        lyrics: request.lyrics,
        style: request.style,
        title: request.title,
        continue_at: request.continue_at,
        model: request.model,
        negative_tags: request.negative_tags,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        variety: request.variety ?? 1,
        persona_id: request.persona_id,
        persona_model: request.persona_model,
        instrumental: request.instrumental ?? false,
        max_mode: request.max_mode ?? false,
      });
    case "upload-and-extend-audio":
      return compactInput({
        upload_url: request.upload_url,
        instrumental: request.instrumental ?? false,
        prompt: request.prompt,
        lyrics: request.lyrics,
        style: request.style,
        title: request.title,
        continue_at: request.continue_at,
        model: request.model,
        negative_tags: request.negative_tags,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        variety: request.variety ?? 1,
        persona_id: request.persona_id,
        persona_model: request.persona_model,
        max_mode: request.max_mode ?? false,
      });
    case "cover-generate":
      return compactInput({ task_id: request.task_id });
    case "upload-and-cover-audio":
      return compactInput({
        upload_url: request.upload_url,
        task_id: request.task_id,
        audio_id: request.audio_id,
        prompt: request.prompt,
        lyrics: request.lyrics,
        style: request.style,
        title: request.title,
        instrumental: request.instrumental,
        model: request.model,
        negative_tags: request.negative_tags,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        persona_id: request.persona_id,
        persona_model: request.persona_model,
        duration: request.duration,
        variety: request.variety ?? 1,
        max_mode: request.max_mode ?? false,
      });
    case "add-vocals":
      return compactInput({
        upload_url: request.upload_url,
        prompt: request.prompt,
        lyrics: request.lyrics,
        model: request.model ?? "V6",
        title: request.title,
        negative_tags: request.negative_tags,
        style: request.style,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        variety: request.variety ?? 1,
        max_mode: request.max_mode ?? false,
      });
    case "add-instrumental":
      return compactInput({
        upload_url: request.upload_url,
        model: request.model ?? "V6",
        title: request.title,
        negative_tags: request.negative_tags,
        tags: request.tags,
        lyrics: request.lyrics,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        variety: request.variety ?? 1,
        max_mode: request.max_mode ?? false,
      });
    case "replace-section":
      return compactInput({
        prompt: request.prompt,
        lyrics: request.lyrics,
        tags: request.tags,
        title: request.title,
        negative_tags: request.negative_tags,
        infill_start_s: request.infill_start_s,
        infill_end_s: request.infill_end_s,
        full_lyrics: request.full_lyrics,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        variety: request.variety ?? 1,
        persona_id: request.persona_id,
        persona_model: request.persona_model ?? "style_persona",
        max_mode: request.max_mode ?? false,
        task_id: request.task_id,
        audio_id: request.audio_id,
        upload_url: request.upload_url,
        model: request.model,
      });
    case "separate-vocals":
      return compactInput({
        type: request.type ?? "separate_vocal",
        stem_name: request.stem_name,
        task_id: request.task_id,
        audio_id: request.audio_id,
        audio_url: request.audio_url,
      });
    case "remove-fx":
      return compactInput({
        task_id: request.task_id,
        audio_id: request.audio_id,
        audio_url: request.audio_url,
      });
    case "convert-to-wav-format":
      return compactInput({
        task_id: request.task_id,
        audio_id: request.audio_id,
      });
    case "get-timestamped-lyrics":
      return compactInput({
        task_id: request.task_id,
        audio_id: request.audio_id,
      });
    case "generate-lyrics":
      return compactInput({ prompt: request.prompt });
    case "generate-midi-from-audio":
      return compactInput({
        task_id: request.task_id,
        audio_id: request.audio_id,
      });
    case "create-music-video":
      return compactInput({
        task_id: request.task_id,
        audio_id: request.audio_id,
        author: request.author,
        domain_name: request.domain_name,
      });
    case "boost-music-style":
      return compactInput({ content: request.content });
    case "generate-sounds":
      return compactInput({
        prompt: request.prompt,
        model: request.model,
        sound_loop: request.sound_loop ?? false,
        sound_tempo: request.sound_tempo,
        sound_key: request.sound_key ?? "Any",
        grab_lyrics: request.grab_lyrics ?? false,
      });
    case "generate-speech":
      return compactInput({
        customMode: request.customMode,
        model: request.model ?? "V6_MINI",
        prompt: request.prompt,
        script: request.script,
        tone: request.tone,
        variety: request.variety,
        vocalGender: request.vocalGender,
        backgroundMusic: request.backgroundMusic,
      });
    case "generate-mashup":
      return compactInput({
        upload_url_list: request.upload_url_list,
        prompt: request.prompt,
        lyrics: request.lyrics,
        style: request.style,
        title: request.title,
        model: request.model,
        vocal_gender: request.vocal_gender,
        style_weight: request.style_weight,
        weirdness_constraint: request.weirdness_constraint,
        audio_weight: request.audio_weight,
        duration: request.duration ?? 20,
        variety: request.variety ?? 1,
        persona_id: request.persona_id,
        persona_model: request.persona_model ?? "style_persona",
        max_mode: request.max_mode ?? false,
      });
    case "generate-persona":
      return compactInput({
        task_id: request.task_id,
        audio_id: request.audio_id,
        name: request.name,
        description: request.description,
        vocal_start: request.vocal_start ?? 0,
        vocal_end: request.vocal_end ?? 30,
        style: request.style,
      });
    case "validation-phrase":
      return compactInput({
        voice_url: request.voice_url,
        vocal_start_s: request.vocal_start_s,
        vocal_end_s: request.vocal_end_s,
        language: request.language,
      });
    case "regenerate-phrase":
      return compactInput({ task_id: request.task_id });
    case "create-voice":
      return compactInput({
        task_id: request.task_id,
        verify_url: request.verify_url,
        voice_name: request.voice_name,
        description: request.description,
        style: request.style,
        singer_skill_level: request.singer_skill_level ?? "beginner",
      });
    case "check-voice":
      return compactInput({ task_id: request.task_id });
  }
}

export const sunoMusicApiTool: ToolDef<typeof SunoMusicApiSchema> = {
  name: "suno_music_api",
  description:
    "Run Suno Music API operations other than generate: extend, cover, add vocals or instruments, replace sections, separate stems, remove FX, convert WAV, lyrics, MIDI, music video, sounds, speech, mashup, persona, and custom voice flows.",
  category: "audio",
  schema: SunoMusicApiSchema,
  async run(args, ctx) {
    try {
      const request = SunoMusicApiSchema.parse(args);
      const operation = request.operation;
      const model = SUNO_MUSIC_API_MODEL_IDS[operation];
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const input = buildSunoInput(request);

      if (SUNO_MUSIC_API_SYNC_OPERATIONS.includes(operation)) {
        const response = await ctx.client.createMediaJob(
          model,
          input,
          callBackUrl,
        );
        if (response.code !== 200) {
          throw new Error(
            response.msg || `Failed to run Suno ${operation} operation`,
          );
        }
        const providerData = response.data as unknown as
          | Record<string, unknown>
          | undefined;
        if (
          operation === "get-timestamped-lyrics" &&
          providerData?.code !== undefined &&
          providerData.code !== 200
        ) {
          throw new Error(
            String(
              providerData.msg ||
                response.msg ||
                "Failed to retrieve timestamped lyrics",
            ),
          );
        }
        return jobTaskResponse({
          success: true,
          operation,
          model,
          ...(providerData ?? {}),
          ...(providerData ? { data: providerData } : {}),
          message:
            operation === "check-voice"
              ? "Voice availability checked successfully"
              : "Timestamped lyrics retrieved successfully",
        });
      }

      return await submitJobTask(ctx, {
        apiType: "suno-music-api",
        model,
        input,
        callBackUrl,
        message: `Suno Music API ${operation} task created successfully`,
        parameters: {
          operation,
          model,
          callBackUrl,
        },
      });
    } catch (error) {
      return ctx.formatError("suno_music_api", error, {
        operation:
          "Required: extend, upload-and-extend-audio, cover-generate, upload-and-cover-audio, add-vocals, add-instrumental, replace-section, separate-vocals, remove-fx, convert-to-wav-format, get-timestamped-lyrics, generate-lyrics, generate-midi-from-audio, create-music-video, boost-music-style, generate-sounds, generate-speech, generate-mashup, generate-persona, validation-phrase, regenerate-phrase, create-voice, or check-voice",
        task_id:
          "Required for cover-generate, convert-to-wav-format, get-timestamped-lyrics, generate-midi-from-audio, create-music-video, regenerate-phrase, create-voice, check-voice, and task-based replace-section, separate-vocals, remove-fx, and generate-persona",
        audio_id: "Required with task_id for audio track or stem operations",
        prompt:
          "Required for generate-lyrics, boost-music-style uses content, generate-sounds requires prompt, and replace-section requires prompt and full_lyrics",
        model:
          "Music model version for extend, upload-and-extend-audio, upload-and-cover-audio, add-vocals, add-instrumental, generate-sounds, and generate-mashup: V6, V6_MINI, V6_WILD, V6_1, or V6_1_WILD",
        callBackUrl:
          "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
      });
    }
  },
};
