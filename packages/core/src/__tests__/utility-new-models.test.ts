import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { KieAiClient } from "../kie-ai-client.js";
import { imageUpscalerTool } from "../tools/image_upscaler.js";
import { nsfwModerationTool } from "../tools/nsfw_moderation.js";
import { seed3dTool } from "../tools/seed3d.js";
import type { ToolContext, ToolDef } from "../tools/types.js";
import { videoUpscalerTool } from "../tools/video_upscaler.js";

const image = "https://example.com/image.png";
const video = "https://example.com/video.mp4";
const mesh = "https://example.com/model.glb";
const callback = "https://example.com/callback";
const prompt = "A golden retriever leaping to catch a red frisbee in a park";
let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-utility-new-models-"));
  ctx = {
    db: new TaskDatabase(join(directory, "tasks.db")),
    client: new KieAiClient({
      apiKey: "test-key",
      baseUrl: "https://provider.example/api/v1",
      timeout: 1000,
      callbackUrlFallback: callback,
    }),
    approvalContext: "test",
    getTool: () => undefined,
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
  tool: ToolDef;
  args: Record<string, unknown>;
  model: string;
  input: Record<string, unknown>;
  absent?: string[];
  apiType: string;
}

const routes: RouteCase[] = [
  {
    tool: seed3dTool,
    model: "bytedance/seed3d-3-0-image-to-3d",
    apiType: "seed3d",
    args: { front_image_url: image },
    input: {
      front_image_url: image,
      geometry_quality: "medium",
      texture: true,
      texture_resolution: "4k",
      file_format: "glb",
    },
  },
  {
    tool: seed3dTool,
    model: "bytedance/seed3d-3-0-image-to-3d",
    apiType: "seed3d",
    args: {
      front_image_url: image,
      back_image_url: "https://example.com/back.png",
      left_image_url: "https://example.com/left.png",
      right_image_url: "https://example.com/right.png",
      top_image_url: "https://example.com/top.png",
      bottom_image_url: "https://example.com/bottom.png",
      geometry_quality: "xhigh",
      face_count: 2000000,
      geometry_detail: "micro",
      texture: true,
      texture_resolution: "8k",
      file_format: "fbx",
    },
    input: {
      front_image_url: image,
      back_image_url: "https://example.com/back.png",
      left_image_url: "https://example.com/left.png",
      right_image_url: "https://example.com/right.png",
      top_image_url: "https://example.com/top.png",
      bottom_image_url: "https://example.com/bottom.png",
      geometry_quality: "xhigh",
      face_count: 2000000,
      geometry_detail: "micro",
      texture: true,
      texture_resolution: "8k",
      file_format: "fbx",
    },
  },
  {
    tool: seed3dTool,
    model: "bytedance/seed3d-3-0-image-to-3d",
    apiType: "seed3d",
    args: {
      front_image_url: image,
      texture: false,
      texture_resolution: "8k",
      file_format: "stl",
    },
    input: {
      front_image_url: image,
      geometry_quality: "medium",
      texture: false,
      file_format: "stl",
    },
    absent: ["texture_resolution"],
  },
  {
    tool: seed3dTool,
    model: "bytedance/seed3d-3-0-mesh-to-texture",
    apiType: "seed3d",
    args: {
      mesh_url: mesh,
      front_image_url: image,
      back_image_url: "https://example.com/back.png",
      texture_resolution: "8k",
      preserve_uv: true,
      file_format: "usdz",
    },
    input: {
      mesh_url: mesh,
      front_image_url: image,
      back_image_url: "https://example.com/back.png",
      texture_resolution: "8k",
      preserve_uv: true,
      file_format: "usdz",
    },
    absent: ["geometry_quality", "face_count", "geometry_detail", "texture"],
  },
  {
    tool: seed3dTool,
    model: "bytedance/seed3d-3-0-mesh-to-texture",
    apiType: "seed3d",
    args: { mesh_url: mesh, front_image_url: image },
    input: {
      mesh_url: mesh,
      front_image_url: image,
      texture_resolution: "4k",
      file_format: "glb",
    },
    absent: ["preserve_uv", "geometry_quality", "texture"],
  },
  {
    tool: imageUpscalerTool,
    model: "kie/image-upscale",
    apiType: "image-upscaler",
    args: { image_url: image },
    input: { image_url: image, upscale_factor: "2" },
  },
  {
    tool: imageUpscalerTool,
    model: "kie/image-upscale",
    apiType: "image-upscaler",
    args: { model: "kie", image_url: image, upscale_factor: "8" },
    input: { image_url: image, upscale_factor: "8" },
  },
  {
    tool: imageUpscalerTool,
    model: "recraft/crisp-upscale",
    apiType: "image-upscaler",
    args: { model: "recraft", image_url: image },
    input: { image: image },
    absent: ["image_url", "upscale_factor", "nsfw_checker"],
  },
  {
    tool: imageUpscalerTool,
    model: "recraft/crisp-upscale",
    apiType: "image-upscaler",
    args: { model: "recraft", image_url: image, nsfw_checker: false },
    input: { image: image, nsfw_checker: false },
    absent: ["image_url", "upscale_factor"],
  },
  {
    tool: videoUpscalerTool,
    model: "video/upscale",
    apiType: "video-upscaler",
    args: { video_url: video },
    input: { video_url: video, resolution: "2K" },
  },
  {
    tool: videoUpscalerTool,
    model: "video/upscale",
    apiType: "video-upscaler",
    args: { model: "kie", video_url: video, resolution: "4K" },
    input: { video_url: video, resolution: "4K" },
  },
  {
    tool: videoUpscalerTool,
    model: "topaz/video-upscale",
    apiType: "video-upscaler",
    args: { model: "topaz", video_url: video },
    input: { video_url: video, upscale_factor: "2" },
    absent: ["resolution", "nsfw_checker"],
  },
  {
    tool: videoUpscalerTool,
    model: "topaz/video-upscale",
    apiType: "video-upscaler",
    args: {
      model: "topaz",
      video_url: video,
      upscale_factor: "4",
      nsfw_checker: false,
    },
    input: { video_url: video, upscale_factor: "4", nsfw_checker: false },
    absent: ["resolution"],
  },
  {
    tool: nsfwModerationTool,
    model: "kie/nsfw-moderation",
    apiType: "nsfw-moderation",
    args: { text: prompt },
    input: { text: prompt, scene: "social" },
    absent: ["image_url"],
  },
  {
    tool: nsfwModerationTool,
    model: "kie/nsfw-moderation",
    apiType: "nsfw-moderation",
    args: { image_url: image, scene: "adult" },
    input: { image_url: image, scene: "adult" },
    absent: ["text"],
  },
  {
    tool: nsfwModerationTool,
    model: "kie/nsfw-moderation",
    apiType: "nsfw-moderation",
    args: { text: prompt, image_url: image, scene: "strict" },
    input: { text: prompt, image_url: image, scene: "strict" },
  },
];

