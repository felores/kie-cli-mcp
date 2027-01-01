# Muse Image 2.0

Verified on 2027-01-01 against the official [Muse Image 2.0 contract](https://docs.kie.ai/market/muse/image-2-0.md). Playground: <https://kie.ai/muse-image-2>.

`muse_image` uses `muse/image-2-0` for text-to-image, single-image edit and multi-image combination. Creation uses `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. Each request returns exactly one image.

`prompt` is required, 1-32000 characters. `images` accepts 1-10 public http(s) URLs, referenced in the prompt as `@Image1` to `@Image10` in array order (case-sensitive). Omit for text-to-image. Data URLs and base64 are rejected by the provider.

| Size control | Behavior |
| --- | --- |
| `image_size` | Exact `WxH`, for example `1280x720`; takes priority over `aspect_ratio` and `resolution` |
| `aspect_ratio` + `resolution` | Ratio table size; `resolution` is 1K or 2K, default 1K |
| `aspect_ratio` only or none | Model picks the shape from the prompt; `resolution` has no effect |

`aspect_ratio` is auto (default), 1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9, 1:4 or 4:1. `image_size` total pixels must be 262,144 to 4,608,000 after rounding each side up to a multiple of 16, with ratio between 1:4 and 4:1.

`output_format` is webp (default), png or jpeg. `nsfw_checker` is exposed as an optional boolean from the Market playground metadata, where it defaults to true; the OpenAPI input list does not include it. `callBackUrl` is optional with the environment fallback. No paid generation was performed.
