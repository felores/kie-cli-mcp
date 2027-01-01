import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { KieAiClient } from "../kie-ai-client.js";
import { ltxVideoTool } from "../tools/ltx_video.js";
import { magiVideoTool } from "../tools/magi_video.js";
import { museVideoTool } from "../tools/muse_video.js";
import { pixverseVideoTool } from "../tools/pixverse_video.js";
import type { ToolContext, ToolDef } from "../tools/types.js";
import { viduVideoTool } from "../tools/vidu_video.js";

const image = "https://example.com/image.png";
const lastImage = "https://example.com/last.png";
const video = "https://example.com/video.mp4";
const audio = "https://example.com/audio.mp3";
const callback = "https://example.com/callback";
const prompt = "A cinematic product photo";

const tools = [
  ltxVideoTool,
  pixverseVideoTool,
  viduVideoTool,
  magiVideoTool,
  museVideoTool,
] as unknown as ToolDef[];
const toolMap = new Map(tools.map((tool) => [tool.name, tool]));

let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-video-new-1-"));
  ctx = {
    db: new TaskDatabase(join(directory, "tasks.db")),
    client: new KieAiClient({
      apiKey: "test-key",
      baseUrl: "https://provider.example/api/v1",
      timeout: 1000,
      callbackUrlFallback: callback,
    }),
    approvalContext: "test",
    getTool: (name) => toolMap.get(name),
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

interface RouteCase {
  tool: string;
  args: Record<string, unknown>;
  model: string;
  input: Record<string, unknown>;
  absent?: string[];
  apiType: string;
}

const routes: RouteCase[] = [
  {
    tool: "ltx_video",
    model: "ltx/2-5-fast-text-to-video",
    apiType: "ltx-video",
    args: { prompt },
    input: { prompt, resolution: "1080p", fps: 24, aspect_ratio: "16:9" },
    absent: ["duration", "seed"],
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-fast-text-to-video",
    apiType: "ltx-video",
    args: {
      prompt,
      quality: "fast",
      resolution: "720p",
      fps: 24,
      duration: 20,
      aspect_ratio: "1:1",
    },
    input: {
      prompt,
      resolution: "720p",
      fps: 24,
      duration: 20,
      aspect_ratio: "1:1",
    },
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-fast-text-to-video",
    apiType: "ltx-video",
    args: {
      prompt,
      quality: "fast",
      resolution: "720p",
      fps: 50,
      duration: 10,
      aspect_ratio: "9:16",
      seed: 7,
    },
    input: {
      prompt,
      resolution: "720p",
      fps: 50,
      duration: 10,
      aspect_ratio: "9:16",
      seed: 7,
    },
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-fast-image-to-video",
    apiType: "ltx-video",
    args: {
      prompt,
      image_url: image,
      resolution: "1440p",
      fps: 24,
      duration: 10,
      seed: 0,
    },
    input: {
      prompt,
      image_url: image,
      resolution: "1440p",
      fps: 24,
      duration: 10,
      seed: 0,
    },
    absent: ["aspect_ratio"],
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-fast-audio-to-video",
    apiType: "ltx-video",
    args: {
      prompt,
      audio_url: audio,
      image_url: image,
      resolution: "1080p",
      fps: 25,
      duration: 9.5,
    },
    input: {
      prompt,
      audio_url: audio,
      image_url: image,
      resolution: "1080p",
      fps: 25,
      duration: 9.5,
    },
    absent: ["aspect_ratio"],
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-fast-audio-to-video",
    apiType: "ltx-video",
    args: { prompt, audio_url: audio },
    input: { prompt, audio_url: audio, resolution: "1080p", fps: 24 },
    absent: ["duration", "aspect_ratio"],
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-pro-text-to-video",
    apiType: "ltx-video",
    args: {
      quality: "pro",
      prompt,
      resolution: "1080p",
      fps: 48,
      duration: 8,
      aspect_ratio: "3:2",
      seed: 42,
    },
    input: {
      prompt,
      resolution: "1080p",
      fps: 48,
      duration: 8,
      aspect_ratio: "3:2",
      seed: 42,
    },
  },
  {
    tool: "ltx_video",
    model: "ltx/2-5-pro-image-to-video",
    apiType: "ltx-video",
    args: {
      quality: "pro",
      prompt,
      image_url: image,
      resolution: "720p",
      fps: 24,
      duration: 6,
    },
    input: {
      prompt,
      image_url: image,
      resolution: "720p",
      fps: 24,
      duration: 6,
    },
    absent: ["aspect_ratio"],
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v7/text-to-video",
    apiType: "pixverse-video",
    args: {
      prompt,
      duration: 10,
      quality: "720p",
      aspect_ratio: "9:16",
      generate_audio_switch: false,
    },
    input: {
      prompt,
      aspect_ratio: "9:16",
      duration: 10,
      quality: "720p",
      generate_audio_switch: false,
    },
    absent: ["seed", "image_urls"],
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v7/text-to-video",
    apiType: "pixverse-video",
    args: { prompt },
    input: {
      prompt,
      aspect_ratio: "16:9",
      duration: 10,
      quality: "1080p",
      generate_audio_switch: true,
    },
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v7/image-to-video",
    apiType: "pixverse-video",
    args: { image_urls: [image], prompt, duration: 5, quality: "2k" },
    input: {
      image_urls: [image],
      prompt,
      duration: 5,
      quality: "2k",
      generate_audio_switch: true,
    },
    absent: ["aspect_ratio"],
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v7/image-to-video",
    apiType: "pixverse-video",
    args: { image_urls: [image] },
    input: {
      image_urls: [image],
      duration: 10,
      quality: "1080p",
      generate_audio_switch: true,
    },
    absent: ["prompt", "aspect_ratio"],
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v7/reference-to-video",
    apiType: "pixverse-video",
    args: {
      prompt: "@hero walks through the market",
      image_references: [{ image_url: image, ref_name: "hero" }],
      video_references: [{ video_url: video }],
      audio_references: [{ audio_url: audio, ref_name: "drums" }],
      aspect_ratio: "auto",
      duration: 20,
      quality: "480p",
      generate_audio_switch: false,
    },
    input: {
      prompt: "@hero walks through the market",
      image_references: [{ image_url: image, ref_name: "hero" }],
      video_references: [{ video_url: video }],
      audio_references: [{ audio_url: audio, ref_name: "drums" }],
      aspect_ratio: "auto",
      duration: 20,
      quality: "480p",
      generate_audio_switch: false,
    },
    absent: ["image_urls", "seed"],
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v6-max/text-to-video",
    apiType: "pixverse-video",
    args: {
      model: "pixverse-v6-max",
      prompt,
      aspect_ratio: "16:9",
      quality: "720p",
      duration: 5,
      seed: 123456,
    },
    input: {
      prompt,
      aspect_ratio: "16:9",
      quality: "720p",
      duration: 5,
      generate_audio_switch: false,
      seed: 123456,
    },
  },
  {
    tool: "pixverse_video",
    model: "pixverse-v6-max/image-to-video",
    apiType: "pixverse-video",
    args: {
      model: "pixverse-v6-max",
      prompt,
      image_urls: [image],
      quality: "540p",
      duration: 15,
    },
    input: {
      prompt,
      image_urls: [image],
      quality: "540p",
      duration: 15,
      generate_audio_switch: false,
    },
    absent: ["aspect_ratio", "seed"],
  },
  {
    tool: "vidu_video",
    model: "vidu-q4/image-to-video",
    apiType: "vidu-video",
    args: {
      image_url: image,
      prompt,
      duration: 8,
      resolution: "1080p",
      audio: false,
    },
    input: {
      image_url: image,
      prompt,
      duration: 8,
      resolution: "1080p",
      audio: false,
    },
    absent: ["aspect_ratio", "reference_image_urls"],
  },
  {
    tool: "vidu_video",
    model: "vidu-q4/image-to-video",
    apiType: "vidu-video",
    args: { image_url: image },
    input: {
      image_url: image,
      duration: 5,
      resolution: "720p",
      audio: true,
    },
    absent: ["prompt", "aspect_ratio", "reference_image_urls"],
  },
  {
    tool: "vidu_video",
    model: "vidu-q4/reference-to-video",
    apiType: "vidu-video",
    args: {
      prompt,
      reference_image_urls: [image, lastImage],
      reference_audio_urls: [audio],
      duration: 10,
      resolution: "4k",
      aspect_ratio: "9:16",
      audio: true,
    },
    input: {
      prompt,
      reference_image_urls: [image, lastImage],
      reference_audio_urls: [audio],
      aspect_ratio: "9:16",
      duration: 10,
      resolution: "4k",
      audio: true,
    },
    absent: ["image_url"],
  },
  {
    tool: "vidu_video",
    model: "vidu-q4/reference-to-video",
    apiType: "vidu-video",
    args: { prompt, reference_image_urls: [image] },
    input: {
      prompt,
      reference_image_urls: [image],
      aspect_ratio: "16:9",
      duration: 5,
      resolution: "720p",
      audio: true,
    },
    absent: ["image_url", "reference_audio_urls"],
  },
  {
    tool: "magi_video",
    model: "magi-2/text-to-video",
    apiType: "magi-video",
    args: {
      prompt,
      duration: 10,
      aspect_ratio: "21:9",
      generate_audio: false,
      seed: 11,
    },
    input: {
      prompt,
      duration: 10,
      aspect_ratio: "21:9",
      resolution: "1080p",
      generate_audio: false,
      seed: 11,
    },
    absent: ["first_frame_url", "reference_image_urls"],
  },
  {
    tool: "magi_video",
    model: "magi-2/text-to-video",
    apiType: "magi-video",
    args: { prompt },
    input: {
      prompt,
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "1080p",
      generate_audio: true,
    },
  },
  {
    tool: "magi_video",
    model: "magi-2/image-to-video",
    apiType: "magi-video",
    args: {
      prompt,
      first_frame_url: image,
      last_frame_url: lastImage,
      duration: 30,
    },
    input: {
      prompt,
      first_frame_url: image,
      last_frame_url: lastImage,
      duration: 30,
      resolution: "1080p",
      generate_audio: true,
    },
    absent: ["aspect_ratio", "reference_image_urls"],
  },
  {
    tool: "magi_video",
    model: "magi-2/reference-to-video",
    apiType: "magi-video",
    args: {
      prompt,
      reference_image_urls: [image],
      reference_video_urls: [video],
      reference_audio_urls: [audio],
      duration: 8,
      aspect_ratio: "9:16",
    },
    input: {
      prompt,
      reference_image_urls: [image],
      reference_video_urls: [video],
      reference_audio_urls: [audio],
      duration: 8,
      aspect_ratio: "9:16",
      resolution: "1080p",
      generate_audio: true,
    },
    absent: ["first_frame_url", "last_frame_url"],
  },
  {
    tool: "muse_video",
    model: "muse/video-2-0",
    apiType: "muse-video",
    args: { prompt, ratio: "21:9", duration: -1, nsfw_checker: true },
    input: {
      prompt,
      ratio: "21:9",
      resolution: "720p",
      duration: -1,
      nsfw_checker: true,
    },
    absent: ["reference_images", "previous_video"],
  },
  {
    tool: "muse_video",
    model: "muse/video-2-0",
    apiType: "muse-video",
    args: { prompt },
    input: { prompt, ratio: "16:9", resolution: "720p", duration: 10 },
    absent: ["nsfw_checker", "reference_images", "previous_video"],
  },
  {
    tool: "muse_video",
    model: "muse/video-2-0",
    apiType: "muse-video",
    args: {
      prompt:
        "The person from @Image1 walks with the camera movement of @Video1, speaking with the voice from @Audio1. Next, the camera pans out.",
      reference_images: [image, { image_url: lastImage }],
      reference_videos: [video, { video_url: video }],
      reference_audios: [{ audio_url: audio }],
      previous_video: { video_url: video },
      ratio: "auto",
      duration: 12,
    },
    input: {
      prompt:
        "The person from @Image1 walks with the camera movement of @Video1, speaking with the voice from @Audio1. Next, the camera pans out.",
      reference_images: [image, { image_url: lastImage }],
      reference_videos: [video, { video_url: video }],
      reference_audios: [{ audio_url: audio }],
      previous_video: { video_url: video },
      ratio: "auto",
      resolution: "720p",
      duration: 12,
    },
    absent: ["nsfw_checker", "images", "aspect_ratio", "watermark"],
  },
  {
    tool: "muse_video",
    model: "muse/video-2-0",
    apiType: "muse-video",
    args: { prompt: "Continue the shot", previous_video: video, duration: 4 },
    input: {
      prompt: "Continue the shot",
      previous_video: video,
      ratio: "16:9",
      resolution: "720p",
      duration: 4,
    },
  },
];

test.each(routes)(
  "$tool routes $model and persists/polls the task",
  async ({ tool, args, model, input, absent, apiType }) => {
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(
        async () =>
          new Response(
            JSON.stringify({ code: 200, data: { taskId: "task-1" } }),
          ),
      );
    const result = await toolMap.get(tool)!.run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(true);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.model).toBe(model);
    expect(body.input).toMatchObject(input);
    for (const key of absent ?? []) {
      expect(body.input).not.toHaveProperty(key);
    }
    expect(body.callBackUrl).toBe(callback);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      "https://provider.example/api/v1/jobs/createTask",
    );
    const task = await ctx.db.getTask("task-1");
    expect(task).toMatchObject({ api_type: apiType, status: "pending" });
    await ctx.client.getTaskStatus("task-1", task!.api_type);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      "/jobs/recordInfo?taskId=task-1",
    );
  },
);

