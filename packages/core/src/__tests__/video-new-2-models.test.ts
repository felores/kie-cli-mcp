import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { toInputJsonSchema } from "../json-schema.js";
import { KieAiClient } from "../kie-ai-client.js";
import {
  HappyWanVideoSchema,
  LongCatAvatarSchema,
  VolcengineLipSyncSchema,
  Wan27VideoSchema,
} from "../schemas/video-new-2.js";
import { happywanVideoTool } from "../tools/happywan_video.js";
import { longcatAvatarTool } from "../tools/longcat_avatar.js";
import type { ToolContext, ToolResult } from "../tools/types.js";
import { volcengineLipSyncTool } from "../tools/volcengine_lip_sync.js";
import { wan27VideoTool } from "../tools/wan_27_video.js";

const image = "https://example.com/image.png";
const video = "https://example.com/video.mp4";
const audio = "https://example.com/audio.mp3";
const callback = "https://example.com/callback";
const prompt = "A cinematic product shot";

type ToolName =
  | "happywan_video"
  | "longcat_avatar"
  | "volcengine_lip_sync"
  | "wan_27_video";

interface RunnableTool {
  name: string;
  run(args: Record<string, unknown>, ctx: ToolContext): Promise<ToolResult>;
}

const tools: Record<ToolName, RunnableTool> = {
  happywan_video: happywanVideoTool as unknown as RunnableTool,
  longcat_avatar: longcatAvatarTool as unknown as RunnableTool,
  volcengine_lip_sync: volcengineLipSyncTool as unknown as RunnableTool,
  wan_27_video: wan27VideoTool as unknown as RunnableTool,
};

let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-video-new-2-"));
  ctx = {
    db: new TaskDatabase(join(directory, "tasks.db")),
    client: new KieAiClient({
      apiKey: "test-key",
      baseUrl: "https://provider.example/api/v1",
      timeout: 1000,
      callbackUrlFallback: callback,
    }),
    approvalContext: "test",
    getTool: (name) =>
      (tools as Record<string, RunnableTool | undefined>)[name] as never,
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
  tool: ToolName;
  label: string;
  args: Record<string, unknown>;
  model: string;
  apiType: string;
  input: Record<string, unknown>;
  absent?: string[];
}

