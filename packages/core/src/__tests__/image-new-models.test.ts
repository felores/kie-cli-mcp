import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { jest } from "@jest/globals";
import { TaskDatabase } from "../database.js";
import { KieAiClient } from "../kie-ai-client.js";
import { flux3ImageTool } from "../tools/flux3_image.js";
import { ideogramImageTool } from "../tools/ideogram_image.js";
import { klingImageTool } from "../tools/kling_image.js";
import { minimaxH3ImageTool } from "../tools/minimax_h3_image.js";
import { museImageTool } from "../tools/muse_image.js";
import type { ToolContext, ToolDef } from "../tools/types.js";

const image = "https://example.com/image.png";
const callback = "https://example.com/callback";
const prompt = "A cinematic product photo";

type ToolName =
  | "flux3_image"
  | "kling_image"
  | "minimax_h3_image"
  | "ideogram_image"
  | "muse_image";

const tools: Record<ToolName, ToolDef> = {
  flux3_image: flux3ImageTool,
  kling_image: klingImageTool,
  minimax_h3_image: minimaxH3ImageTool,
  ideogram_image: ideogramImageTool,
  muse_image: museImageTool,
};

let directory: string;
let ctx: ToolContext;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kie-image-new-"));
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
  tool: ToolName;
  args: Record<string, unknown>;
  model: string;
  input: Record<string, unknown>;
  apiType: string;
  absent?: string[];
}

