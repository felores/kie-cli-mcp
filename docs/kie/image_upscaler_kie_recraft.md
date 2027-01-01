# Image upscalers (Kie and Recraft)

Verified on 2027-01-01 against the official [Kie Image Upscale](https://docs.kie.ai/market/kie/image-upscale.md), [Recraft Crisp Upscale](https://docs.kie.ai/market/recraft/crisp-upscale.md) and [Kie Image Upscaler](https://kie.ai/image-upscaler) contracts. Market pages: <https://kie.ai/image-upscaler> and <https://kie.ai/recraft-crisp-upscale>.

`image_upscaler` routes by `model`, which defaults to `"kie"`. Both models use `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. `callBackUrl` is optional with the `KIE_AI_CALLBACK_URL` fallback.

| `model` | Provider model ID | Input fields |
| --- | --- | --- |
| `kie` (default) | `kie/image-upscale` | `image_url`, `upscale_factor` |
| `recraft` | `recraft/crisp-upscale` | `image` (mapped from `image_url`), `nsfw_checker` |

## Kie Image Upscaler

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `image_url` | URL | required | Publicly downloadable HTTP(S) URL: JPG, PNG, WEBP or GIF (first frame only), up to 20 MB |
| `upscale_factor` | string enum | `"2"` | `"1"` (same-size denoise and sharpen), `"2"`, `"4"` or `"8"`; multiplies width and height and keeps the aspect ratio |

Output must stay within 67,108,864 total pixels (about 8192x8192) and 16,384 px per side; larger requests are rejected with code 422. Output width and height equal the input multiplied by `upscale_factor`, and format follows the input (JPG to JPG, WEBP to WEBP, others to PNG; transparent backgrounds become white). Result URLs expire after about 14 days. `nsfw_checker` is rejected in this mode.

## Recraft Crisp Upscale

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `image` | URL | required | The tool sends `image_url` under the provider field name `image`. JPG, PNG or WEBP up to 10 MB |
| `nsfw_checker` | boolean | provider playground default `true` | Optional provider NSFW filter setting listed on the Recraft market page; omitted unless provided |

Recraft Crisp Upscale increases resolution and sharpness without regenerating content. It has no `upscale_factor` field; sending one is rejected in this mode. Pricing remains unknown and no paid generation was performed.
