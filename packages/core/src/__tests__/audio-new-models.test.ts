import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { KieAiClient } from "../kie-ai-client.js";
import { geminiTtsTool } from "../tools/gemini_tts.js";
import { nemotronTranscribeTool } from "../tools/nemotron_transcribe.js";
import { seedAudioTool } from "../tools/seed_audio.js";
import { sunoMusicApiTool } from "../tools/suno_music_api.js";
import type { ToolContext, ToolDef } from "../tools/types.js";

const image = "https://example.com/image.png";
const audio = "https://example.com/audio.mp3";
const audioTwo = "https://example.com/audio-two.mp3";
const video = "https://example.com/video.mp4";
const callback = "https://example.com/callback";
const prompt = 'A narrator says: "Hello world."';

const tools = new Map<string, ToolDef>(
  [seedAudioTool, geminiTtsTool, nemotronTranscribeTool, sunoMusicApiTool].map(
    (tool) => [tool.name, tool as ToolDef],
  ),
);

let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-audio-new-"));
  ctx = {
    db: new TaskDatabase(join(directory, "tasks.db")),
    client: new KieAiClient({
      apiKey: "test-key",
      baseUrl: "https://provider.example/api/v1",
      timeout: 1000,
      callbackUrlFallback: callback,
    }),
    approvalContext: "test",
    getTool: (name) => tools.get(name),
    getCallbackUrl: (url) => url ?? callback,
    formatError: (_name, error) => ({
      isError: true,
      content: [
        {
          type: "text",
          text: JSON.stringify({ success: false, error: String(error) }),
        },
      ],
    }),
  };
});

afterEach(async () => {
  jest.restoreAllMocks();
  await ctx.db.close();
  rmSync(directory, { recursive: true, force: true });
});

interface RouteCase {
  tool: string;
  args: Record<string, unknown>;
  model: string;
  input: Record<string, unknown>;
  apiType: string;
}

