# KIE NSFW Moderation

Verified on 2027-01-01 against the official [KIE NSFW Moderation](https://docs.kie.ai/market/kie/nsfw-moderation.md) contract. Playground: <https://kie.ai/nsfw-moderation>.

`nsfw_moderation` uses model `kie/nsfw-moderation` on `POST /api/v1/jobs/createTask`, and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`. It checks text, one image, or both in one request and returns a `pass` or `block` verdict. `callBackUrl` is optional with the `KIE_AI_CALLBACK_URL` fallback.

| Parameter | Type | Default | Notes |
| --- | --- | --- | --- |
| `text` | string | none | Up to 12,000 characters in any language. Provide `text`, `image_url`, or both |
| `image_url` | URL | none | One publicly downloadable HTTP(S) image per request: JPG, PNG, WEBP or GIF (first frame only), up to 20 MB and 50 megapixels |
| `scene` | enum | `social` | `adult`, `social` or `strict` |

At least one of `text` or `image_url` is required. When both are provided they are reviewed together and billed as one request.

## Scenes

- `adult`: allows adult content and blocks detected sexual content involving minors.
- `social` (default): blocks nudity and explicit content and usually allows content that is only suggestive.
- `strict`: blocks anything above `none`, including suggestive content.

Detected sexual content involving minors is blocked in every scene.

## Result

Successful tasks return `resultJson` as a JSON string with a single `resultObject` and no `resultUrls`. Act on `resultObject.suggestion`: `pass` allows and `block` rejects. `resultObject` also includes `nsfw_level` (`none`, `low`, `medium`, `high`), `minor_risk` (0 to 1), `image_type` (`realistic` or `drawn` when an image is sent), `reasons`, `other_categories`, `model_version`, and `details.text` and `details.image` breakdowns. Scores, levels and reason texts are for troubleshooting and display; do not use them as fine-grained thresholds.

For video, extract frames (Kie.ai suggests 1 frame per second), submit each frame as an image, and treat any `block` as blocking the whole video. Each frame is billed as one request.

## Errors

Submission rejects missing or empty input, invalid `scene`, text over 12,000 characters, non-http(s) `image_url`, or an `image_urls` list with code 422 and creates no task. An image that cannot be downloaded fails the task with `failCode` 400. Only successful tasks are charged. Pricing remains unknown and no paid generation was performed.
