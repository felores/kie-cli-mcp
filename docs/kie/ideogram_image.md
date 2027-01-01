# Ideogram image generation, editing and remixing

Verified on 2027-01-01 against official [v3 text-to-image](https://docs.kie.ai/market/ideogram/v3-text-to-image.md), [v3 edit](https://docs.kie.ai/market/ideogram/v3-edit.md), [v3 remix](https://docs.kie.ai/market/ideogram/v3-remix.md), [character](https://docs.kie.ai/market/ideogram/character.md), [character edit](https://docs.kie.ai/market/ideogram/character-edit.md), [character remix](https://docs.kie.ai/market/ideogram/character-remix.md), [v4.6 text-to-image](https://docs.kie.ai/market/ideogram/v4-6-dev-text-to-image.md) and [v4.6 edit](https://docs.kie.ai/market/ideogram/v4-6-dev-edit.md) contracts.

`ideogram_image` routes `model` (default `v3`) and `operation` (default `generate`) to one Ideogram endpoint. Creation uses `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. Provider docs list WebP output.

| Model | Operation | Model ID | Required beyond `prompt` |
| --- | --- | --- | --- |
| `v3` | `generate` | `ideogram/v3-text-to-image` | None |
| `v3` | `edit` | `ideogram/v3-edit` | `image_url`, `mask_url` |
| `v3` | `remix` | `ideogram/v3-remix` | `image_url`, `strength` |
| `character` | `generate` | `ideogram/character` | `reference_image_urls` |
| `character` | `edit` | `ideogram/character-edit` | `image_url`, `mask_url`, `reference_image_urls` (1) |
| `character` | `remix` | `ideogram/character-remix` | `image_url`, `reference_image_urls` |
| `v4.6` | `generate` | `ideogram/v4-6-dev-text-to-image` | None |
| `v4.6` | `edit` | `ideogram/v4-6-dev-edit` | `image_url` |

`prompt` is required, 1-5000 characters. `v4.6` does not support `remix`. Fields are validated per route; fields from another route are rejected before any provider call.

`rendering_speed` is TURBO, BALANCED or QUALITY for v3 and character. `style` is AUTO, GENERAL, REALISTIC or DESIGN for v3 and AUTO, REALISTIC or FICTION for character. `expand_prompt` applies to v3 and character. `enable_prompt_expansion` applies to v4.6 generate only and defaults to true. `num_images` is the string enum `"1"` to `"4"` where the route lists it.

`image_size` presets are square, square_hd, portrait_4_3, portrait_16_9, landscape_4_3 and landscape_16_9. v4.6 additionally allows `auto`, a custom object `{width, height}` (256-4096, multiples of 32, long side at most 6x short side), or the input shortcut `custom_image_size` which is sent as the `image_size` object. v4.6 edit accepts up to 4 `reference_image_urls`; character operations require at least 1.

`strength` is optional for v3 remix (0.01-1) and character remix (0.1-1, default 0.8). `negative_prompt` is max 5000 characters, max 500 for character remix. Character remix also accepts style references in `image_urls` and a mask URL in `reference_mask_urls`. `seed` is 0-2147483647.

`nsfw_checker` is exposed as an optional passthrough boolean; the Ideogram OpenAPI documents do not list it. `callBackUrl` is optional with the environment fallback. No paid generation was performed.