const rejections: Array<[string, Record<string, unknown>]> = [
  ["ltx_video", { quality: "pro", prompt, audio_url: audio }],
  [
    "ltx_video",
    { prompt, audio_url: audio, duration: 12, resolution: "1440p" },
  ],
  ["ltx_video", { prompt, audio_url: audio, duration: 12, fps: 50 }],
  ["ltx_video", { prompt, audio_url: audio, duration: 1 }],
  ["ltx_video", { prompt, audio_url: audio, aspect_ratio: "16:9" }],
  ["ltx_video", { prompt, duration: 7 }],
  ["ltx_video", { prompt, duration: 22 }],
  ["ltx_video", { prompt, duration: 12, resolution: "1440p" }],
  ["ltx_video", { prompt, duration: 12, fps: 48 }],
  ["ltx_video", { quality: "pro", prompt, duration: 12 }],
  ["ltx_video", { quality: "pro", prompt, resolution: "1440p" }],
  ["ltx_video", { prompt, image_url: image, aspect_ratio: "16:9" }],
  ["ltx_video", { image_url: image }],
  ["ltx_video", { prompt, fps: 30 }],
  ["ltx_video", { prompt, mode: "text-to-video" }],
  ["ltx_video", { prompt, seed: -1 }],
  ["pixverse_video", { prompt, seed: 5 }],
  [
    "pixverse_video",
    {
      model: "pixverse-v6-max",
      prompt,
      aspect_ratio: "16:9",
      quality: "720p",
      duration: 5,
      image_references: [{ image_url: image }],
    },
  ],
  [
    "pixverse_video",
    { model: "pixverse-v6-max", prompt, quality: "720p", duration: 5 },
  ],
  [
    "pixverse_video",
    { model: "pixverse-v6-max", prompt, aspect_ratio: "16:9", duration: 5 },
  ],
  [
    "pixverse_video",
    {
      model: "pixverse-v6-max",
      prompt,
      aspect_ratio: "16:9",
      quality: "720p",
    },
  ],
  [
    "pixverse_video",
    {
      model: "pixverse-v6-max",
      prompt,
      aspect_ratio: "16:9",
      quality: "2k",
      duration: 5,
    },
  ],
  [
    "pixverse_video",
    {
      model: "pixverse-v6-max",
      prompt,
      aspect_ratio: "16:9",
      quality: "720p",
      duration: 16,
    },
  ],
  [
    "pixverse_video",
    {
      model: "pixverse-v6-max",
      prompt,
      aspect_ratio: "16:9",
      quality: "720p",
      duration: 5,
      image_urls: [image],
    },
  ],
  [
    "pixverse_video",
    {
      model: "pixverse-v6-max",
      prompt: "a".repeat(5001),
      aspect_ratio: "16:9",
      quality: "720p",
      duration: 5,
    },
  ],
  ["pixverse_video", { prompt, aspect_ratio: "auto" }],
  ["pixverse_video", { prompt, image_urls: [image], aspect_ratio: "16:9" }],
  ["pixverse_video", { prompt, image_urls: [image, lastImage] }],
  ["pixverse_video", { prompt, quality: "360p" }],
  ["pixverse_video", { prompt, duration: 2 }],
  ["pixverse_video", { prompt, duration: 61 }],
  [
    "pixverse_video",
    {
      prompt: "@drums please",
      audio_references: [{ audio_url: audio, ref_name: "drums" }],
    },
  ],
  ["pixverse_video", { image_references: [{ image_url: image }] }],
  [
    "pixverse_video",
    {
      prompt,
      image_references: [{ image_url: image }],
      image_urls: [image],
    },
  ],
  [
    "pixverse_video",
    {
      prompt,
      image_references: [{ image_url: image, ref_name: "same" }],
      video_references: [{ video_url: video, ref_name: "same" }],
    },
  ],
  [
    "pixverse_video",
    { prompt, image_references: [{ image_url: image, extra: true }] },
  ],
  ["pixverse_video", { prompt, mode: "text-to-video" }],
  ["vidu_video", { prompt }],
  ["vidu_video", { image_url: image, reference_image_urls: [image], prompt }],
  ["vidu_video", { image_url: image, aspect_ratio: "16:9" }],
  ["vidu_video", { image_url: image, reference_audio_urls: [audio] }],
  ["vidu_video", { reference_image_urls: [image] }],
  ["vidu_video", { prompt, reference_image_urls: Array(16).fill(image) }],
  [
    "vidu_video",
    {
      prompt,
      reference_image_urls: [image],
      reference_audio_urls: [audio, audio, audio, audio],
    },
  ],
  ["vidu_video", { image_url: image, duration: 17 }],
  ["vidu_video", { image_url: image, duration: 2 }],
  ["vidu_video", { image_url: image, resolution: "480p" }],
  ["vidu_video", { image_url: image, model: "vidu-q4/image-to-video" }],
  ["vidu_video", { image_url: image, seed: 1 }],
  ["vidu_video", { prompt, reference_image_urls: [] }],
  ["vidu_video", { image_url: "not-a-url" }],
  ["magi_video", { prompt, last_frame_url: lastImage }],
  [
    "magi_video",
    { prompt, first_frame_url: image, reference_image_urls: [image] },
  ],
  ["magi_video", { prompt, first_frame_url: image, aspect_ratio: "16:9" }],
  ["magi_video", { first_frame_url: image }],
  ["magi_video", { prompt, reference_image_urls: Array(11).fill(image) }],
  ["magi_video", { prompt, reference_video_urls: Array(6).fill(video) }],
  ["magi_video", { prompt, reference_audio_urls: Array(6).fill(audio) }],
  ["magi_video", { prompt, reference_image_urls: [] }],
  ["magi_video", { prompt, duration: 3 }],
  ["magi_video", { prompt, duration: 31 }],
  ["magi_video", { prompt, resolution: "720p" }],
  ["magi_video", { prompt, aspect_ratio: "3:2" }],
  ["magi_video", { prompt, frame_key: image }],
  ["magi_video", { prompt, seed: -1 }],
  ["muse_video", {}],
  ["muse_video", { prompt: "" }],
  ["muse_video", { prompt: "a".repeat(32001) }],
  ["muse_video", { prompt, reference_images: Array(21).fill(image) }],
  ["muse_video", { prompt, reference_videos: Array(6).fill(video) }],
  ["muse_video", { prompt, reference_audios: Array(6).fill(audio) }],
  ["muse_video", { prompt, ratio: "3:2" }],
  ["muse_video", { prompt, resolution: "1080p" }],
  ["muse_video", { prompt, duration: 3 }],
  ["muse_video", { prompt, duration: 31 }],
  ["muse_video", { prompt, duration: 0 }],
  ["muse_video", { prompt, duration: 5.5 }],
  ["muse_video", { prompt, aspect_ratio: "16:9" }],
  ["muse_video", { prompt, images: [image] }],
  ["muse_video", { prompt, watermark: false }],
  ["muse_video", { prompt, reference_images: [{ url: image }] }],
  ["muse_video", { prompt, previous_video: { url: video } }],
];

test.each(rejections)(
  "%s rejects invalid or retired intent before provider calls",
  async (tool, args) => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const result = await toolMap.get(tool)!.run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);