const routes: RouteCase[] = [
  {
    tool: "seed_audio",
    args: {
      prompt,
      reference_image_url: image,
      output_format: "wav",
    },
    model: "bytedance/seed-audio-1-5-text-to-audio",
    apiType: "seed-audio",
    input: {
      prompt,
      reference_image_url: image,
      output_format: "wav",
    },
  },
  {
    tool: "seed_audio",
    args: {
      prompt,
      video_url: video,
      reference_audio_urls: [audio],
    },
    model: "bytedance/seed-audio-1-5-video-to-audio",
    apiType: "seed-audio",
    input: {
      prompt,
      video_url: video,
      reference_audio_urls: [audio],
      output_format: "mp3",
    },
  },
  {
    tool: "seed_audio",
    args: { video_url: video, target_language: "es-MX" },
    model: "bytedance/seed-audio-1-5-video-dubbing",
    apiType: "seed-audio",
    input: {
      video_url: video,
      target_language: "es-MX",
      output_format: "mp3",
    },
  },
  {
    tool: "seed_audio",
    args: { audio_url: audio },
    model: "bytedance/seed-audio-1-5-audio-separation",
    apiType: "seed-audio",
    input: { audio_url: audio, output_format: "mp3" },
  },
  {
    tool: "gemini_tts",
    args: {
      model: "google/gemini-2-5-pro-tts",
      speakers: [
        {
          speaker_id: "Speaker 1",
          voice_name: "Fenrir",
          accent: "British (RP)",
          style: "Deadpan",
          pace: "Natural",
          audio_profile: "A weary gatekeeper",
        },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Halt, traveler!" }],
      scene: "A crumbling dungeon",
      sample_context: "Fantasy RPG",
    },
    model: "google/gemini-2-5-pro-tts",
    apiType: "gemini-tts",
    input: {
      temperature: 1,
      scene: "A crumbling dungeon",
      sample_context: "Fantasy RPG",
      speakers: [
        {
          speaker_id: "Speaker 1",
          voice_name: "Fenrir",
          accent: "British (RP)",
          style: "Deadpan",
          pace: "Natural",
          audio_profile: "A weary gatekeeper",
        },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Halt, traveler!" }],
    },
  },
  {
    tool: "gemini_tts",
    args: {
      model: "google/gemini-3-1-flash-tts",
      speakers: [
        { speaker_id: "Speaker 1", voice_name: "Kore", accent: "Neutral" },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hello there." }],
      temperature: 0.8,
    },
    model: "google/gemini-3-1-flash-tts",
    apiType: "gemini-tts",
    input: {
      temperature: 0.8,
      speakers: [
        { speaker_id: "Speaker 1", voice_name: "Kore", accent: "Neutral" },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hello there." }],
    },
  },
  {
    tool: "gemini_tts",
    args: {
      speakers: [
        { speaker_id: "Speaker 1", voice_name: "Fola" },
        { speaker_id: "Speaker 2", voice_name: "Zephyr" },
      ],
      dialogue_turns: [
        { speaker_id: "Speaker 1", text: "Hello there.", style: "Dry" },
        { speaker_id: "Speaker 2", text: "Wait, did you hear that?" },
      ],
      filler_words: true,
    },
    model: "google/gemini-3-8-flash-tts",
    apiType: "gemini-tts",
    input: {
      temperature: 1,
      filler_words: true,
      speakers: [
        { speaker_id: "Speaker 1", voice_name: "Fola" },
        { speaker_id: "Speaker 2", voice_name: "Zephyr" },
      ],
      dialogue_turns: [
        { speaker_id: "Speaker 1", text: "Hello there.", style: "Dry" },
        { speaker_id: "Speaker 2", text: "Wait, did you hear that?" },
      ],
    },
  },
  {
    tool: "gemini_tts",
    args: {
      model: "google/gemini-3-8-flash-lite-tts",
      speakers: [
        {
          speaker_id: "Speaker 1",
          replica: {
            source_audio_url: audio,
            consent_audio_url: audioTwo,
          },
        },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Cloned line." }],
    },
    model: "google/gemini-3-8-flash-lite-tts",
    apiType: "gemini-tts",
    input: {
      temperature: 1,
      speakers: [
        {
          speaker_id: "Speaker 1",
          replica: {
            source_audio_url: audio,
            consent_audio_url: audioTwo,
          },
        },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Cloned line." }],
    },
  },
  {
    tool: "nemotron_transcribe",
    args: { audio_url: audio, timestamps: true },
    model: "nvidia/nemotron-3-5-transcribe",
    apiType: "nemotron-transcribe",
    input: { audio_url: audio, timestamps: true },
  },
  {
    tool: "nemotron_transcribe",
    args: { audio_url: audio, target_language: "en" },
    model: "nvidia/nemotron-3-5-transcribe",
    apiType: "nemotron-transcribe",
    input: { audio_url: audio, target_language: "en" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "extend",
      audio_id: "audio-1",
      model: "V6",
      prompt: "More relaxing piano",
      style: "Classical",
      title: "Extended Piano",
      continue_at: 60,
      vocal_gender: "m",
      style_weight: 0.65,
      variety: 2,
      max_mode: true,
    },
    model: "ai-music-api/extend",
    apiType: "suno-music-api",
    input: {
      audio_id: "audio-1",
      model: "V6",
      prompt: "More relaxing piano",
      style: "Classical",
      title: "Extended Piano",
      continue_at: 60,
      vocal_gender: "m",
      style_weight: 0.65,
      variety: 2,
      instrumental: false,
      max_mode: true,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "upload-and-extend-audio",
      upload_url: audio,
      model: "V6_1",
      instrumental: true,
      title: "Long Track",
    },
    model: "ai-music-api/upload-and-extend-audio",
    apiType: "suno-music-api",
    input: {
      upload_url: audio,
      model: "V6_1",
      title: "Long Track",
      instrumental: true,
      variety: 1,
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: { operation: "cover-generate", task_id: "task-9" },
    model: "ai-music-api/cover-generate",
    apiType: "suno-music-api",
    input: { task_id: "task-9" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "upload-and-cover-audio",
      upload_url: audio,
      instrumental: false,
      model: "V6",
      title: "Cover Song",
      lyrics: "Covered words",
    },
    model: "ai-music-api/upload-and-cover-audio",
    apiType: "suno-music-api",
    input: {
      upload_url: audio,
      instrumental: false,
      model: "V6",
      title: "Cover Song",
      lyrics: "Covered words",
      variety: 1,
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "add-vocals",
      upload_url: audio,
      title: "Song",
      negative_tags: "Heavy Metal",
      style: "Jazz",
      prompt: "Sing softly",
    },
    model: "ai-music-api/add-vocals",
    apiType: "suno-music-api",
    input: {
      upload_url: audio,
      title: "Song",
      negative_tags: "Heavy Metal",
      style: "Jazz",
      prompt: "Sing softly",
      model: "V6",
      variety: 1,
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "add-instrumental",
      upload_url: audio,
      title: "Instrumental",
      negative_tags: "Heavy Metal",
      tags: "piano, calm",
      lyrics: "Hum along",
    },
    model: "ai-music-api/add-instrumental",
    apiType: "suno-music-api",
    input: {
      upload_url: audio,
      title: "Instrumental",
      negative_tags: "Heavy Metal",
      tags: "piano, calm",
      lyrics: "Hum along",
      model: "V6",
      variety: 1,
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "replace-section",
      task_id: "task-1",
      audio_id: "audio-1",
      prompt: "New lyrics for section",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 10.5,
      infill_end_s: 22.75,
      full_lyrics: "[Verse]\nNew lyrics",
    },
    model: "ai-music-api/replace-section",
    apiType: "suno-music-api",
    input: {
      task_id: "task-1",
      audio_id: "audio-1",
      prompt: "New lyrics for section",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 10.5,
      infill_end_s: 22.75,
      full_lyrics: "[Verse]\nNew lyrics",
      variety: 1,
      persona_model: "style_persona",
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "replace-section",
      upload_url: audio,
      model: "V6_1",
      prompt: "New lyrics for section",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 0,
      infill_end_s: 12,
      full_lyrics: "[Verse]\nNew lyrics",
    },
    model: "ai-music-api/replace-section",
    apiType: "suno-music-api",
    input: {
      upload_url: audio,
      model: "V6_1",
      prompt: "New lyrics for section",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 0,
      infill_end_s: 12,
      full_lyrics: "[Verse]\nNew lyrics",
      variety: 1,
      persona_model: "style_persona",
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "separate-vocals",
      task_id: "task-1",
      audio_id: "audio-1",
      type: "split_stem_advanced",
      stem_name: "Piano",
    },
    model: "ai-music-api/separate-vocals",
    apiType: "suno-music-api",
    input: {
      task_id: "task-1",
      audio_id: "audio-1",
      type: "split_stem_advanced",
      stem_name: "Piano",
    },
  },
  {
    tool: "suno_music_api",
    args: { operation: "separate-vocals", audio_url: audio },
    model: "ai-music-api/separate-vocals",
    apiType: "suno-music-api",
    input: { audio_url: audio, type: "separate_vocal" },
  },
  {
    tool: "suno_music_api",
    args: { operation: "remove-fx", audio_url: audio },
    model: "ai-music-api/remove-fx",
    apiType: "suno-music-api",
    input: { audio_url: audio },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "convert-to-wav-format",
      task_id: "task-1",
      audio_id: "audio-1",
    },
    model: "ai-music-api/convert-to-wav-format",
    apiType: "suno-music-api",
    input: { task_id: "task-1", audio_id: "audio-1" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-lyrics",
      prompt: "A nostalgic song about childhood memories",
    },
    model: "ai-music-api/generate-lyrics",
    apiType: "suno-music-api",
    input: { prompt: "A nostalgic song about childhood memories" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-midi-from-audio",
      task_id: "task-1",
      audio_id: "audio-1",
    },
    model: "ai-music-api/generate-midi-from-audio",
    apiType: "suno-music-api",
    input: { task_id: "task-1", audio_id: "audio-1" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "create-music-video",
      task_id: "task-1",
      audio_id: "audio-1",
      author: "DJ Electronic",
      domain_name: "music.example.com",
    },
    model: "ai-music-api/create-music-video",
    apiType: "suno-music-api",
    input: {
      task_id: "task-1",
      audio_id: "audio-1",
      author: "DJ Electronic",
      domain_name: "music.example.com",
    },
  },
  {
    tool: "suno_music_api",
    args: { operation: "boost-music-style", content: "Pop, Mysterious" },
    model: "ai-music-api/boost-music-style",
    apiType: "suno-music-api",
    input: { content: "Pop, Mysterious" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-sounds",
      prompt: "rain on a tin roof",
      model: "V6",
      sound_loop: true,
      sound_tempo: 166,
      sound_key: "D#m",
      grab_lyrics: true,
    },
    model: "ai-music-api/sounds",
    apiType: "suno-music-api",
    input: {
      prompt: "rain on a tin roof",
      model: "V6",
      sound_loop: true,
      sound_tempo: 166,
      sound_key: "D#m",
      grab_lyrics: true,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-speech",
      customMode: false,
      prompt: "A short morning news intro about sunny weather",
    },
    model: "ai-music-api/speech",
    apiType: "suno-music-api",
    input: {
      customMode: false,
      model: "V6_MINI",
      prompt: "A short morning news intro about sunny weather",
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-speech",
      customMode: true,
      model: "V6_1",
      script: "Welcome to today's briefing.",
      tone: "Warm, calm narrator",
      variety: 2,
      vocalGender: "f",
      backgroundMusic: true,
    },
    model: "ai-music-api/speech",
    apiType: "suno-music-api",
    input: {
      customMode: true,
      model: "V6_1",
      script: "Welcome to today's briefing.",
      tone: "Warm, calm narrator",
      variety: 2,
      vocalGender: "f",
      backgroundMusic: true,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-mashup",
      upload_url_list: [audio, audioTwo],
      model: "V6",
      style: "Jazz",
      title: "Relaxing Piano",
      duration: 30,
    },
    model: "ai-music-api/mashup",
    apiType: "suno-music-api",
    input: {
      upload_url_list: [audio, audioTwo],
      model: "V6",
      style: "Jazz",
      title: "Relaxing Piano",
      duration: 30,
      variety: 1,
      persona_model: "style_persona",
      max_mode: false,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "generate-persona",
      task_id: "task-1",
      audio_id: "audio-1",
      name: "Electronic Pop Singer",
      description: "A modern electronic pop singer",
      style: "Electronic Pop",
    },
    model: "ai-music-api/generate-persona",
    apiType: "suno-music-api",
    input: {
      task_id: "task-1",
      audio_id: "audio-1",
      name: "Electronic Pop Singer",
      description: "A modern electronic pop singer",
      style: "Electronic Pop",
      vocal_start: 0,
      vocal_end: 30,
    },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "validation-phrase",
      voice_url: audio,
      vocal_start_s: 0,
      vocal_end_s: 10,
      language: "en",
    },
    model: "ai-music-api/validation-phrase",
    apiType: "suno-music-api",
    input: {
      voice_url: audio,
      vocal_start_s: 0,
      vocal_end_s: 10,
      language: "en",
    },
  },
  {
    tool: "suno_music_api",
    args: { operation: "regenerate-phrase", task_id: "task-1" },
    model: "ai-music-api/regenerate-phrase",
    apiType: "suno-music-api",
    input: { task_id: "task-1" },
  },
  {
    tool: "suno_music_api",
    args: {
      operation: "create-voice",
      task_id: "task-1",
      verify_url: audio,
      voice_name: "Doreen Murphy",
      singer_skill_level: "advanced",
    },
    model: "ai-music-api/create-voice",
    apiType: "suno-music-api",
    input: {
      task_id: "task-1",
      verify_url: audio,
      voice_name: "Doreen Murphy",
      singer_skill_level: "advanced",
    },
  },
];

test.each(routes)(
  "$tool routes $model and persists/polls the task",
  async ({ tool, args, model, input, apiType }) => {
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(
        async () =>
          new Response(
            JSON.stringify({ code: 200, data: { taskId: "task-1" } }),
          ),
      );
    const result = await tools.get(tool)!.run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(true);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.model).toBe(model);
    expect(body.input).toMatchObject(input);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      "https://provider.example/api/v1/jobs/createTask",
    );
    expect(body.callBackUrl).toBe(callback);
    const task = await ctx.db.getTask("task-1");
    expect(task).toMatchObject({ api_type: apiType, status: "pending" });
    await ctx.client.getTaskStatus("task-1", task!.api_type);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      "/jobs/recordInfo?taskId=task-1",
    );
  },
);

test("suno_music_api check-voice is synchronous and does not persist a task", async () => {
  const fetchMock = jest.spyOn(globalThis, "fetch").mockImplementation(
    async () =>
      new Response(
        JSON.stringify({
          code: 200,
          msg: "success",
          data: { isAvailable: true },
        }),
      ),
  );
  const result = await tools
    .get("suno_music_api")!
    .run({ operation: "check-voice", task_id: "voice-task-1" }, ctx);
  const parsed = JSON.parse(result.content[0].text);
  expect(parsed.success).toBe(true);
  expect(parsed.isAvailable).toBe(true);
  expect(parsed.data).toMatchObject({ isAvailable: true });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
  expect(body.model).toBe("ai-music-api/check-voice");
  expect(body.input).toEqual({ task_id: "voice-task-1" });
  expect(await ctx.db.getTask("voice-task-1")).toBeNull();
});

test("suno_music_api get-timestamped-lyrics returns synchronous provider data without a task", async () => {
  const fetchMock = jest.spyOn(globalThis, "fetch").mockImplementation(
    async () =>
      new Response(
        JSON.stringify({
          code: 200,
          msg: "success",
          data: {
            code: 200,
            msg: "success",
            data: { lrcText: "[00:01.00] Hello" },
          },
        }),
      ),
  );
  const result = await tools.get("suno_music_api")!.run(
    {
      operation: "get-timestamped-lyrics",
      task_id: "task-1",
      audio_id: "audio-1",
    },
    ctx,
  );
  const parsed = JSON.parse(result.content[0].text);
  expect(parsed.success).toBe(true);
  expect(parsed.data.data.lrcText).toBe("[00:01.00] Hello");
  const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
  expect(body.model).toBe("ai-music-api/timeStamped-lyrics");
  expect(body.input).toEqual({ task_id: "task-1", audio_id: "audio-1" });
  expect(await ctx.db.getTask("task-1")).toBeNull();
});

test("suno_music_api get-timestamped-lyrics rejects provider data.code failure", async () => {
  jest.spyOn(globalThis, "fetch").mockImplementation(
    async () =>
      new Response(
        JSON.stringify({
          code: 200,
          msg: "success",
          data: { code: 500, msg: "lyrics unavailable" },
        }),
      ),
  );
  const result = await tools.get("suno_music_api")!.run(
    {
      operation: "get-timestamped-lyrics",
      task_id: "task-1",
      audio_id: "audio-1",
    },
    ctx,
  );
  expect(JSON.parse(result.content[0].text).success).toBe(false);
  expect(await ctx.db.getTask("task-1")).toBeNull();
});

test.each([
  ["seed_audio", { prompt, audio_url: audio, video_url: video }],
  [
    "seed_audio",
    { prompt, reference_image_url: image, reference_audio_urls: [audio] },
  ],
  ["seed_audio", { target_language: "es-MX" }],
  ["seed_audio", { prompt, reference_audio_urls: Array(7).fill(audio) }],
  ["seed_audio", { video_url: video, target_language: "xx" }],
  ["seed_audio", {}],
  [
    "gemini_tts",
    {
      model: "google/gemini-2-5-pro-tts",
      speakers: [{ speaker_id: "Speaker 1", voice_name: "Fenrir" }],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hi" }],
    },
  ],
  [
    "gemini_tts",
    {
      model: "google/gemini-2-5-pro-tts",
      speakers: [
        { speaker_id: "Speaker 1", voice_name: "Bodi", accent: "Neutral" },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hi" }],
    },
  ],
  [
    "gemini_tts",
    {
      model: "google/gemini-3-8-flash-tts",
      scene: "A room",
      speakers: [{ speaker_id: "Speaker 1", voice_name: "Fola" }],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hi" }],
    },
  ],
  [
    "gemini_tts",
    {
      speakers: [
        {
          speaker_id: "Speaker 1",
          voice_name: "Fola",
          replica: {
            source_audio_url: audio,
            consent_audio_url: audioTwo,
          },
        },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hi" }],
    },
  ],
  [
    "gemini_tts",
    {
      speakers: [{ speaker_id: "Narrator", voice_name: "Fola" }],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hi" }],
    },
  ],
  [
    "gemini_tts",
    {
      model: "google/gemini-3-1-flash-tts",
      speakers: [
        { speaker_id: "Speaker 1", voice_name: "Kore", accent: "Neutral" },
      ],
      dialogue_turns: [{ speaker_id: "Speaker 1", text: "Hi", style: "Dry" }],
    },
  ],
  ["gemini_tts", { model: "google/gemini-3-8-flash-tts" }],
  [
    "nemotron_transcribe",
    { audio_url: audio, timestamps: true, target_language: "en" },
  ],
  [
    "nemotron_transcribe",
    { audio_url: audio, timestamps: false, target_language: "en" },
  ],
  ["nemotron_transcribe", { audio_url: audio, target_language: "xx" }],
  ["nemotron_transcribe", {}],
  ["suno_music_api", { operation: "convert-to-wav-format", task_id: "task-1" }],
  [
    "suno_music_api",
    { operation: "extend", audio_id: "audio-1", model: "V5_5" },
  ],
  [
    "suno_music_api",
    {
      operation: "extend",
      audio_id: "audio-1",
      model: "V6",
      instrumental: true,
      lyrics: "Words",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "generate-speech",
      customMode: false,
      prompt: "Hi",
      script: "Script",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "generate-speech",
      customMode: true,
      script: "Script",
      prompt: "Hi",
    },
  ],
  ["suno_music_api", { operation: "generate-speech", customMode: false }],
  [
    "suno_music_api",
    { operation: "upload-and-cover-audio", instrumental: false, model: "V6" },
  ],
  [
    "suno_music_api",
    {
      operation: "upload-and-cover-audio",
      upload_url: audio,
      instrumental: true,
      model: "V6",
      lyrics: "Words",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "upload-and-cover-audio",
      upload_url: audio,
      instrumental: false,
      model: "V6",
      image_urls: [image],
    },
  ],
  [
    "suno_music_api",
    {
      operation: "separate-vocals",
      audio_url: audio,
      task_id: "task-1",
      audio_id: "audio-1",
    },
  ],
  [
    "suno_music_api",
    { operation: "separate-vocals", audio_url: audio, stem_name: "Piano" },
  ],
  [
    "suno_music_api",
    {
      operation: "separate-vocals",
      task_id: "task-1",
      audio_id: "audio-1",
      type: "split_stem_advanced",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "replace-section",
      task_id: "task-1",
      audio_id: "audio-1",
      prompt: "New",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 5,
      infill_end_s: 10,
      full_lyrics: "[Verse]\nNew",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "replace-section",
      prompt: "New",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 0,
      infill_end_s: 12,
      full_lyrics: "[Verse]\nNew",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "replace-section",
      task_id: "task-1",
      audio_id: "audio-1",
      model: "V6",
      prompt: "New",
      tags: "Jazz",
      title: "Song",
      infill_start_s: 0,
      infill_end_s: 12,
      full_lyrics: "[Verse]\nNew",
    },
  ],
  [
    "suno_music_api",
    { operation: "remove-fx", audio_url: audio, task_id: "task-1" },
  ],
  [
    "suno_music_api",
    {
      operation: "generate-persona",
      task_id: "task-1",
      audio_id: "audio-1",
      name: "Singer",
      description: "Warm voice",
      vocal_start: 25,
      vocal_end: 30,
    },
  ],
  [
    "suno_music_api",
    {
      operation: "validation-phrase",
      voice_url: audio,
      vocal_start_s: 10,
      vocal_end_s: 10,
    },
  ],
  [
    "suno_music_api",
    { operation: "generate-sounds", prompt: "x".repeat(501), model: "V6" },
  ],
  ["suno_music_api", { operation: "generate-lyrics", prompt: "x".repeat(201) }],
  [
    "suno_music_api",
    {
      operation: "generate-mashup",
      upload_url_list: [audio],
      model: "V6",
      style: "Jazz",
      title: "Mash",
    },
  ],
  [
    "suno_music_api",
    {
      operation: "generate-sounds",
      prompt: "rain",
      model: "V6",
      sound_key: "H",
    },
  ],
  ["suno_music_api", { operation: "cover-generate" }],
  ["suno_music_api", { operation: "check-voice" }],
  ["suno_music_api", { operation: "unknown", task_id: "task-1" }],
] as Array<[string, Record<string, unknown>]>)(
  "%s rejects invalid intent before provider calls",
  async (tool, args) => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const result = await tools.get(tool)!.run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);
