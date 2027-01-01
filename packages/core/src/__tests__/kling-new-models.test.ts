import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { KieAiClient } from "../kie-ai-client.js";
import { kling3TurboVideoTool } from "../tools/kling_3_turbo_video.js";
import { klingMotionControlTool } from "../tools/kling_motion_control.js";
import { klingO3VideoTool } from "../tools/kling_o3_video.js";
import { klingVideo4Tool } from "../tools/kling_video_4.js";
import type { ToolContext, ToolDef } from "../tools/types.js";

const image = "https://example.com/image.png";
const lastImage = "https://example.com/last.png";
const video = "https://example.com/video.mp4";
const audio = "https://example.com/audio.mp3";
const callback = "https://example.com/callback";
const prompt = "A cinematic product photo";

const tools = [
  klingVideo4Tool,
  klingO3VideoTool,
  klingMotionControlTool,
  kling3TurboVideoTool,
] as unknown as ToolDef[];
const toolMap = new Map(tools.map((tool) => [tool.name, tool]));

let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-kling-new-"));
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
    tool: "kling_video_4",
    model: "kling-4.5-preview/text-to-video",
    apiType: "kling-4-video",
    args: {
      prompt,
      aspect_ratio: "16:9",
      resolution: "1080p",
      duration: 5,
    },
    input: {
      prompt,
      aspect_ratio: "16:9",
      resolution: "1080p",
      duration: 5,
    },
    absent: ["model", "mode", "image_urls", "first_frame_url", "draft"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.5-preview/image-to-video",
    apiType: "kling-4-video",
    args: {
      model: "4.5-preview",
      prompt,
      first_frame_url: image,
      last_frame_url: lastImage,
      resolution: "480p",
      duration: 6,
      draft: true,
    },
    input: {
      prompt,
      first_frame_url: image,
      last_frame_url: lastImage,
      resolution: "480p",
      duration: 6,
      draft: true,
    },
    absent: ["image_urls", "aspect_ratio", "draft_task_id"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.5-preview/image-to-video",
    apiType: "kling-4-video",
    args: { model: "4.5-preview", first_frame_url: image, draft: true },
    input: { first_frame_url: image, draft: true },
    absent: ["prompt", "resolution", "aspect_ratio"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.5-preview/reference-to-video",
    apiType: "kling-4-video",
    args: {
      model: "4.5-preview",
      prompt,
      image_urls: [image, lastImage],
      aspect_ratio: "9:16",
      resolution: "1080p",
      duration: 10,
    },
    input: {
      prompt,
      image_urls: [image, lastImage],
      aspect_ratio: "9:16",
      resolution: "1080p",
      duration: 10,
    },
    absent: ["first_frame_url", "last_frame_url"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.5-preview/draft-to-video",
    apiType: "kling-4-video",
    args: { model: "4.5-preview", draft_task_id: "draft-task-1" },
    input: { draft_task_id: "draft-task-1" },
    absent: ["model", "prompt", "resolution", "duration", "draft"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.0/keyframe-to-video",
    apiType: "kling-4-video",
    args: {
      model: "4.0",
      prompt,
      first_frame_url: image,
      keyframe_urls: [lastImage],
      last_frame_url: lastImage,
      duration: 10,
      resolution: "1080p",
      dynamic_range: "hdr",
      aspect_ratio: "16:9",
    },
    input: {
      prompt,
      first_frame_url: image,
      keyframe_urls: [lastImage],
      last_frame_url: lastImage,
      duration: 10,
      resolution: "1080p",
      dynamic_range: "hdr",
      aspect_ratio: "16:9",
    },
    absent: ["image_urls", "video_urls", "elements", "voices"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.0/reference-to-video",
    apiType: "kling-4-video",
    args: {
      model: "4.0",
      prompt,
      image_urls: [image],
      video_urls: [video],
      keep_original_sound: true,
      elements: [
        {
          name: "Hero",
          image_urls: [image, lastImage],
          tag: "character",
          voice_url: audio,
        },
      ],
      voices: [{ name: "Narrator", audio_url: audio }],
      duration: 8,
      resolution: "4k",
      aspect_ratio: "auto",
      dynamic_range: "sdr",
    },
    input: {
      prompt,
      image_urls: [image],
      video_urls: [video],
      keep_original_sound: true,
      elements: [
        {
          name: "Hero",
          image_urls: [image, lastImage],
          tag: "character",
          voice_url: audio,
        },
      ],
      voices: [{ name: "Narrator", audio_url: audio }],
      duration: 8,
      resolution: "4k",
      aspect_ratio: "auto",
      dynamic_range: "sdr",
    },
    absent: ["model", "first_frame_url", "keyframe_urls", "last_frame_url"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.0/flash-keyframe-to-video",
    apiType: "kling-4-video",
    args: {
      model: "4.0-flash",
      prompt,
      first_frame_url: image,
      duration: 5,
      resolution: "720p",
      aspect_ratio: "9:16",
    },
    input: {
      prompt,
      first_frame_url: image,
      duration: 5,
      resolution: "720p",
      aspect_ratio: "9:16",
    },
    absent: ["model", "image_urls", "video_urls", "elements", "voices"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.0/flash-keyframe-to-video",
    apiType: "kling-4-video",
    args: { model: "4.0-flash", prompt },
    input: { prompt },
    absent: ["model", "first_frame_url", "aspect_ratio", "duration"],
  },
  {
    tool: "kling_video_4",
    model: "kling-4.0/flash-reference-to-video",
    apiType: "kling-4-video",
    args: {
      model: "4.0-flash",
      prompt,
      image_urls: [image],
      video_urls: [video],
      keep_original_sound: false,
      elements: [
        { name: "Hero", type: "video", video_url: video, tag: "character" },
      ],
      duration: 6,
      resolution: "720p",
      aspect_ratio: "auto",
    },
    input: {
      prompt,
      image_urls: [image],
      video_urls: [video],
      keep_original_sound: false,
      elements: [
        { name: "Hero", type: "video", video_url: video, tag: "character" },
      ],
      duration: 6,
      resolution: "720p",
      aspect_ratio: "auto",
    },
    absent: ["model", "first_frame_url", "last_frame_url", "voices"],
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/text-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "text-to-video",
      prompt,
      audio: true,
      resolution: "1080p",
      aspect_ratio: "16:9",
      duration: 8,
    },
    input: {
      prompt,
      audio: true,
      resolution: "1080p",
      aspect_ratio: "16:9",
      duration: 8,
    },
    absent: ["mode", "image_urls", "video_urls"],
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/text-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "text-to-video",
      prompt,
      customize_multi_shots: true,
      multi_prompt: [
        { prompt: "Wide shot", duration: 2 },
        { prompt: "Close up", duration: 3 },
      ],
      elements: [
        {
          name: "Fox",
          description: "A fox",
          element_input_urls: [image, lastImage],
        },
      ],
      audio: false,
      resolution: "720p",
      aspect_ratio: "9:16",
      duration: 5,
    },
    input: {
      prompt,
      customize_multi_shots: true,
      multi_prompt: [
        { prompt: "Wide shot", duration: 2 },
        { prompt: "Close up", duration: 3 },
      ],
      elements: [
        {
          name: "Fox",
          description: "A fox",
          element_input_urls: [image, lastImage],
        },
      ],
      audio: false,
      resolution: "720p",
      aspect_ratio: "9:16",
      duration: 5,
    },
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/image-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      aspect_ratio: "auto",
      duration: 5,
      resolution: "720p",
      audio: false,
    },
    input: {
      prompt,
      image_urls: [image],
      aspect_ratio: "auto",
      duration: 5,
      resolution: "720p",
      audio: false,
    },
    absent: ["mode", "video_urls"],
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/image-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "image-to-video",
      prompt,
      image_urls: [image, lastImage],
      customize_multi_shots: true,
      multi_prompt: [
        { prompt: "Wide shot", duration: 2 },
        { prompt: "Close up", duration: 3 },
      ],
      aspect_ratio: "16:9",
      resolution: "4k",
      duration: 5,
      prefer_multi_shots: false,
    },
    input: {
      prompt,
      image_urls: [image, lastImage],
      customize_multi_shots: true,
      multi_prompt: [
        { prompt: "Wide shot", duration: 2 },
        { prompt: "Close up", duration: 3 },
      ],
      aspect_ratio: "16:9",
      resolution: "4k",
      duration: 5,
      prefer_multi_shots: false,
    },
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/reference-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "reference-to-video",
      prompt,
      image_urls: [image, lastImage],
      aspect_ratio: "1:1",
      audio: true,
      resolution: "1080p",
      duration: 5,
    },
    input: {
      prompt,
      image_urls: [image, lastImage],
      aspect_ratio: "1:1",
      audio: true,
      resolution: "1080p",
      duration: 5,
    },
    absent: ["mode", "video_urls"],
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/reference-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      aspect_ratio: "auto",
      audio: false,
      resolution: "720p",
    },
    input: {
      prompt,
      video_urls: [video],
      aspect_ratio: "auto",
      audio: false,
      resolution: "720p",
    },
    absent: ["mode", "image_urls", "duration", "multi_prompt"],
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/reference-to-video",
    apiType: "kling-o3-video",
    args: {
      mode: "reference-to-video",
      prompt,
      image_urls: [image],
      video_urls: [video],
      aspect_ratio: "16:9",
      audio: false,
      duration: 5,
      resolution: "1080p",
    },
    input: {
      prompt,
      image_urls: [image],
      video_urls: [video],
      aspect_ratio: "16:9",
      audio: false,
      duration: 5,
      resolution: "1080p",
    },
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/transformation",
    apiType: "kling-o3-video",
    args: {
      mode: "transformation",
      prompt,
      video_urls: [video],
      aspect_ratio: "auto",
      resolution: "720p",
      audio: false,
    },
    input: {
      prompt,
      video_urls: [video],
      aspect_ratio: "auto",
      resolution: "720p",
      audio: false,
    },
    absent: ["mode", "image_urls", "duration"],
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/transformation",
    apiType: "kling-o3-video",
    args: {
      mode: "transformation",
      prompt,
      image_urls: [image],
      video_urls: [video],
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "1080p",
      audio: false,
    },
    input: {
      prompt,
      image_urls: [image],
      video_urls: [video],
      duration: "5",
      aspect_ratio: "16:9",
      resolution: "1080p",
      audio: false,
    },
  },
  {
    tool: "kling_o3_video",
    model: "kling-3.0-omni/transformation",
    apiType: "kling-o3-video",
    args: {
      mode: "transformation",
      prompt,
      image_urls: [image],
      video_urls: [video],
      duration: "7",
      aspect_ratio: "9:16",
      resolution: "720p",
    },
    input: {
      prompt,
      image_urls: [image],
      video_urls: [video],
      duration: "7",
      aspect_ratio: "9:16",
      resolution: "720p",
    },
  },
  {
    tool: "kling_motion_control",
    model: "kling-3.0/motion-control",
    apiType: "kling-motion-control",
    args: {
      input_urls: [image],
      video_urls: [video],
      prompt,
      mode: "1080p",
    },
    input: {
      input_urls: [image],
      video_urls: [video],
      prompt,
      mode: "1080p",
      character_orientation: "video",
    },
    absent: ["model"],
  },
  {
    tool: "kling_motion_control",
    model: "kling-3.0/motion-control",
    apiType: "kling-motion-control",
    args: { input_urls: [image], video_urls: [video] },
    input: {
      input_urls: [image],
      video_urls: [video],
      mode: "720p",
      character_orientation: "video",
    },
    absent: ["model", "prompt"],
  },
  {
    tool: "kling_motion_control",
    model: "kling-3.0/motion-control",
    apiType: "kling-motion-control",
    args: {
      model: "3.0",
      input_urls: [image],
      video_urls: [video],
      character_orientation: "image",
    },
    input: {
      input_urls: [image],
      video_urls: [video],
      mode: "720p",
      character_orientation: "image",
    },
  },
  {
    tool: "kling_motion_control",
    model: "kling-2.6/motion-control",
    apiType: "kling-motion-control",
    args: {
      model: "2.6",
      input_urls: [image],
      video_urls: [video],
      character_orientation: "image",
      mode: "1080p",
    },
    input: {
      input_urls: [image],
      video_urls: [video],
      character_orientation: "image",
      mode: "1080p",
    },
    absent: ["model"],
  },
  {
    tool: "kling_3_turbo_video",
    model: "kling/v3-turbo-text-to-video",
    apiType: "kling-3-turbo-video",
    args: {
      prompt,
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "720p",
    },
    input: {
      prompt,
      duration: "5",
      aspect_ratio: "16:9",
      resolution: "720p",
    },
    absent: ["image_urls", "model"],
  },
  {
    tool: "kling_3_turbo_video",
    model: "kling/v3-turbo-text-to-video",
    apiType: "kling-3-turbo-video",
    args: {
      prompt,
      duration: "12",
      aspect_ratio: "1:1",
      resolution: "1080p",
    },
    input: {
      prompt,
      duration: "12",
      aspect_ratio: "1:1",
      resolution: "1080p",
    },
  },
  {
    tool: "kling_3_turbo_video",
    model: "kling/v3-turbo-image-to-video",
    apiType: "kling-3-turbo-video",
    args: {
      prompt,
      image_urls: [image],
      duration: "5",
      resolution: "1080p",
    },
    input: {
      prompt,
      image_urls: [image],
      duration: "5",
      resolution: "1080p",
    },
    absent: ["aspect_ratio", "model"],
  },
  {
    tool: "kling_3_turbo_video",
    model: "kling/v3-turbo-image-to-video",
    apiType: "kling-3-turbo-video",
    args: {
      prompt,
      image_urls: [image],
      duration: 8,
      resolution: "720p",
    },
    input: {
      prompt,
      image_urls: [image],
      duration: "8",
      resolution: "720p",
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
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.success).toBe(true);
    expect(parsed.task_id).toBe("task-1");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("https://provider.example/api/v1/jobs/createTask");
    const body = JSON.parse(String(init?.body));
    expect(body.model).toBe(model);
    expect(body.input).toMatchObject(input);
    for (const key of absent ?? []) {
      expect(body.input).not.toHaveProperty(key);
    }
    expect(body.callBackUrl).toBe(callback);
    const task = await ctx.db.getTask("task-1");
    expect(task).toMatchObject({ api_type: apiType, status: "pending" });
    await ctx.client.getTaskStatus("task-1", task!.api_type);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      "/jobs/recordInfo?taskId=task-1",
    );
  },
);

