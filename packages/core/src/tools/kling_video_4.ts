import { KlingVideo4Schema } from "../schemas/kling-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

type KlingVideo4Request = ReturnType<typeof KlingVideo4Schema.parse>;
type Kling4Route =
  | "text-to-video"
  | "image-to-video"
  | "reference-to-video"
  | "draft-to-video"
  | "keyframe-to-video";

function resolveRoute(request: KlingVideo4Request): Kling4Route {
  if (request.model === "4.5-preview") {
    if (request.draft_task_id !== undefined) return "draft-to-video";
    if (request.image_urls?.length) return "reference-to-video";
    if (request.first_frame_url) return "image-to-video";
    return "text-to-video";
  }
  if (request.model === "4.0") {
    return request.image_urls?.length ||
      request.video_urls?.length ||
      request.elements?.length ||
      request.voices?.length
      ? "reference-to-video"
      : "keyframe-to-video";
  }
  return request.image_urls?.length ||
    request.video_urls?.length ||
    request.elements?.length
    ? "reference-to-video"
    : "keyframe-to-video";
}

function resolveModel(model: KlingVideo4Request["model"], route: Kling4Route) {
  if (model === "4.5-preview") return `kling-4.5-preview/${route}`;
  if (model === "4.0") return `kling-4.0/${route}`;
  return `kling-4.0/flash-${route}`;
}

function buildInput(request: KlingVideo4Request, route: Kling4Route) {
  if (request.model === "4.5-preview") {
    if (route === "draft-to-video") {
      return compactInput({ draft_task_id: request.draft_task_id });
    }
    if (route === "reference-to-video") {
      return compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        aspect_ratio: request.aspect_ratio,
        resolution: request.resolution,
        duration: request.duration,
        draft: request.draft,
      });
    }
    if (route === "image-to-video") {
      return compactInput({
        prompt: request.prompt,
        first_frame_url: request.first_frame_url,
        last_frame_url: request.last_frame_url,
        resolution: request.resolution,
        duration: request.duration,
        draft: request.draft,
      });
    }
    return compactInput({
      prompt: request.prompt,
      aspect_ratio: request.aspect_ratio,
      resolution: request.resolution,
      duration: request.duration,
      draft: request.draft,
    });
  }

  if (request.model === "4.0") {
    if (route === "reference-to-video") {
      return compactInput({
        prompt: request.prompt,
        duration: request.duration,
        resolution: request.resolution,
        dynamic_range: request.dynamic_range,
        aspect_ratio: request.aspect_ratio,
        image_urls: request.image_urls,
        video_urls: request.video_urls,
        keep_original_sound: request.keep_original_sound,
        elements: request.elements,
        voices: request.voices,
      });
    }
    return compactInput({
      prompt: request.prompt,
      duration: request.duration,
      resolution: request.resolution,
      dynamic_range: request.dynamic_range,
      aspect_ratio: request.aspect_ratio,
      first_frame_url: request.first_frame_url,
      keyframe_urls: request.keyframe_urls,
      last_frame_url: request.last_frame_url,
    });
  }

  if (route === "reference-to-video") {
    return compactInput({
      prompt: request.prompt,
      image_urls: request.image_urls,
      video_urls: request.video_urls,
      keep_original_sound: request.keep_original_sound,
      duration: request.duration,
      resolution: request.resolution,
      aspect_ratio: request.aspect_ratio,
      elements: request.elements,
    });
  }
  return compactInput({
    prompt: request.prompt,
    duration: request.duration,
    resolution: request.resolution,
    aspect_ratio: request.aspect_ratio,
    first_frame_url: request.first_frame_url,
  });
}

export const klingVideo4Tool: ToolDef<typeof KlingVideo4Schema> = {
  name: "kling_video_4",
  description:
    "Generate Kling 4.x videos with Kling 4.5 Preview (draft, image, reference, text), Kling 4.0 (keyframe and reference with elements and voices), or Kling 4.0 Flash (keyframe and reference, 720p). Routes to the matching provider endpoint from the model and inputs; poll for results.",
  category: "video",
  schema: KlingVideo4Schema,
  async run(args, ctx) {
    try {
      const request = KlingVideo4Schema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const route = resolveRoute(request);
      const model = resolveModel(request.model, route);
      const input = buildInput(request, route);
      return await submitJobTask(ctx, {
        apiType: "kling-4-video",
        model,
        input,
        callBackUrl,
        message: `Kling ${request.model} ${route} task created successfully`,
        parameters: {
          mode: route,
          model,
          ...(request.prompt !== undefined && {
            prompt:
              request.prompt.length > 100
                ? `${request.prompt.slice(0, 100)}...`
                : request.prompt,
          }),
          ...(request.resolution !== undefined && {
            resolution: request.resolution,
          }),
          ...(request.aspect_ratio !== undefined && {
            aspect_ratio: request.aspect_ratio,
          }),
          ...(request.duration !== undefined && {
            duration: request.duration,
          }),
          ...(request.draft !== undefined && { draft: request.draft }),
        },
      });
    } catch (error) {
      return ctx.formatError("kling_video_4", error, {
        model: "4.5-preview (default), 4.0, or 4.0-flash",
        prompt:
          "Required for 4.0, 4.0-flash, and 4.5 text/reference modes; optional for 4.5 image-to-video",
        first_frame_url:
          "First-frame image URL; selects 4.5 image-to-video or 4.0/Flash keyframe-to-video",
        last_frame_url:
          "Last-frame image URL; requires first_frame_url on 4.5; not supported on Flash",
        keyframe_urls: "4.0 keyframe-to-video only; up to 8 middle frames",
        image_urls:
          "1-9 references on 4.5 (requires prompt); up to 10 on 4.0 and Flash",
        video_urls: "4.0 and Flash reference videos; up to 5",
        keep_original_sound: "4.0 and Flash; only applies with video_urls",
        elements:
          "4.0 and Flash subjects (up to 7, at most 3 video); Flash accepts type image/video, 4.0 does not",
        voices:
          "4.0 standalone voice references (up to 3); not supported on Flash",
        aspect_ratio:
          "4.5 text allows auto; 4.5 reference excludes auto; 4.5 image-to-video rejects it; Flash keyframe excludes auto",
        resolution:
          "4.5: 480p/1080p (480p with draft true); 4.0: 720p/1080p/4k; Flash: 720p only",
        duration: "4.5: 3-45; 4.0: 3-30; Flash: 3-20",
        dynamic_range: "4.0 only: sdr or hdr; hdr requires 1080p or 4k",
        draft:
          "4.5 only: 480p draft mode; cannot combine with resolution 1080p",
        draft_task_id:
          "4.5 only: converts a draft task to 1080p; no other input fields are accepted",
      });
    }
  },
};