test.each(routes.map((route) => ({ ...route, toolName: route.tool.name })))(
  "$toolName routes $model and persists/polls the task",
  async ({ tool, args, model, input, absent, apiType }) => {
    const fetchMock = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(
        async () =>
          new Response(
            JSON.stringify({ code: 200, data: { taskId: "task-1" } }),
          ),
      );
    const result = await tool.run(args, ctx);
    expect(JSON.parse(result.content[0].text)).toMatchObject({
      success: true,
      task_id: "task-1",
    });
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

const rejections: Array<[ToolDef, Record<string, unknown>]> = [
  [seed3dTool, { mesh_url: mesh }],
  [seed3dTool, { front_image_url: image, preserve_uv: true }],
  [
    seed3dTool,
    { front_image_url: image, mesh_url: mesh, geometry_quality: "high" },
  ],
  [seed3dTool, { front_image_url: image, mesh_url: mesh, face_count: 100000 }],
  [
    seed3dTool,
    { front_image_url: image, mesh_url: mesh, geometry_detail: "micro" },
  ],
  [seed3dTool, { front_image_url: image, mesh_url: mesh, texture: false }],
  [seed3dTool, { front_image_url: image, mesh_url: mesh, file_format: "stl" }],
  [seed3dTool, { front_image_url: image, file_format: "stl" }],
  [
    seed3dTool,
    {
      front_image_url: image,
      geometry_quality: "medium",
      geometry_detail: "smooth",
    },
  ],
  [seed3dTool, { front_image_url: image, geometry_detail: "micro" }],
  [
    seed3dTool,
    {
      front_image_url: image,
      geometry_quality: "low",
      geometry_detail: "smooth",
    },
  ],
  [seed3dTool, { front_image_url: image, face_count: 20000 }],
  [seed3dTool, { front_image_url: image, face_count: 1500000 }],
  [seed3dTool, { front_image_url: image, geometry_quality: "extreme" }],
  [seed3dTool, { front_image_url: "not-a-url" }],
  [
    imageUpscalerTool,
    { model: "recraft", image_url: image, upscale_factor: "2" },
  ],
  [imageUpscalerTool, { image_url: image, nsfw_checker: true }],
  [imageUpscalerTool, { image_url: image, upscale_factor: "3" }],
  [imageUpscalerTool, { model: "kie" }],
  [imageUpscalerTool, { model: "topaz", image_url: image }],
  [videoUpscalerTool, { video_url: video, upscale_factor: "2" }],
  [videoUpscalerTool, { video_url: video, nsfw_checker: false }],
  [videoUpscalerTool, { model: "topaz", video_url: video, resolution: "4K" }],
  [videoUpscalerTool, { model: "recraft", video_url: video }],
  [videoUpscalerTool, { video_url: video, resolution: "720P" }],
  [videoUpscalerTool, { model: "topaz" }],
  [nsfwModerationTool, {}],
  [nsfwModerationTool, { text: "" }],
  [nsfwModerationTool, { text: "a".repeat(12001) }],
  [nsfwModerationTool, { text: prompt, scene: "moderate" }],
  [nsfwModerationTool, { image_url: "ftp://example.com/image.png" }],
  [nsfwModerationTool, { image_url: "not-a-url" }],
];

test.each(
  rejections.map(([tool, args]) => ({
    toolName: tool.name,
    tool,
    args,
    label: JSON.stringify(args).slice(0, 80),
  })),
)("$toolName rejects $label before provider calls", async ({ tool, args }) => {
  const fetchMock = jest.spyOn(globalThis, "fetch");
  const result = await tool.run(args, ctx);
  expect(JSON.parse(result.content[0].text).success).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});