test("explicit callBackUrl overrides the environment fallback", async () => {
  const custom = "https://example.com/custom-callback";
  const fetchMock = jest
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      async () =>
        new Response(JSON.stringify({ code: 200, data: { taskId: "task-1" } })),
    );
  await kling3TurboVideoTool.run(
    {
      prompt,
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "720p",
      callBackUrl: custom,
    },
    ctx,
  );
  const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
  expect(body.callBackUrl).toBe(custom);
});

const rejections: Array<[string, Record<string, unknown>]> = [
  [
    "kling_video_4",
    {
      model: "4.5-preview",
      prompt,
      image_urls: [image],
      aspect_ratio: "auto",
    },
  ],
  ["kling_video_4", { model: "4.5-preview", image_urls: [image] }],
  ["kling_video_4", { model: "4.5-preview", last_frame_url: lastImage }],
  [
    "kling_video_4",
    { model: "4.5-preview", first_frame_url: image, aspect_ratio: "16:9" },
  ],
  [
    "kling_video_4",
    { model: "4.5-preview", prompt, draft: true, resolution: "1080p" },
  ],
  ["kling_video_4", { model: "4.5-preview", draft_task_id: "draft-1", prompt }],
  [
    "kling_video_4",
    {
      model: "4.5-preview",
      prompt,
      image_urls: Array.from({ length: 10 }, () => image),
    },
  ],
  ["kling_video_4", { model: "4.5-preview", prompt, resolution: "720p" }],
  ["kling_video_4", { model: "4.0", draft_task_id: "draft-1" }],
  [
    "kling_video_4",
    { model: "4.0", prompt, dynamic_range: "hdr", resolution: "720p" },
  ],
  ["kling_video_4", { model: "4.0", prompt, dynamic_range: "hdr" }],
  ["kling_video_4", { model: "4.0", prompt, duration: 31 }],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      first_frame_url: image,
      voices: [{ name: "Narrator", audio_url: audio }],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      elements: [
        { name: "Hero", type: "image", image_urls: [image, lastImage] },
      ],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      elements: [
        { name: "Hero", image_urls: [image, lastImage], video_url: video },
      ],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      elements: [
        {
          name: "Hero",
          image_urls: [image, lastImage],
          tag: "prop",
          voice_url: audio,
        },
      ],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      elements: [{ name: "image_1", image_urls: [image, lastImage] }],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      elements: [
        { name: "Hero", image_urls: [image, lastImage] },
        { name: "hero", image_urls: [image, lastImage] },
      ],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      elements: [{ name: "Hero", image_urls: [image, lastImage] }],
      voices: [{ name: "HERO", audio_url: audio }],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      video_urls: Array.from({ length: 5 }, () => video),
      elements: [{ name: "Hero", video_url: video }],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0",
      prompt,
      image_urls: Array.from({ length: 10 }, () => image),
      video_urls: Array.from({ length: 5 }, () => video),
      elements: [{ name: "Hero", image_urls: [image, lastImage] }],
    },
  ],
  ["kling_video_4", { model: "4.0-flash", prompt, keyframe_urls: [image] }],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      first_frame_url: image,
      aspect_ratio: "auto",
    },
  ],
  [
    "kling_video_4",
    { model: "4.0-flash", prompt, first_frame_url: image, resolution: "1080p" },
  ],
  ["kling_video_4", { model: "4.0-flash", prompt, duration: 21 }],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      voices: [{ name: "Narrator", audio_url: audio }],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      image_urls: [image],
      first_frame_url: image,
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      elements: [
        { name: "Hero", type: "video", image_urls: [image, lastImage] },
      ],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      elements: [{ name: "Hero", video_url: video }],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      elements: [
        { name: "Hero", type: "video", video_url: video, tag: "prop" },
      ],
    },
  ],
  [
    "kling_video_4",
    {
      model: "4.0-flash",
      prompt,
      image_urls: [image],
      video_urls: Array.from({ length: 5 }, () => video),
      elements: [{ name: "Hero", type: "video", video_url: video }],
    },
  ],
  ["kling_o3_video", { prompt }],
  ["kling_o3_video", { mode: "text-to-video", prompt, image_urls: [image] }],
  ["kling_o3_video", { mode: "text-to-video", prompt, video_urls: [video] }],
  ["kling_o3_video", { mode: "text-to-video", prompt, aspect_ratio: "auto" }],
  ["kling_o3_video", { mode: "image-to-video", prompt }],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image, lastImage, image],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      video_urls: [video],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      customize_multi_shots: true,
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      aspect_ratio: "16:9",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      customize_multi_shots: true,
      prefer_multi_shots: true,
      multi_prompt: [{ prompt: "Wide shot", duration: 2 }],
      aspect_ratio: "16:9",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "text-to-video",
      prompt,
      customize_multi_shots: true,
      multi_prompt: [
        { prompt: "Wide shot", duration: 8 },
        { prompt: "Close up", duration: 8 },
      ],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "text-to-video",
      prompt,
      multi_prompt: [{ prompt: "Wide shot", duration: 2 }],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "text-to-video",
      prompt,
      customize_multi_shots: true,
      multi_prompt: Array.from({ length: 7 }, () => ({
        prompt: "Wide shot",
        duration: 1,
      })),
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "text-to-video",
      prompt,
      customize_multi_shots: true,
      multi_prompt: [],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "text-to-video",
      prompt,
      customize_multi_shots: true,
      multi_prompt: [{ prompt: "Wide shot", duration: 13 }],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "text-to-video",
      prompt,
      customize_multi_shots: true,
      multi_prompt: [{ prompt: "x".repeat(513), duration: 2 }],
    },
  ],
  ["kling_o3_video", { mode: "reference-to-video", prompt }],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      image_urls: Array.from({ length: 8 }, () => image),
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      aspect_ratio: "16:9",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      aspect_ratio: "auto",
      duration: 5,
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      aspect_ratio: "auto",
      audio: true,
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      image_urls: [image],
      aspect_ratio: "auto",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      image_urls: [image],
      aspect_ratio: "16:9",
      customize_multi_shots: false,
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video, video],
      aspect_ratio: "auto",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      video_urls: [video],
      image_urls: Array.from({ length: 5 }, () => image),
      aspect_ratio: "16:9",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "reference-to-video",
      prompt,
      image_urls: [image],
      aspect_ratio: "auto",
    },
  ],
  ["kling_o3_video", { mode: "transformation", prompt }],
  [
    "kling_o3_video",
    {
      mode: "transformation",
      prompt,
      video_urls: [video],
      aspect_ratio: "16:9",
    },
  ],
  [
    "kling_o3_video",
    { mode: "transformation", prompt, video_urls: [video], duration: 5 },
  ],
  [
    "kling_o3_video",
    {
      mode: "transformation",
      prompt,
      video_urls: [video],
      image_urls: [image],
      aspect_ratio: "auto",
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "transformation",
      prompt,
      video_urls: [video],
      customize_multi_shots: false,
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "transformation",
      prompt,
      video_urls: [video],
      image_urls: Array.from({ length: 5 }, () => image),
      aspect_ratio: "16:9",
    },
  ],
  [
    "kling_o3_video",
    { mode: "transformation", prompt, video_urls: [video, video] },
  ],
  ["kling_o3_video", { mode: "text-to-video", prompt: "   " }],
  ["kling_o3_video", { mode: "text-to-video", prompt: "x".repeat(3073) }],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      elements: [
        {
          name: "Hero",
          description: "A hero",
          element_input_urls: [image, lastImage],
          start_time: 5000,
          end_time: 5000,
        },
      ],
    },
  ],
  [
    "kling_o3_video",
    {
      mode: "image-to-video",
      prompt,
      image_urls: [image],
      elements: [
        { name: "Hero", description: "A hero", element_input_urls: [] },
      ],
    },
  ],
  [
    "kling_motion_control",
    { model: "2.6", input_urls: [image], video_urls: [video] },
  ],
  ["kling_motion_control", { video_urls: [video] }],
  ["kling_motion_control", { input_urls: [image] }],
  [
    "kling_motion_control",
    { input_urls: [image, lastImage], video_urls: [video] },
  ],
  ["kling_motion_control", { input_urls: [image], video_urls: [video, video] }],
  [
    "kling_motion_control",
    {
      input_urls: [image],
      video_urls: [video],
      prompt: "x".repeat(2501),
    },
  ],
  [
    "kling_motion_control",
    { input_urls: [image], video_urls: [video], mode: "1080" },
  ],
  [
    "kling_motion_control",
    {
      input_urls: [image],
      video_urls: [video],
      character_orientation: "photo",
    },
  ],
  [
    "kling_3_turbo_video",
    { duration: 5, aspect_ratio: "16:9", resolution: "720p" },
  ],
  ["kling_3_turbo_video", { prompt, aspect_ratio: "16:9", resolution: "720p" }],
  ["kling_3_turbo_video", { prompt, duration: 5, aspect_ratio: "16:9" }],
  ["kling_3_turbo_video", { prompt, duration: 5, resolution: "720p" }],
  [
    "kling_3_turbo_video",
    { prompt, duration: 2, aspect_ratio: "16:9", resolution: "720p" },
  ],
  [
    "kling_3_turbo_video",
    { prompt, duration: "16", aspect_ratio: "16:9", resolution: "720p" },
  ],
  [
    "kling_3_turbo_video",
    { prompt, duration: "abc", aspect_ratio: "16:9", resolution: "720p" },
  ],
  [
    "kling_3_turbo_video",
    { prompt, duration: 5, aspect_ratio: "auto", resolution: "720p" },
  ],
  [
    "kling_3_turbo_video",
    { prompt, duration: 5, aspect_ratio: "4:3", resolution: "720p" },
  ],
  [
    "kling_3_turbo_video",
    {
      prompt,
      image_urls: [image],
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "720p",
    },
  ],
  [
    "kling_3_turbo_video",
    {
      prompt,
      image_urls: [image, lastImage],
      duration: 5,
      resolution: "720p",
    },
  ],
  [
    "kling_3_turbo_video",
    { prompt, image_urls: [], duration: 5, resolution: "720p" },
  ],
  [
    "kling_3_turbo_video",
    { prompt, duration: 5, aspect_ratio: "16:9", resolution: "480p" },
  ],
  [
    "kling_3_turbo_video",
    {
      prompt: "x".repeat(2501),
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "720p",
    },
  ],
  [
    "kling_3_turbo_video",
    {
      prompt,
      duration: 5,
      aspect_ratio: "16:9",
      resolution: "720p",
      negative_prompt: "blur",
    },
  ],
];

test.each(rejections)(
  "%s rejects invalid intent before provider calls",
  async (tool, args) => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const result = await toolMap.get(tool)!.run(args, ctx);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);
