import { Seed3DSchema } from "../schemas/utility-new.js";
import { compactInput, submitJobTask } from "./job-submit.js";
import type { ToolDef } from "./types.js";

export const seed3dTool: ToolDef<typeof Seed3DSchema> = {
  name: "seed3d",
  description:
    "Generate a textured 3D model from photos of an object with Seed3D 3.0 (image-to-3d), or paint PBR textures onto an untextured GLB mesh (mesh-to-texture when mesh_url is provided)",
  category: "utility",
  schema: Seed3DSchema,
  async run(args, ctx) {
    try {
      const request = Seed3DSchema.parse(args);
      const callBackUrl = ctx.getCallbackUrl(request.callBackUrl);
      const isMeshMode = Boolean(request.mesh_url);
      const model = isMeshMode
        ? "bytedance/seed3d-3-0-mesh-to-texture"
        : "bytedance/seed3d-3-0-image-to-3d";
      const views = {
        front_image_url: request.front_image_url,
        back_image_url: request.back_image_url,
        left_image_url: request.left_image_url,
        right_image_url: request.right_image_url,
        top_image_url: request.top_image_url,
        bottom_image_url: request.bottom_image_url,
      };
      const texture = request.texture ?? true;
      const input = isMeshMode
        ? compactInput({
            mesh_url: request.mesh_url,
            ...views,
            texture_resolution: request.texture_resolution ?? "4k",
            preserve_uv: request.preserve_uv,
            file_format: request.file_format ?? "glb",
          })
        : compactInput({
            ...views,
            geometry_quality: request.geometry_quality ?? "medium",
            face_count: request.face_count,
            geometry_detail: request.geometry_detail,
            texture,
            texture_resolution: texture
              ? (request.texture_resolution ?? "4k")
              : undefined,
            file_format: request.file_format ?? "glb",
          });

      return await submitJobTask(ctx, {
        apiType: "seed3d",
        model,
        input,
        callBackUrl,
        message: `Seed3D 3.0 ${isMeshMode ? "mesh-to-texture" : "image-to-3d"} task created successfully`,
        parameters: {
          mode: isMeshMode ? "mesh-to-texture" : "image-to-3d",
          model,
          ...input,
        },
      });
    } catch (error) {
      return ctx.formatError("seed3d", error, {
        front_image_url:
          "Required: publicly accessible front image of the object (http(s) URL, max 2048 characters)",
        mesh_url:
          "Optional: direct GLB URL of an untextured model; when present, routes to mesh-to-texture",
        geometry_quality:
          "Image-to-3d only: low, medium (default), high, xhigh or ultra",
        geometry_detail:
          "Image-to-3d only: micro or smooth; requires geometry_quality high, xhigh or ultra",
        face_count:
          "Image-to-3d only: target face count within the range for the selected geometry_quality",
        texture:
          "Image-to-3d only: true (default) for textured PBR model, false for untextured white model",
        texture_resolution: "4k (default) or 8k",
        file_format:
          "glb (default), obj, usd, usdz, fbx or 3mf; stl is image-to-3d only with texture: false",
        preserve_uv:
          "Mesh-to-texture only: keep the UV coordinates of the input model",
        callBackUrl:
          "Optional: URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
      });
    }
  },
};