const routes: RouteCase[] = [
  {
    tool: "happywan_video",
    label: "text-to-video default model",
    args: { prompt },
    model: "happywan/video",
    apiType: "happywan-video",
    input: {
      prompt,
      reference_task_type: "auto",
      resolution: "1080P",
      aspect_ratio: "adaptive",
      duration: -1,
      audio: true,
      output_format: "mp4",
      return_last_frame: false,
    },
    absent: ["dynamic_range", "first_frame_url", "reference_image_urls"],
  },
  {
    tool: "happywan_video",
    label: "video-prime 4K HDR",
    args: {
      model: "happywan/video-prime",
      prompt,
      resolution: "4K",
      dynamic_range: "hdr",
      aspect_ratio: "UHD",
      duration: 5,
      return_last_frame: true,
    },
    model: "happywan/video-prime",
    apiType: "happywan-video",
    input: {
      prompt,
      resolution: "4K",
      dynamic_range: "hdr",
      aspect_ratio: "UHD",
      duration: 5,
      output_format: "mp4",
      return_last_frame: true,
    },
  },
  {
    tool: "happywan_video",
    label: "first and last frames",
    args: {
      prompt,
      first_frame_url: image,
      last_frame_url: image,
      resolution: "720P",
      duration: 5,
    },
    model: "happywan/video",
    apiType: "happywan-video",
    input: {
      prompt,
      first_frame_url: image,
      last_frame_url: image,
      resolution: "720P",
      duration: 5,
    },
  },
  {
    tool: "happywan_video",
    label: "reference media",
    args: {
      prompt,
      reference_image_urls: [image],
      reference_audio_urls: [audio],
      reference_task_type: "reference",
      aspect_ratio: "9:16",
      duration: 8,
    },
    model: "happywan/video",
    apiType: "happywan-video",
    input: {
      prompt,
      reference_image_urls: [image],
      reference_audio_urls: [audio],
      reference_task_type: "reference",
      aspect_ratio: "9:16",
      duration: 8,
    },
  },
  {
    tool: "happywan_video",
    label: "video edit",
    args: {
      prompt,
      reference_video_urls: [video],
      reference_task_type: "edit",
      resolution: "720P",
      duration: -1,
    },
    model: "happywan/video",
    apiType: "happywan-video",
    input: {
      prompt,
      reference_video_urls: [video],
      reference_task_type: "edit",
      resolution: "720P",
      aspect_ratio: "adaptive",
      duration: -1,
    },
  },
  {
    tool: "happywan_video",
    label: "video extend on prime",
    args: {
      model: "happywan/video-prime",
      prompt,
      reference_video_urls: [video],
      reference_task_type: "extend",
      duration: 10,
    },
    model: "happywan/video-prime",
    apiType: "happywan-video",
    input: {
      prompt,
      reference_video_urls: [video],
      reference_task_type: "extend",
      aspect_ratio: "adaptive",
      duration: 10,
    },
  },
  {
    tool: "longcat_avatar",
    label: "default 720p avatar",
    args: { image_url: image, audio_url: audio },
    model: "longcat/avatar-1-6",
    apiType: "longcat-avatar",
    input: { image_url: image, audio_url: audio, resolution: "720p" },
    absent: ["prompt", "seed", "nsfw_checker"],
  },
  {
    tool: "longcat_avatar",
    label: "480p avatar with prompt and seed",
    args: {
      image_url: image,
      audio_url: audio,
      prompt: "She speaks warmly to the camera.",
      resolution: "480p",
      seed: 42,
      nsfw_checker: false,
    },
    model: "longcat/avatar-1-6",
    apiType: "longcat-avatar",
    input: {
      image_url: image,
      audio_url: audio,
      prompt: "She speaks warmly to the camera.",
      resolution: "480p",
      seed: 42,
      nsfw_checker: false,
    },
  },
  {
    tool: "volcengine_lip_sync",
    label: "lite mode default",
    args: { video_url: video, audio_url: audio },
    model: "volcengine/video-to-video-lip-sync",
    apiType: "volcengine-lip-sync",
    input: {
      mode: "lite",
      video_url: video,
      audio_url: audio,
      separate_vocal: false,
    },
    absent: [
      "open_scenedet",
      "align_audio",
      "align_audio_reverse",
      "templ_start_seconds",
    ],
  },
  {
    tool: "volcengine_lip_sync",
    label: "basic mode with scene detection",
    args: {
      video_url: video,
      audio_url: audio,
      mode: "basic",
      open_scenedet: true,
      separate_vocal: true,
    },
    model: "volcengine/video-to-video-lip-sync",
    apiType: "volcengine-lip-sync",
    input: {
      mode: "basic",
      video_url: video,
      audio_url: audio,
      open_scenedet: true,
      separate_vocal: true,
    },
    absent: ["align_audio", "align_audio_reverse", "templ_start_seconds"],
  },
  {
    tool: "volcengine_lip_sync",
    label: "lite mode with alignment options",
    args: {
      video_url: video,
      audio_url: audio,
      align_audio: true,
      align_audio_reverse: true,
      templ_start_seconds: 1.5,
    },
    model: "volcengine/video-to-video-lip-sync",
    apiType: "volcengine-lip-sync",
    input: {
      mode: "lite",
      video_url: video,
      audio_url: audio,
      align_audio: true,
      align_audio_reverse: true,
      templ_start_seconds: 1.5,
    },
    absent: ["open_scenedet"],
  },
  {
    tool: "wan_27_video",
    label: "text-to-video default",
    args: { prompt },
    model: "wan/2-7-text-to-video",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      resolution: "1080p",
      ratio: "16:9",
      duration: 5,
      prompt_extend: true,
      watermark: false,
    },
    absent: ["aspect_ratio", "audio_url", "first_frame_url"],
  },
  {
    tool: "wan_27_video",
    label: "text-to-video with options",
    args: {
      mode: "text-to-video",
      prompt,
      negative_prompt: "blurry",
      audio_url: audio,
      resolution: "720p",
      ratio: "9:16",
      duration: 15,
      prompt_extend: false,
      watermark: true,
      seed: 7,
      nsfw_checker: true,
    },
    model: "wan/2-7-text-to-video",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      negative_prompt: "blurry",
      audio_url: audio,
      resolution: "720p",
      ratio: "9:16",
      duration: 15,
      prompt_extend: false,
      watermark: true,
      seed: 7,
      nsfw_checker: true,
    },
  },
  {
    tool: "wan_27_video",
    label: "image-to-video inferred from first frame",
    args: { prompt, first_frame_url: image },
    model: "wan/2-7-image-to-video",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      first_frame_url: image,
      resolution: "1080p",
      duration: 5,
    },
    absent: ["ratio", "aspect_ratio"],
  },
  {
    tool: "wan_27_video",
    label: "image-to-video first and last frame",
    args: {
      prompt,
      first_frame_url: image,
      last_frame_url: image,
      duration: 10,
    },
    model: "wan/2-7-image-to-video",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      first_frame_url: image,
      last_frame_url: image,
      duration: 10,
    },
  },
  {
    tool: "wan_27_video",
    label: "image-to-video continuation clip",
    args: {
      mode: "image-to-video",
      prompt,
      first_clip_url: video,
      duration: 15,
    },
    model: "wan/2-7-image-to-video",
    apiType: "wan-2-7-video",
    input: { prompt, first_clip_url: video, duration: 15 },
    absent: ["first_frame_url", "last_frame_url"],
  },
  {
    tool: "wan_27_video",
    label: "image-to-video driving audio",
    args: { prompt, first_frame_url: image, driving_audio_url: audio },
    model: "wan/2-7-image-to-video",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      first_frame_url: image,
      driving_audio_url: audio,
      duration: 5,
    },
  },
  {
    tool: "wan_27_video",
    label: "reference-to-video inferred from reference images",
    args: { prompt, reference_image: [image] },
    model: "wan/2-7-r2v",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      reference_image: [image],
      aspect_ratio: "16:9",
      duration: 5,
    },
    absent: ["ratio", "reference_video"],
  },
  {
    tool: "wan_27_video",
    label: "reference-to-video explicit with all reference fields",
    args: {
      mode: "reference-to-video",
      prompt,
      negative_prompt: "low quality",
      reference_image: [image, image],
      reference_video: [video],
      first_frame: image,
      reference_voice: audio,
      aspect_ratio: "9:16",
      duration: 10,
    },
    model: "wan/2-7-r2v",
    apiType: "wan-2-7-video",
    input: {
      prompt,
      negative_prompt: "low quality",
      reference_image: [image, image],
      reference_video: [video],
      first_frame: image,
      reference_voice: audio,
      aspect_ratio: "9:16",
      duration: 10,
    },
  },
  {
    tool: "wan_27_video",
    label: "video-edit inferred from video_url",
    args: { video_url: video, prompt, reference_image: image },
    model: "wan/2-7-videoedit",
    apiType: "wan-2-7-video",
    input: {
      video_url: video,
      prompt,
      reference_image: image,
      audio_setting: "auto",
      duration: 0,
    },
    absent: ["aspect_ratio", "ratio"],
  },
  {
    tool: "wan_27_video",
    label: "video-edit explicit options",
    args: {
      mode: "video-edit",
      video_url: video,
      reference_image: image,
      negative_prompt: "blurry",
      aspect_ratio: "1:1",
      duration: 6,
      audio_setting: "origin",
      seed: 3,
    },
    model: "wan/2-7-videoedit",
    apiType: "wan-2-7-video",
    input: {
      video_url: video,
      reference_image: image,
      negative_prompt: "blurry",
      aspect_ratio: "1:1",
      duration: 6,
      audio_setting: "origin",
      seed: 3,
    },
    absent: ["ratio", "prompt"],
  },
];

