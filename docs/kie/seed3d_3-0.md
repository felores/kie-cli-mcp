# Seed3D 3.0 (image to 3D and mesh to texture)

Verified on 2027-01-01 against the official [image-to-3d](https://docs.kie.ai/market/bytedance/seed3d-3-0-image-to-3d.md) and [mesh-to-texture](https://docs.kie.ai/market/bytedance/seed3d-3-0-mesh-to-texture.md) contracts. Playground: <https://kie.ai/seed3d-3-0>.

`seed3d` uses `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. Mode is selected from the arguments: `mesh_url` present routes to `bytedance/seed3d-3-0-mesh-to-texture`; otherwise it routes to `bytedance/seed3d-3-0-image-to-3d`.

Both models require `front_image_url`. Optional same-object views are `back_image_url`, `left_image_url`, `right_image_url`, `top_image_url` and `bottom_image_url`. All image and mesh URLs are http(s) URLs up to 2048 characters. `callBackUrl` is optional with the `KIE_AI_CALLBACK_URL` fallback.

## Image to 3D

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `front_image_url` | URL | required | Front photo of one object on a plain background |
| `back_image_url`, `left_image_url`, `right_image_url`, `top_image_url`, `bottom_image_url` | URL | none | Optional views of the same object |
| `geometry_quality` | enum | `medium` | `low`, `medium`, `high`, `xhigh` or `ultra` |
| `face_count` | integer | model decides | Ranges by quality: low 10,000-500,000; medium 30,000-1,000,000; high 30,000-2,000,000; xhigh 1,500,000-2,500,000; ultra 2,000,000-3,500,000 |
| `geometry_detail` | enum | none | `micro` or `smooth`; only with `geometry_quality` `high`, `xhigh` or `ultra` |
| `texture` | boolean | `true` | `false` builds an untextured white model, ignores `texture_resolution` and enables `file_format` `stl` |
| `texture_resolution` | enum | `4k` | `4k` or `8k`; ignored when `texture` is `false` |
| `file_format` | enum | `glb` | `glb`, `obj`, `usd`, `usdz`, `fbx`, `3mf`, or `stl` only when `texture` is `false` |

`mesh_url` and `preserve_uv` belong to mesh-to-texture only and are rejected in image-to-3d mode.

## Mesh to texture

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `mesh_url` | URL | required in this mode | Direct link to an untextured GLB file; ZIP archives and other 3D formats are not supported |
| `front_image_url` | URL | required | Front photo of the same object, used to paint the texture |
| `back_image_url`, `left_image_url`, `right_image_url`, `top_image_url`, `bottom_image_url` | URL | none | Optional views of the same object |
| `texture_resolution` | enum | `4k` | `4k` or `8k` |
| `preserve_uv` | boolean | none | Keep the UV coordinates of the input model |
| `file_format` | enum | `glb` | `glb`, `obj`, `usd`, `usdz`, `fbx` or `3mf` |

`geometry_quality`, `face_count`, `geometry_detail` and `texture` belong to image-to-3d only and are rejected in mesh-to-texture mode.

## Output and errors

Successful tasks return `resultJson` with one ZIP file in `resultUrls` containing the model in the selected `file_format`. Output links are temporary. Parameter errors return `code` 422 immediately and create no task; failed tasks are not charged. Latency measured by Kie.ai over 7 days is P50 179.5s and P90 245.8s, so prefer an HTTPS `callBackUrl` or polling timeouts of at least 540s for production. Pricing remains unknown and no paid generation was performed.