const routes: RouteCase[] = [
  {
    tool: "flux3_image",
    model: "flux-3/klein-text-to-image",
    apiType: "flux3-image",
    args: { prompt },
    input: {
      prompt,
      aspect_ratio: "1:1",
      resolution: "1K",
      output_format: "png",
      num_images: 1,
      enhance_prompt: true,
    },
  },
  {
    tool: "flux3_image",
    model: "flux-3/klein-edit-image",
    apiType: "flux3-image",
    args: {
      prompt,
      image_urls: [image],
      resolution: "2K",
      width: 1024,
      height: 1024,
      output_format: "webp",
      num_images: 2,
      seed: 7,
      enhance_prompt: false,
      nsfw_checker: true,
    },
    input: {
      prompt,
      image_urls: [image],
      aspect_ratio: "auto",
      resolution: "2K",
      width: 1024,
      height: 1024,
      output_format: "webp",
      num_images: 2,
      seed: 7,
      enhance_prompt: false,
      nsfw_checker: true,
    },
  },
  {
    tool: "kling_image",
    model: "kling-4-0/long-image",
    apiType: "kling-image",
    args: {
      skill: "ecommerce",
      prompt: "A product page for @image_1",
      image_urls: [image],
      resolution: "1k",
    },
    input: {
      skill: "ecommerce",
      prompt: "A product page for @image_1",
      image_urls: [image],
      length: "medium",
      resolution: "1k",
    },
  },
  {
    tool: "kling_image",
    model: "kling-4-0/long-image",
    apiType: "kling-image",
    args: {
      skill: "webpage",
      prompt: "A landing page using @style and @subject",
      style_image: image,
      subject_image: image,
    },
    input: {
      skill: "webpage",
      prompt: "A landing page using @style and @subject",
      style_image: image,
      subject_image: image,
      resolution: "2k",
    },
    absent: ["length", "image_urls"],
  },
  {
    tool: "kling_image",
    model: "kling-4-0/image",
    apiType: "kling-image",
    args: { prompt },
    input: {
      prompt,
      mode: "default",
      resolution: "2k",
      aspect_ratio: "auto",
      count: 1,
    },
    absent: ["elements", "image_urls"],
  },
  {
    tool: "kling_image",
    model: "kling-4-0/image",
    apiType: "kling-image",
    args: {
      prompt,
      mode: "series",
      count: 3,
      resolution: "8k",
      aspect_ratio: "16:9",
      image_urls: [image],
      elements: [
        {
          name: "Hero",
          image_urls: [image, image],
          tag: "character",
          description: "A hero",
        },
      ],
    },
    input: {
      prompt,
      mode: "series",
      count: 3,
      resolution: "8k",
      aspect_ratio: "16:9",
      image_urls: [image],
      elements: [
        {
          name: "Hero",
          image_urls: [image, image],
          tag: "character",
          description: "A hero",
        },
      ],
    },
  },
  {
    tool: "minimax_h3_image",
    model: "minimax-h3/text-to-image",
    apiType: "minimax-h3-image",
    args: { prompt },
    input: {
      prompt,
      aspect_ratio: "auto",
      resolution: "2K",
      expand_prompt: true,
      output_format: "png",
    },
  },
  {
    tool: "minimax_h3_image",
    model: "minimax-h3/image-edit",
    apiType: "minimax-h3-image",
    args: {
      prompt,
      image_urls: [image],
      aspect_ratio: "16:9",
      resolution: "4K",
      expand_prompt: false,
      output_format: "jpeg",
      seed: 9,
    },
    input: {
      prompt,
      image_urls: [image],
      aspect_ratio: "16:9",
      resolution: "4K",
      expand_prompt: false,
      output_format: "jpeg",
      seed: 9,
    },
  },
  {
    tool: "minimax_h3_image",
    model: "minimax-h3/text-to-image",
    apiType: "minimax-h3-image",
    args: { prompt, width: 1920, height: 1080 },
    input: {
      prompt,
      width: 1920,
      height: 1080,
      expand_prompt: true,
      output_format: "png",
    },
    absent: ["aspect_ratio", "resolution"],
  },
  {
    tool: "ideogram_image",
    model: "ideogram/v3-text-to-image",
    apiType: "ideogram-image",
    args: {
      prompt,
      rendering_speed: "TURBO",
      style: "GENERAL",
      expand_prompt: false,
      image_size: "square_hd",
      seed: 42,
      negative_prompt: "blurry",
    },
    input: {
      prompt,
      rendering_speed: "TURBO",
      style: "GENERAL",
      expand_prompt: false,
      image_size: "square_hd",
      seed: 42,
      negative_prompt: "blurry",
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/v3-edit",
    apiType: "ideogram-image",
    args: {
      model: "v3",
      operation: "edit",
      prompt,
      image_url: image,
      mask_url: image,
      rendering_speed: "QUALITY",
      expand_prompt: true,
      seed: 1,
    },
    input: {
      prompt,
      image_url: image,
      mask_url: image,
      rendering_speed: "QUALITY",
      expand_prompt: true,
      seed: 1,
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/v3-remix",
    apiType: "ideogram-image",
    args: {
      model: "v3",
      operation: "remix",
      prompt,
      image_url: image,
      strength: 0.8,
      style: "REALISTIC",
      image_size: "landscape_16_9",
      num_images: "2",
      negative_prompt: "blur",
    },
    input: {
      prompt,
      image_url: image,
      strength: 0.8,
      style: "REALISTIC",
      image_size: "landscape_16_9",
      num_images: "2",
      negative_prompt: "blur",
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/character",
    apiType: "ideogram-image",
    args: {
      model: "character",
      prompt,
      reference_image_urls: [image],
      style: "FICTION",
      num_images: "2",
      image_size: "portrait_4_3",
      negative_prompt: "blur",
    },
    input: {
      prompt,
      reference_image_urls: [image],
      style: "FICTION",
      num_images: "2",
      image_size: "portrait_4_3",
      negative_prompt: "blur",
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/character-edit",
    apiType: "ideogram-image",
    args: {
      model: "character",
      operation: "edit",
      prompt,
      image_url: image,
      mask_url: image,
      reference_image_urls: [image],
      style: "REALISTIC",
      seed: 3,
    },
    input: {
      prompt,
      image_url: image,
      mask_url: image,
      reference_image_urls: [image],
      style: "REALISTIC",
      seed: 3,
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/character-remix",
    apiType: "ideogram-image",
    args: {
      model: "character",
      operation: "remix",
      prompt,
      image_url: image,
      reference_image_urls: [image],
      strength: 0.8,
      image_size: "square",
      num_images: "3",
      negative_prompt: "blur",
      image_urls: [image],
      reference_mask_urls: image,
    },
    input: {
      prompt,
      image_url: image,
      reference_image_urls: [image],
      strength: 0.8,
      image_size: "square",
      num_images: "3",
      negative_prompt: "blur",
      image_urls: [image],
      reference_mask_urls: image,
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/v4-6-dev-text-to-image",
    apiType: "ideogram-image",
    args: { model: "v4.6", prompt },
    input: { prompt, enable_prompt_expansion: true },
    absent: ["image_size"],
  },
  {
    tool: "ideogram_image",
    model: "ideogram/v4-6-dev-text-to-image",
    apiType: "ideogram-image",
    args: {
      model: "v4.6",
      prompt,
      image_size: "auto",
      enable_prompt_expansion: false,
      seed: 5,
    },
    input: {
      prompt,
      image_size: "auto",
      enable_prompt_expansion: false,
      seed: 5,
    },
  },
  {
    tool: "ideogram_image",
    model: "ideogram/v4-6-dev-edit",
    apiType: "ideogram-image",
    args: {
      model: "v4.6",
      operation: "edit",
      prompt,
      image_url: image,
      reference_image_urls: [image],
      custom_image_size: { width: 3072, height: 2048 },
      seed: 8,
    },
    input: {
      prompt,
      image_url: image,
      reference_image_urls: [image],
      image_size: { width: 3072, height: 2048 },
      seed: 8,
    },
    absent: ["custom_image_size"],
  },
  {
    tool: "muse_image",
    model: "muse/image-2-0",
    apiType: "muse-image",
    args: { prompt },
    input: {
      prompt,
      aspect_ratio: "auto",
      resolution: "1K",
      output_format: "webp",
    },
  },
  {
    tool: "muse_image",
    model: "muse/image-2-0",
    apiType: "muse-image",
    args: {
      prompt,
      images: [image],
      aspect_ratio: "16:9",
      resolution: "2K",
      output_format: "png",
      nsfw_checker: true,
    },
    input: {
      prompt,
      images: [image],
      aspect_ratio: "16:9",
      resolution: "2K",
      output_format: "png",
      nsfw_checker: true,
    },
  },
  {
    tool: "muse_image",
    model: "muse/image-2-0",
    apiType: "muse-image",
    args: { prompt, image_size: "1280x720", output_format: "jpeg" },
    input: { prompt, image_size: "1280x720", output_format: "jpeg" },
    absent: ["aspect_ratio", "resolution", "images"],
  },
];

test.each(routes)(
  "$tool routes $model and persists/polls the task",
  async ({ tool, args, model, input, apiType, absent }) => {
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
    for (const key of absent ?? []) {
      expect(body.input).not.toHaveProperty(key);
    }
    expect(body.callBackUrl).toBe(callback);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      "https://provider.example/api/v1/jobs/createTask",
    );
    const task = await ctx.db.getTask("task-1");
    expect(task).toMatchObject({ api_type: apiType, status: "pending" });
    await ctx.client.getTaskStatus("task-1", task?.api_type);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      "/jobs/recordInfo?taskId=task-1",
    );
  },
);

const rejections: Array<[ToolName, Record<string, unknown>]> = [
  ["flux3_image", { prompt, aspect_ratio: "auto" }],
  ["flux3_image", { prompt, width: 1024 }],
  ["flux3_image", { prompt, width: 4096, height: 512 }],
  ["flux3_image", { prompt, image_urls: Array(11).fill(image) }],
  ["flux3_image", { prompt: "" }],
  ["kling_image", { skill: "ecommerce", prompt }],
  [
    "kling_image",
    { skill: "ecommerce", prompt, image_urls: [image, image, image, image] },
  ],
  ["kling_image", { skill: "webpage", prompt, image_urls: [image] }],
  ["kling_image", { skill: "webpage", prompt, length: "long" }],
  [
    "kling_image",
    { skill: "ecommerce", prompt, image_urls: [image], style_image: image },
  ],
  [
    "kling_image",
    {
      skill: "ecommerce",
      prompt,
      image_urls: [image],
      resolution: "4k",
    },
  ],
  [
    "kling_image",
    { skill: "ecommerce", prompt, image_urls: [image], count: 2 },
  ],
  [
    "kling_image",
    { skill: "ecommerce", prompt, image_urls: [image], mode: "series" },
  ],
  ["kling_image", { prompt, resolution: "1k" }],
  ["kling_image", { prompt, mode: "series" }],
  ["kling_image", { prompt, mode: "series", count: 1 }],
  ["kling_image", { prompt, count: 10 }],
  ["kling_image", { prompt, style_image: image }],
  [
    "kling_image",
    { prompt, elements: [{ name: "Hero", image_urls: [image] }] },
  ],
  [
    "kling_image",
    {
      prompt,
      image_urls: Array(9).fill(image),
      elements: [
        { name: "Hero", image_urls: [image, image] },
        { name: "Villain", image_urls: [image, image] },
      ],
    },
  ],
  [
    "kling_image",
    { prompt, elements: [{ name: "image_1", image_urls: [image, image] }] },
  ],
  [
    "kling_image",
    {
      prompt,
      elements: [
        { name: "Hero", image_urls: [image, image] },
        { name: "hero", image_urls: [image, image] },
      ],
    },
  ],
  ["minimax_h3_image", { prompt, width: 1920 }],
  ["minimax_h3_image", { prompt, width: 1920, height: 1080, resolution: "2K" }],
  [
    "minimax_h3_image",
    { prompt, width: 1920, height: 1080, aspect_ratio: "16:9" },
  ],
  ["minimax_h3_image", { prompt, width: 100, height: 100 }],
  ["minimax_h3_image", { prompt, width: 4000, height: 1000 }],
  ["minimax_h3_image", { prompt, image_urls: Array(17).fill(image) }],
  ["ideogram_image", { model: "v4.6", operation: "remix", prompt }],
  [
    "ideogram_image",
    { model: "v3", operation: "edit", prompt, image_url: image },
  ],
  ["ideogram_image", { model: "character", prompt }],
  [
    "ideogram_image",
    {
      model: "character",
      operation: "edit",
      prompt,
      image_url: image,
      mask_url: image,
    },
  ],
  ["ideogram_image", { model: "v3", prompt, image_url: image }],
  [
    "ideogram_image",
    {
      model: "character",
      prompt,
      reference_image_urls: [image],
      mask_url: image,
    },
  ],
  ["ideogram_image", { model: "v3", prompt, image_size: "auto" }],
  [
    "ideogram_image",
    {
      model: "v3",
      prompt,
      custom_image_size: { width: 1024, height: 1024 },
    },
  ],
  [
    "ideogram_image",
    {
      model: "v4.6",
      prompt,
      custom_image_size: { width: 1024, height: 1024 },
      image_size: "square_hd",
    },
  ],
  ["ideogram_image", { model: "v4.6", prompt, image_size: "custom" }],
  [
    "ideogram_image",
    {
      model: "v4.6",
      prompt,
      custom_image_size: { width: 1000, height: 1000 },
    },
  ],
  ["ideogram_image", { model: "v3", prompt, style: "FICTION" }],
  [
    "ideogram_image",
    {
      model: "character",
      prompt,
      reference_image_urls: [image],
      style: "GENERAL",
    },
  ],
  ["ideogram_image", { model: "v4.6", prompt, rendering_speed: "TURBO" }],
  [
    "ideogram_image",
    {
      model: "character",
      operation: "edit",
      prompt,
      image_url: image,
      mask_url: image,
      reference_image_urls: [image, image],
    },
  ],
  [
    "ideogram_image",
    {
      model: "v4.6",
      operation: "edit",
      prompt,
      image_url: image,
      reference_image_urls: [image, image, image, image, image],
    },
  ],
  [
    "ideogram_image",
    {
      model: "character",
      operation: "remix",
      prompt,
      image_url: image,
      reference_image_urls: [image],
      strength: 0.05,
    },
  ],
  ["muse_image", { prompt, aspect_ratio: "1:8" }],
  ["muse_image", { prompt, resolution: "4K" }],
  ["muse_image", { prompt, images: Array(11).fill(image) }],
  ["muse_image", { prompt, output_format: "gif" }],
  ["muse_image", { prompt, image_size: "100x100" }],
  ["muse_image", { prompt, image_size: "2500x500" }],
  ["muse_image", { prompt, image_size: "abc" }],
  ["muse_image", { prompt: "" }],
];

test.each(rejections)(
  "%s rejects invalid intent before provider calls",
  async (tool, args) => {
    const fetchMock = jest.spyOn(globalThis, "fetch");
    const result = await tools[tool].run(args, ctx);
    expect(JSON.parse(result.content[0].text).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  },
);
