import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { prepareGenerationPlan } from "../generation-plan.js";
import { KieAiClient } from "../kie-ai-client.js";
import { getTool, TOOL_REGISTRY } from "../tools/index.js";
import type { ToolContext } from "../tools/types.js";

const image = "https://example.com/image.png";
const audio = "https://example.com/audio.mp3";
const video = "https://example.com/video.mp4";
const callback = "https://example.com/callback";
const prompt = "A cinematic product photo";
let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-model-updates-"));
  ctx = {
    db: new TaskDatabase(join(directory, "tasks.db")),
    client: new KieAiClient({
      apiKey: "test-key",
      baseUrl: "https://provider.example/api/v1",
      timeout: 1000,
      callbackUrlFallback: callback,
    }),
    approvalContext: "test",
    getTool,
    getCallbackUrl: (url) => url ?? callback,
    formatError: (_name, error) => ({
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

function mockTask() {
  return jest
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      async () =>
        new Response(JSON.stringify({ code: 200, data: { taskId: "task-1" } })),
    );
}

interface RouteCase {
  tool: string;
  args: Record<string, unknown>;
  model: string;
  input: Record<string, unknown>;
  apiType?: string;
}

const routes: RouteCase[] = [
  {
    tool: "veo3_generate_video",
    args: { prompt, imageUrls: [image, image], resolution: "1080p" },
    model: "veo-3-1",
    input: {
      prompt,
      model: "veo3_lite",
      generation_type: "FIRST_AND_LAST_FRAMES_2_VIDEO",
      image_urls: [image, image],
      aspect_ratio: "16:9",
      resolution: "1080p",
      duration: 8,
    },
    apiType: "veo-3-1",
  },
  {
    tool: "veo3_generate_video",
    args: {
      prompt,
      model: "veo3_lite",
      generationType: "REFERENCE_2_VIDEO",
      imageUrls: [image, image, image],
      duration: 8,
    },
    model: "veo-3-1",
    input: {
      prompt,
      model: "veo3_lite",
      generation_type: "REFERENCE_2_VIDEO",
      image_urls: [image, image, image],
      duration: 8,
    },
    apiType: "veo-3-1",
  },
  {
    tool: "veo3_get_1080p_video",
    args: { task_id: "veo-task" },
    model: "veo/get-1080p-video",
    input: { taskId: "veo-task" },
    apiType: "veo-3-1",
  },
  {
    tool: "veo3_get_4k_video",
    args: { task_id: "veo-task", index: 0 },
    model: "veo/get-4k-video",
    input: { taskId: "veo-task", index: 0 },
    apiType: "veo-3-1",
  },
  {
    tool: "veo3_extend_video",
    args: { task_id: "veo-task", prompt },
    model: "veo/extend",
    input: { task_id: "veo-task", prompt, model: "lite" },
    apiType: "veo-3-1",
  },
  {
    tool: "nano_banana_image",
    args: {
      model: "nano-banana-3",
      prompt,
      image_input: [image],
      mask_url: "https://example.com/mask.png",
      aspect_ratio: "auto",
      resolution: "8K",
      output_format: "webp",
      background: "auto",
    },
    model: "nano-banana-3",
    input: {
      prompt,
      image_input: [image],
      mask_url: "https://example.com/mask.png",
      aspect_ratio: "auto",
      resolution: "8K",
      output_format: "webp",
      background: "auto",
    },
    apiType: "nano-banana-edit",
  },
  {
    tool: "nano_banana_image",
    args: { operation: "layer-decomposition", image_url: image },
    model: "nano-banana-3-layer-decomposition",
    input: { image_url: image },
    apiType: "nano-banana-image",
  },
  {
    tool: "nano_banana_image",
    args: {
      operation: "segment",
      image_url: image,
      objects: ["the bicycle"],
    },
    model: "nano-banana-3-segment",
    input: { image_url: image, objects: ["the bicycle"] },
    apiType: "nano-banana-image",
  },
  {
    tool: "nano_banana_image",
    args: { operation: "upscale", image_url: image, resolution: "4K" },
    model: "nano-banana-3-upscale",
    input: { image_url: image, resolution: "4K", output_format: "png" },
    apiType: "nano-banana-image",
  },
  {
    tool: "nano_banana_image",
    args: { model: "nano-banana-2-1", prompt, image_input: [image] },
    model: "nano-banana-2-1",
    input: {
      prompt,
      image_input: [image],
      aspect_ratio: "1:1",
      resolution: "1K",
      output_format: "png",
    },
    apiType: "nano-banana-edit",
  },
  {
    tool: "nano_banana_image",
    args: { model: "nano-banana-pro", prompt, image_input: [image] },
    model: "nano-banana-pro",
    input: {
      prompt,
      image_input: [image],
      aspect_ratio: "1:1",
      resolution: "1K",
      output_format: "png",
    },
    apiType: "nano-banana-edit",
  },
  {
    tool: "bytedance_seedream_image",
    args: {
      version: "5-5",
      prompt,
      aspect_ratio: "16:9",
      size: "3K",
      background: "transparent",
    },
    model: "seedream/5-5-text-to-image",
    input: {
      prompt,
      aspect_ratio: "16:9",
      output_format: "png",
      size: "3K",
      background: "transparent",
    },
    apiType: "bytedance-seedream-image",
  },
  {
    tool: "bytedance_seedream_image",
    args: { version: "4-5", prompt, image_urls: [image] },
    model: "seedream/4-5-edit",
    input: {
      prompt,
      aspect_ratio: "1:1",
      quality: "basic",
      image_urls: [image],
    },
    apiType: "bytedance-seedream-image",
  },
  {
    tool: "gpt_image",
    args: {
      version: "2.6",
      model: "economy",
      prompt,
      aspect_ratio: "16:9",
      frame_count: 9,
    },
    model: "gpt-image-2-6/economy-text-to-image",
    input: { prompt, aspect_ratio: "16:9", frame_count: 9 },
    apiType: "gpt-image-2",
  },
  {
    tool: "gpt_image",
    args: {
      version: "2.6",
      model: "flare",
      prompt,
      input_urls: [image],
      quality: "high",
      output_format: "webp",
    },
    model: "gpt-image-2-6/flare-image-to-image",
    input: {
      prompt,
      input_urls: [image],
      quality: "high",
      output_format: "webp",
      aspect_ratio: "auto",
      resolution: "1K",
    },
    apiType: "gpt-image-2",
  },
  {
    tool: "qwen_image",
    args: {
      model: "qwen3-5",
      prompt,
      image_urls: [image],
      resolution: "2K",
      n: 2,
      prompt_extend_mode: "direct",
    },
    model: "qwen3-5/image-to-image",
    input: {
      prompt,
      image_urls: [image],
      resolution: "2K",
      image_size: "16:9",
      n: 2,
      prompt_extend: true,
      prompt_extend_mode: "direct",
    },
    apiType: "qwen-image",
  },
  {
    tool: "qwen_image",
    args: {
      model: "qwen2-1",
      prompt,
      image_size: "3:2",
      resolution: "2K",
    },
    model: "qwen2-1/text-to-image",
    input: {
      prompt,
      aspect_ratio: "3:2",
      resolution: "2K",
      output_format: "png",
    },
    apiType: "qwen-image",
  },
  {
    tool: "elevenlabs_tts",
    args: {
      model: "v4",
      dialogue: [
        { text: "Hello", voice: "Aria" },
        { text: "Hi", voice: "Laura" },
      ],
      audio_effects: { filter_preset_id: "phone" },
    },
    model: "elevenlabs/text-to-speech-v4",
    input: {
      dialogue: [
        { text: "Hello", voice: "TC0Zp7WVFzhA8zpTlRqV" },
        { text: "Hi", voice: "FGY2WhTYpPnrIDTdsKH5" },
      ],
      stability: 0.5,
      similarity_boost: 0.75,
      audio_effects: { filter_preset_id: "phone" },
    },
    apiType: "elevenlabs-tts",
  },
  {
    tool: "elevenlabs_tts",
    args: {
      model: "v3-dialogue",
      dialogue: [{ text: "Hello", voice: "Aria" }],
    },
    model: "elevenlabs/text-to-dialogue-v3",
    input: {
      dialogue: [{ text: "Hello", voice: "TC0Zp7WVFzhA8zpTlRqV" }],
      stability: 0.5,
    },
    apiType: "elevenlabs-tts",
  },
  {
    tool: "suno_generate_music",
    args: {
      model: "V6_1",
      customMode: true,
      instrumental: false,
      title: "Song",
      lyrics: "Hello",
      maxMode: true,
    },
    model: "ai-music-api/generate",
    input: {
      model: "V6_1",
      custom_mode: true,
      lyrics: "Hello",
      max_mode: true,
    },
    apiType: "suno-v6",
  },
  {
    tool: "gemini_omni",
    args: {
      model: "google/gemini-omni-flash-1-2",
      prompt,
      duration: 8,
      first_frame_url: image,
      seeds: 12345,
    },
    model: "google/gemini-omni-flash-1-2",
    input: {
      prompt,
      duration: 8,
      first_frame_url: image,
      seeds: 12345,
    },
    apiType: "gemini-omni-video",
  },
  {
    tool: "gemini_omni",
    args: {
      operation: "extend",
      task_id: "gemini-task",
      prompt,
      duration: 5,
    },
    model: "google/gemini-omni-flash-1-2-extend",
    input: { task_id: "gemini-task", prompt, duration: 5 },
    apiType: "gemini-omni-video",
  },
  {
    tool: "omnihuman_video",
    args: {
      version: "2-0",
      image_urls: [image],
      audio_url: audio,
      prompt: "Calm",
    },
    model: "omnihuman-2-0",
    input: {
      image_urls: [image],
      audio_url: audio,
      prompt: "Calm",
      enable_watermark: true,
    },
    apiType: "omnihuman-video",
  },
  {
    tool: "hailuo_video",
    args: {
      model: "hailuo/2-3-image-to-video-pro",
      prompt,
      imageUrl: image,
      duration: 10,
      resolution: "768P",
    },
    model: "hailuo/2-3-image-to-video-pro",
    input: {
      prompt,
      image_url: image,
      duration: "10",
      resolution: "768P",
    },
    apiType: "hailuo",
  },
  {
    tool: "grok_imagine",
    args: {
      generation_mode: "video-1.5-preview",
      image_urls: [image, image],
      prompt,
      duration: 8,
      enable_audio: true,
    },
    model: "grok-imagine-video-1-5-preview",
    input: {
      prompt,
      image_urls: [image, image],
      duration: 8,
      enable_audio: true,
    },
    apiType: "grok-imagine",
  },
  {
    tool: "grok_imagine",
    args: {
      generation_mode: "extend",
      task_id: "grok-task",
      prompt,
      extend_at: 2,
      extend_times: "6",
    },
    model: "grok-imagine/extend",
    input: {
      task_id: "grok-task",
      prompt,
      extend_at: 2,
      extend_times: "6",
    },
    apiType: "grok-imagine",
  },
  {
    tool: "grok_imagine",
    args: { generation_mode: "segment-map", task_id: "grok-task" },
    model: "grok-imagine-image-2-0/segment-map",
    input: { task_id: "grok-task" },
    apiType: "grok-imagine",
  },
];

test.each(routes)(
  "$tool routes $model",
  async ({ tool, args, model, input, apiType }) => {
    const fetchMock = mockTask();
    const result = await getTool(tool)!.run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(true);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.model).toBe(model);
    expect(body.input).toMatchObject(input);
    expect(body.callBackUrl).toBe(callback);
    if (apiType) {
      const task = await ctx.db.getTask("task-1");
      expect(task).toMatchObject({ api_type: apiType, status: "pending" });
    }
  },
);

test.each([
  ["veo3_generate_video", { prompt, model: "veo3_fast" }],
  [
    "veo3_generate_video",
    {
      prompt,
      generationType: "REFERENCE_2_VIDEO",
      imageUrls: [image],
      duration: 4,
    },
  ],
  [
    "nano_banana_image",
    { model: "nano-banana-3", prompt, mask_url: image, aspect_ratio: "1:1" },
  ],
  [
    "nano_banana_image",
    { model: "nano-banana-pro", prompt, image_input: Array(9).fill(image) },
  ],
  ["gpt_image", { version: "2.5", model: "economy", prompt }],
  ["gpt_image", { version: "2.6", model: "economy", prompt, quality: "high" }],
  ["qwen_image", { model: "qwen3-5", prompt, output_format: "png" }],
  [
    "elevenlabs_tts",
    {
      model: "v3-dialogue",
      dialogue: [{ text: "hi", voice: "Aria" }],
      text: "x",
    },
  ],
  [
    "hailuo_video",
    {
      model: "hailuo/2-3-image-to-video-pro",
      prompt,
      imageUrl: image,
      duration: 10,
      resolution: "1080P",
    },
  ],
] as Array<[string, Record<string, unknown>]>)(
  "%s rejects invalid input before provider calls",
  async (tool, args) => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const result = await getTool(tool)!.run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

test("prepare plans resolve updated and new model routes", () => {
  const tools = new Map(TOOL_REGISTRY.map((tool) => [tool.name, tool]));
  const plan = prepareGenerationPlan(
    [
      { tool: "veo3_generate_video", args: { prompt } },
      {
        tool: "nano_banana_image",
        args: { operation: "upscale", image_url: image, resolution: "4K" },
      },
      {
        tool: "gpt_image",
        args: { version: "2.6", model: "economy", prompt },
      },
      { tool: "ltx_video", args: { prompt } },
      {
        tool: "seed_audio",
        args: { video_url: video, prompt },
      },
      {
        tool: "suno_music_api",
        args: { operation: "generate-lyrics", prompt },
      },
    ],
    tools,
  );
  expect(plan.items.map((item) => item.model)).toEqual([
    "veo3_lite",
    "nano-banana-3-upscale",
    "gpt-image-2-6/economy-text-to-image",
    "ltx/2-5-fast-text-to-video",
    "bytedance/seed-audio-1-5-video-to-audio",
    "ai-music-api/generate-lyrics",
  ]);
});
