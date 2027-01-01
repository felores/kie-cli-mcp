# MiniMax H3 image generation and editing

Verified on 2027-01-01 against official [text-to-image](https://docs.kie.ai/market/minimax-h3/text-to-image.md) and [image edit](https://docs.kie.ai/market/minimax-h3/image-edit.md) contracts. Playground: <https://kie.ai/minimax-h3-image>.

`minimax_h3_image` routes by `image_urls`: present routes to `minimax-h3/image-edit`, absent routes to `minimax-h3/text-to-image`. Creation uses `POST /api/v1/jobs/createTask` and polling uses `GET /api/v1/jobs/recordInfo?taskId=...`.

`prompt` is required, 1-5000 characters. Edit mode accepts 1-16 `image_urls`, referenced as `<Picture 1>` onward in array order.

`aspect_ratio` is auto (default), 1:1, 5:4, 4:3, 3:2, 16:9, 21:9, 4:5, 3:4, 2:3 or 9:16. In edit mode `auto` follows the first reference image. `resolution` is 1K, 2K (default) or 4K.

`width` and `height` must be sent together, 1-8192 each, and cannot be combined with `aspect_ratio` or `resolution`. Total pixels must be 655,360 to 20,000,000 and the ratio between 1:3 and 3:1. Billing follows the total pixels.

`expand_prompt` defaults to true. `output_format` is png (default) or jpeg. `seed` is 0-2147483647. `callBackUrl` is optional with the environment fallback. No paid generation was performed.