test("all new tool schemas convert to object JSON Schema", () => {
  for (const schema of [
    HappyWanVideoSchema,
    LongCatAvatarSchema,
    VolcengineLipSyncSchema,
    Wan27VideoSchema,
  ]) {
    const js = toInputJsonSchema(schema) as Record<string, unknown>;
    expect(js.type).toBe("object");
    expect(js).toHaveProperty("properties");
  }
});

test.each(routes)(
  "$tool $label routes $model and persists/polls the task",
  async ({ tool, args, model, apiType, input, absent }) => {
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(
        async () =>
          new Response(
            JSON.stringify({ code: 200, data: { taskId: "task-1" } }),
          ),
      );
    const result = await tools[tool].run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(true);
    const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(body.model).toBe(model);
    expect(body.input).toMatchObject(input);
    expect(body.callBackUrl).toBe(callback);
    for (const key of absent ?? []) {
      expect(body.input).not.toHaveProperty(key);
    }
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

const rejections: Array<[ToolName, Record<string, unknown>]> = [
  // HappyWan
  ["happywan_video", {}],
  ["happywan_video", { prompt: "x".repeat(20001) }],
  ["happywan_video", { prompt, duration: 0 }],
  ["happywan_video", { prompt, duration: 1 }],
  ["happywan_video", { prompt, duration: 46 }],
  ["happywan_video", { prompt, duration: 5.5 }],
  [
    "happywan_video",
    { prompt, reference_image_urls: Array.from({ length: 51 }, () => image) },
  ],
  [
    "happywan_video",
    { prompt, reference_video_urls: Array.from({ length: 11 }, () => video) },
  ],
  ["happywan_video", { prompt, reference_image_urls: [] }],
  ["happywan_video", { prompt, first_frame_url: "not-a-url" }],
  [
    "happywan_video",
    { prompt, first_frame_url: image, reference_image_urls: [image] },
  ],
  [
    "happywan_video",
    { prompt, last_frame_url: image, reference_audio_urls: [audio] },
  ],
  [
    "happywan_video",
    {
      prompt,
      reference_task_type: "edit",
      reference_video_urls: [video],
      aspect_ratio: "16:9",
    },
  ],
  [
    "happywan_video",
    {
      prompt,
      reference_task_type: "edit",
      reference_video_urls: [video],
      duration: 5,
    },
  ],
  ["happywan_video", { prompt, reference_task_type: "edit" }],
  ["happywan_video", { prompt, reference_task_type: "extend" }],
  ["happywan_video", { prompt, resolution: "4K" }],
  [
    "happywan_video",
    {
      prompt,
      model: "happywan/video-prime",
      resolution: "4K",
      output_format: "mov",
    },
  ],
  [
    "happywan_video",
    {
      prompt,
      model: "happywan/video-prime",
      resolution: "1080P",
      dynamic_range: "hdr",
    },
  ],
  ["happywan_video", { prompt, resolution: "1080P", dynamic_range: "sdr" }],
  ["happywan_video", { prompt, model: "happywan/video-2" }],
  [
    "happywan_video",
    {
      prompt,
      model: "happywan/video-prime",
      resolution: "1080P",
      aspect_ratio: "UHD",
    },
  ],
  ["happywan_video", { prompt, aspect_ratio: "UHD" }],
  ["happywan_video", { prompt, aspect_ratio: "DCI" }],
  [
    "happywan_video",
    {
      prompt,
      model: "happywan/video-prime",
      resolution: "4K",
      aspect_ratio: "DCI",
      first_frame_url: image,
    },
  ],
  [
    "happywan_video",
    {
      prompt,
      model: "happywan/video-prime",
      resolution: "4K",
      reference_video_urls: [video],
      reference_task_type: "extend",
      aspect_ratio: "UHD",
    },
  ],
  // LongCat Avatar
  ["longcat_avatar", { audio_url: audio }],
  ["longcat_avatar", { image_url: image }],
  [
    "longcat_avatar",
    { image_url: image, audio_url: audio, resolution: "1080p" },
  ],
  [
    "longcat_avatar",
    { image_url: image, audio_url: audio, prompt: "x".repeat(2001) },
  ],
  ["longcat_avatar", { image_url: image, audio_url: audio, seed: -1 }],
  ["longcat_avatar", { image_url: image, audio_url: audio, seed: 2147483648 }],
  ["longcat_avatar", { image_url: image, audio_url: audio, seed: 1.5 }],
  ["longcat_avatar", { image_url: "not-a-url", audio_url: audio }],
  // Volcengine lip sync
  ["volcengine_lip_sync", { audio_url: audio }],
  ["volcengine_lip_sync", { video_url: video }],
  ["volcengine_lip_sync", { video_url: video, audio_url: audio, mode: "pro" }],
  [
    "volcengine_lip_sync",
    { video_url: video, audio_url: audio, mode: "lite", open_scenedet: true },
  ],
  [
    "volcengine_lip_sync",
    { video_url: video, audio_url: audio, mode: "lite", open_scenedet: false },
  ],
  [
    "volcengine_lip_sync",
    { video_url: video, audio_url: audio, mode: "basic", align_audio: true },
  ],
  [
    "volcengine_lip_sync",
    {
      video_url: video,
      audio_url: audio,
      mode: "basic",
      align_audio_reverse: false,
    },
  ],
  [
    "volcengine_lip_sync",
    {
      video_url: video,
      audio_url: audio,
      mode: "basic",
      templ_start_seconds: 0,
    },
  ],
  [
    "volcengine_lip_sync",
    {
      video_url: video,
      audio_url: audio,
      mode: "lite",
      align_audio: false,
      align_audio_reverse: true,
    },
  ],
  [
    "volcengine_lip_sync",
    { video_url: video, audio_url: audio, templ_start_seconds: -1 },
  ],
  // Wan 2.7 Video
  ["wan_27_video", {}],
  ["wan_27_video", { mode: "text-to-video" }],
  ["wan_27_video", { prompt, mode: "text-to-video", video_url: video }],
  ["wan_27_video", { prompt, first_frame_url: image, audio_url: audio }],
  ["wan_27_video", { prompt, first_frame_url: image, ratio: "16:9" }],
  ["wan_27_video", { prompt, first_frame_url: image, aspect_ratio: "16:9" }],
  ["wan_27_video", { mode: "image-to-video", prompt }],
  ["wan_27_video", { mode: "image-to-video", prompt, last_frame_url: image }],
  ["wan_27_video", { prompt, first_frame_url: image, first_clip_url: video }],
  ["wan_27_video", { prompt, first_clip_url: video }],
  ["wan_27_video", { prompt, first_frame_url: image, duration: 1 }],
  ["wan_27_video", { prompt, first_frame_url: image, duration: 16 }],
  ["wan_27_video", { prompt, first_frame_url: image, duration: 5.5 }],
  ["wan_27_video", { prompt, first_frame_url: image, first_frame: image }],
  ["wan_27_video", { prompt, first_frame: image }],
  ["wan_27_video", { prompt, reference_video: [video], duration: 11 }],
  ["wan_27_video", { mode: "reference-to-video", prompt }],
  [
    "wan_27_video",
    { mode: "reference-to-video", prompt, reference_image: image },
  ],
  ["wan_27_video", { prompt, reference_image: image }],
  [
    "wan_27_video",
    { prompt, reference_image: [image], reference_video: Array(5).fill(video) },
  ],
  ["wan_27_video", { prompt, reference_image: Array(6).fill(image) }],
  ["wan_27_video", { prompt, reference_image: [] }],
  ["wan_27_video", { prompt, reference_image: [image], ratio: "16:9" }],
  [
    "wan_27_video",
    {
      prompt,
      reference_image: [image],
      reference_voice: audio,
      first_frame_url: image,
    },
  ],
  ["wan_27_video", { prompt, ratio: "21:9" }],
  ["wan_27_video", { prompt, aspect_ratio: "16:9" }],
  ["wan_27_video", { mode: "video-edit" }],
  ["wan_27_video", { video_url: video, duration: 1 }],
  ["wan_27_video", { video_url: video, duration: 11 }],
  ["wan_27_video", { video_url: video, reference_image: [image] }],
  ["wan_27_video", { video_url: video, ratio: "16:9" }],
  ["wan_27_video", { video_url: video, reference_video: [video] }],
  ["wan_27_video", { video_url: video, first_frame_url: image }],
  ["wan_27_video", { video_url: video, audio_url: audio }],
  [
    "wan_27_video",
    {
      mode: "reference-to-video",
      prompt,
      video_url: video,
      reference_video: [video],
    },
  ],
];

test.each(rejections)(
  "%s rejects invalid input before provider calls",
  async (toolName, args) => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const result = await tools[toolName].run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);
