import { validatePublicHttpUrl } from "./media-validation.js";
import { compactInput } from "./tools/job-submit.js";
import type {
  ByteDanceSeedanceVideoRequest,
  ByteDanceSeedreamImageRequest,
  ElevenLabsSoundEffectsRequest,
  ElevenLabsTTSRequest,
  Flux2ImageRequest,
  FluxKontextImageRequest,
  GeminiOmniRequest,
  GptImage2Request,
  GrokImagineRequest,
  HailuoVideoRequest,
  HappyHorseVideoRequest,
  IdeogramReframeRequest,
  ImageResponse,
  InfiniTalkRequest,
  KieAiConfig,
  KieAiResponse,
  KlingAvatarRequest,
  KlingVideoRequest,
  MidjourneyGenerateRequest,
  NanoBananaImageRequest,
  OmniHumanVideoRequest,
  QwenImageRequest,
  RecraftRemoveBackgroundRequest,
  RunwayAlephVideoRequest,
  SunoGenerateRequest,
  TaskResponse,
  TopazUpscaleImageRequest,
  Veo3ExtendVideoRequest,
  Veo3GenerateRequest,
  Veo3Get4kVideoRequest,
  Veo3Get1080pVideoRequest,
  WanAnimateRequest,
  WanImageRequest,
  WanVideoRequest,
  ZImageRequest,
} from "./types.js";
import {
  ByteDanceSeedreamImageSchema,
  ELEVENLABS_DEFAULT_VOICE_ID,
  ELEVENLABS_VOICE_ALIASES,
  GptImage2Schema,
  HappyHorseVideoSchema,
  QwenImageSchema,
  SunoGenerateSchema,
  Wan30VideoSchema,
  WanImageSchema,
} from "./types.js";

export class KieAiRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly providerCode?: number,
  ) {
    super(message);
    this.name = "KieAiRequestError";
  }
}

export interface KieAiUploadFile {
  bytes: Uint8Array;
  filename: string;
  contentType: string;
}

export interface KieAiUploadResult {
  fileName?: string;
  filePath?: string;
  downloadUrl?: string;
  fileUrl?: string;
  fileSize?: number;
  mimeType?: string;
  uploadedAt?: string;
  [key: string]: unknown;
}

export interface KieAiDownloadedFile {
  bytes: Uint8Array;
  contentType: string | null;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    ((error as { name?: unknown }).name === "AbortError" ||
      (error as { name?: unknown }).name === "TimeoutError")
  );
}

function providerMessage(value: unknown, fallback: string): string {
  if (typeof value === "object" && value !== null) {
    for (const key of ["msg", "message"]) {
      const message = (value as Record<string, unknown>)[key];
      if (typeof message === "string" && message.trim()) return message;
    }
  }
  return fallback;
}

async function readResponseBytes(
  response: Response,
  maxBytes?: number,
): Promise<Uint8Array> {
  const contentLength = Number(response.headers.get("content-length"));
  if (
    maxBytes !== undefined &&
    Number.isFinite(contentLength) &&
    contentLength > maxBytes
  ) {
    throw new KieAiRequestError(
      "The provider result exceeded the download size limit.",
      502,
    );
  }

  if (!response.body) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (maxBytes !== undefined && bytes.length > maxBytes) {
      throw new KieAiRequestError(
        "The provider result exceeded the download size limit.",
        502,
      );
    }
    return bytes;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (maxBytes !== undefined && total > maxBytes) {
        await reader.cancel();
        throw new KieAiRequestError(
          "The provider result exceeded the download size limit.",
          502,
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export class KieAiClient {
  private config: KieAiConfig;

  constructor(config: KieAiConfig) {
    this.config = config;
  }

  private callbackUrl(value?: string): string | undefined {
    return value || this.config.callbackUrlFallback || undefined;
  }

  private fileUploadEndpoint(path: string): string {
    const rawBase =
      this.config.fileUploadBaseUrl ?? "https://kieai.redpandaai.co";
    const parsed = new URL(rawBase);
    const isLoopback =
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "::1";
    if (
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash ||
      (parsed.protocol !== "https:" &&
        !(parsed.protocol === "http:" && isLoopback))
    ) {
      throw new Error(
        "KIE_AI_FILE_UPLOAD_BASE_URL must be HTTPS without credentials, query, or fragment.",
      );
    }
    let pathname = parsed.pathname.replace(/\/+$/, "");
    if (pathname.endsWith("/api/v1"))
      pathname = pathname.slice(0, -"/api/v1".length);
    if (pathname && pathname !== "/") {
      throw new Error(
        "KIE_AI_FILE_UPLOAD_BASE_URL must not contain an application path.",
      );
    }
    parsed.pathname = path;
    return parsed.toString();
  }

  private async uploadRequest(
    endpoint: string,
    body: BodyInit,
    contentType?: string,
  ): Promise<KieAiResponse<KieAiUploadResult>> {
    const response = await fetch(this.fileUploadEndpoint(endpoint), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.apiKey}`,
        ...(contentType ? { "Content-Type": contentType } : {}),
      },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(this.config.timeout),
    });
    let data: KieAiResponse<KieAiUploadResult>;
    try {
      data = (await response.json()) as KieAiResponse<KieAiUploadResult>;
    } catch {
      throw new KieAiRequestError(
        `HTTP ${response.status}: The provider returned an invalid upload response.`,
        response.status,
      );
    }
    if (!response.ok) {
      throw new KieAiRequestError(
        `HTTP ${response.status}: ${providerMessage(data, "The provider rejected the file upload.")}`,
        response.status,
        data.code,
      );
    }
    if (data.data?.downloadUrl && !data.data.fileUrl) {
      data.data.fileUrl = data.data.downloadUrl;
    }
    const resultUrl = data.data?.downloadUrl ?? data.data?.fileUrl;
    if (resultUrl) {
      const parsed = validatePublicHttpUrl(resultUrl, "Kie upload result URL");
      if (parsed.protocol !== "https:") {
        throw new Error("Kie upload result URL must use HTTPS.");
      }
    }
    return data;
  }

  private async makeRequest<T>(
    endpoint: string,
    method: "GET" | "POST" = "POST",
    body?: any,
  ): Promise<KieAiResponse<T>> {
    const url = `${this.config.baseUrl}${endpoint}`;

    const headers: HeadersInit = {
      Authorization: `Bearer ${this.config.apiKey}`,
      "Content-Type": "application/json",
    };

    const requestOptions: RequestInit = {
      method,
      headers,
      signal: AbortSignal.timeout(this.config.timeout),
    };

    if (body && method === "POST") {
      requestOptions.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, requestOptions);
      let data: KieAiResponse<T>;
      try {
        data = (await response.json()) as KieAiResponse<T>;
      } catch {
        throw new KieAiRequestError(
          `HTTP ${response.status}: The provider returned an invalid response.`,
          response.status,
        );
      }

      if (!response.ok) {
        throw new KieAiRequestError(
          `HTTP ${response.status}: ${providerMessage(data, "The provider rejected the request.")}`,
          response.status,
          data.code,
        );
      }

      return data;
    } catch (error) {
      if (error instanceof KieAiRequestError || isAbortError(error)) {
        throw error;
      }
      if (error instanceof Error) {
        throw new Error(`Request failed: ${error.message}`);
      }
      throw error;
    }
  }

  async uploadFile(
    file: KieAiUploadFile,
    uploadPath = "images/user-uploads",
  ): Promise<KieAiResponse<KieAiUploadResult>> {
    const form = new FormData();
    form.append(
      "file",
      new Blob([file.bytes as unknown as BlobPart], { type: file.contentType }),
      file.filename,
    );
    form.append("uploadPath", uploadPath);
    form.append("fileName", file.filename);

    try {
      return await this.uploadRequest("/api/file-stream-upload", form);
    } catch (error) {
      if (error instanceof KieAiRequestError || isAbortError(error)) {
        throw error;
      }
      if (error instanceof Error) {
        throw new Error(`Request failed: ${error.message}`);
      }
      throw error;
    }
  }

  async uploadBase64(request: {
    base64Data: string;
    uploadPath: string;
    fileName?: string;
  }): Promise<KieAiResponse<KieAiUploadResult>> {
    return this.uploadRequest(
      "/api/file-base64-upload",
      JSON.stringify(request),
      "application/json",
    );
  }

  async uploadFromUrl(request: {
    fileUrl: string;
    uploadPath: string;
    fileName?: string;
  }): Promise<KieAiResponse<KieAiUploadResult>> {
    return this.uploadRequest(
      "/api/file-url-upload",
      JSON.stringify(request),
      "application/json",
    );
  }

  async downloadFile(
    url: string,
    options: {
      validateUrl?: (url: string, previousUrl?: string) => void;
      maxRedirects?: number;
      maxBytes?: number;
    } = {},
  ): Promise<KieAiDownloadedFile> {
    let currentUrl = url;
    let previousUrl: string | undefined;
    const maxRedirects = options.maxRedirects ?? 3;

    for (let redirect = 0; redirect <= maxRedirects; redirect += 1) {
      options.validateUrl?.(currentUrl, previousUrl);
      try {
        const response = await fetch(currentUrl, {
          method: "GET",
          redirect: "manual",
          signal: AbortSignal.timeout(this.config.timeout),
        });
        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get("location");
          if (!location || redirect === maxRedirects) {
            throw new KieAiRequestError(
              "The provider result could not be downloaded.",
              response.status,
            );
          }
          previousUrl = currentUrl;
          currentUrl = new URL(location, currentUrl).toString();
          continue;
        }
        if (!response.ok) {
          throw new KieAiRequestError(
            `HTTP ${response.status}: The provider result could not be downloaded.`,
            response.status,
          );
        }
        return {
          bytes: await readResponseBytes(response, options.maxBytes),
          contentType: response.headers.get("content-type"),
        };
      } catch (error) {
        if (error instanceof KieAiRequestError || isAbortError(error)) {
          throw error;
        }
        if (error instanceof Error) {
          throw new Error(`Request failed: ${error.message}`);
        }
        throw error;
      }
    }

    throw new KieAiRequestError(
      "HTTP 502: The provider result could not be downloaded.",
      502,
    );
  }

  async generateNanoBananaImage(
    request: NanoBananaImageRequest,
  ): Promise<KieAiResponse<ImageResponse>> {
    const operation = request.operation ?? "generate";
    if (operation !== "generate") {
      const input: Record<string, unknown> = {
        image_url: request.image_url,
      };
      if (operation === "layer-decomposition") {
        if (request.prompt !== undefined) input.prompt = request.prompt;
        if (request.resolution !== undefined)
          input.resolution = request.resolution;
        if (request.aspect_ratio !== undefined)
          input.aspect_ratio = request.aspect_ratio;
        if (request.num_layers !== undefined)
          input.num_layers = request.num_layers;
        if (request.layer_prompts !== undefined)
          input.layer_prompts = request.layer_prompts;
      } else if (operation === "segment") {
        if (request.objects !== undefined) input.objects = request.objects;
        if (request.marked_image_url !== undefined)
          input.marked_image_url = request.marked_image_url;
        if (request.placement !== undefined)
          input.placement = request.placement;
        if (request.resolution !== undefined)
          input.resolution = request.resolution;
        if (request.prompt !== undefined) input.prompt = request.prompt;
      } else {
        input.resolution = request.resolution ?? "2K";
        if (request.output_format !== undefined)
          input.output_format = request.output_format;
      }
      return this.makeRequest<ImageResponse>("/jobs/createTask", "POST", {
        model: `nano-banana-3-${operation}`,
        input,
        callBackUrl: this.callbackUrl(request.callBackUrl),
      });
    }

    const hasImageInput =
      !!request.image_input && request.image_input.length > 0;
    const model = request.model || "nano-banana-2";
    const isLite = model === "nano-banana-2-lite";
    const isNanoBanana3 = model === "nano-banana-3";
    const input: Record<string, unknown> = {
      prompt: request.prompt,
      aspect_ratio: request.aspect_ratio ?? (isNanoBanana3 ? "auto" : "1:1"),
    };

    if (isLite) {
      input.image_urls = request.image_input || [];
    } else {
      input.image_input = hasImageInput ? request.image_input : [];
      input.output_format = request.output_format ?? "png";
      input.resolution = request.resolution ?? "1K";
      if (request.google_search) input.google_search = true;
      if (isNanoBanana3) {
        if (request.background !== undefined)
          input.background = request.background;
        if (request.video_url !== undefined)
          input.video_url = request.video_url;
        if (request.mask_url !== undefined) input.mask_url = request.mask_url;
      }
    }

    return this.makeRequest<ImageResponse>("/jobs/createTask", "POST", {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  /**
   * Creates a generic Kie job (`POST /jobs/createTask`) for model families whose
   * request shape is a model ID plus an input object.
   */
  async createMediaJob(
    model: string,
    input: Record<string, unknown>,
    callBackUrl?: string,
  ): Promise<KieAiResponse<TaskResponse>> {
    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model,
      input,
      callBackUrl: this.callbackUrl(callBackUrl),
    });
  }

  async generateVeo3Video(
    request: Veo3GenerateRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const generationType =
      request.generationType ??
      (request.imageUrls?.length === 3
        ? "REFERENCE_2_VIDEO"
        : request.imageUrls?.length
          ? "FIRST_AND_LAST_FRAMES_2_VIDEO"
          : "TEXT_2_VIDEO");
    return this.createMediaJob(
      "veo-3-1",
      {
        prompt: request.prompt,
        model: request.model ?? "veo3_lite",
        generation_type: generationType,
        ...(request.imageUrls?.length ? { image_urls: request.imageUrls } : {}),
        aspect_ratio: request.aspectRatio ?? "16:9",
        resolution: request.resolution ?? "720p",
        duration: request.duration ?? 8,
        ...(request.watermark !== undefined
          ? { watermark: request.watermark }
          : {}),
        ...(request.enableTranslation !== undefined
          ? { enable_translation: request.enableTranslation }
          : {}),
      },
      request.callBackUrl,
    );
  }

  async upgradeVeo1080pVideo(
    request: Veo3Get1080pVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    return this.createMediaJob(
      "veo/get-1080p-video",
      {
        taskId: request.task_id,
        ...(request.index !== undefined ? { index: request.index } : {}),
      },
      request.callBackUrl,
    );
  }

  async upgradeVeo4kVideo(
    request: Veo3Get4kVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    return this.createMediaJob(
      "veo/get-4k-video",
      {
        taskId: request.task_id,
        ...(request.index !== undefined ? { index: request.index } : {}),
      },
      request.callBackUrl,
    );
  }

  async extendVeo3Video(
    request: Veo3ExtendVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    return this.createMediaJob(
      "veo/extend",
      {
        task_id: request.task_id,
        prompt: request.prompt,
        model: request.model ?? "lite",
        ...(request.seeds !== undefined ? { seeds: request.seeds } : {}),
        ...(request.watermark !== undefined
          ? { watermark: request.watermark }
          : {}),
      },
      request.callBackUrl,
    );
  }

  async getTaskStatus(
    taskId: string,
    apiType?: string,
  ): Promise<KieAiResponse<any>> {
    // Use api_type to determine correct endpoint, with fallback strategy
    if (apiType === "veo3") {
      return this.makeRequest<any>(`/veo/record-info?taskId=${taskId}`, "GET");
    } else if (
      apiType === "nano-banana" ||
      apiType === "nano-banana-edit" ||
      apiType === "nano-banana-image"
    ) {
      return this.makeRequest<any>(`/jobs/recordInfo?taskId=${taskId}`, "GET");
    } else if (apiType === "suno") {
      return this.makeRequest<any>(
        `/generate/record-info?taskId=${taskId}`,
        "GET",
      );
    } else if (
      apiType === "elevenlabs-tts" ||
      apiType === "suno-v6" ||
      apiType === "wan-image" ||
      apiType === "elevenlabs-sound-effects" ||
      apiType === "bytedance-seedance-video" ||
      apiType === "bytedance-seedream-image" ||
      apiType === "qwen-image" ||
      apiType === "wan-video" ||
      apiType === "recraft-remove-background" ||
      apiType === "ideogram-reframe" ||
      apiType === "kling-3.0-video" ||
      apiType === "hailuo" ||
      apiType === "flux2-image" ||
      apiType === "wan-animate" ||
      apiType === "topaz-upscale" ||
      apiType === "happyhorse-video" ||
      apiType === "omnihuman-video" ||
      apiType === "gemini-omni-video" ||
      apiType === "gpt-image-2" ||
      apiType === "z-image" ||
      apiType === "grok-imagine" ||
      apiType === "veo-3-1"
    ) {
      return this.makeRequest<any>(`/jobs/recordInfo?taskId=${taskId}`, "GET");
    } else if (apiType === "runway-aleph-video") {
      return this.makeRequest<any>(
        `/api/v1/aleph/record-info?taskId=${taskId}`,
        "GET",
      );
    } else if (apiType === "midjourney") {
      return this.makeRequest<any>(`/mj/record-info?taskId=${taskId}`, "GET");
    } else if (apiType === "flux-kontext-image") {
      return this.makeRequest<any>(
        `/flux/kontext/record-info?taskId=${taskId}`,
        "GET",
      );
    }

    // Fallback: try jobs first, then veo, then generate, then mj, then gpt4o-image (for tasks not in database)
    try {
      return await this.makeRequest<any>(
        `/jobs/recordInfo?taskId=${taskId}`,
        "GET",
      );
    } catch (error) {
      try {
        return await this.makeRequest<any>(
          `/veo/record-info?taskId=${taskId}`,
          "GET",
        );
      } catch (veoError) {
        try {
          return await this.makeRequest<any>(
            `/generate/record-info?taskId=${taskId}`,
            "GET",
          );
        } catch (sunoError) {
          try {
            return await this.makeRequest<any>(
              `/mj/record-info?taskId=${taskId}`,
              "GET",
            );
          } catch (mjError) {
            try {
              return this.makeRequest<any>(
                `/flux/kontext/record-info?taskId=${taskId}`,
                "GET",
              );
            } catch (fluxError) {
              throw error;
            }
          }
        }
      }
    }
  }

  async generateSunoMusic(
    request: SunoGenerateRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = SunoGenerateSchema.parse(request);
    const {
      callBackUrl,
      customMode,
      negativeTags,
      vocalGender,
      styleWeight,
      weirdnessConstraint,
      audioWeight,
      personaId,
      personaModel,
      maxMode,
      ...fields
    } = request;
    const jobRequest = {
      model: "ai-music-api/generate",
      input: {
        ...fields,
        model: request.model ?? "V6",
        custom_mode: customMode,
        ...(negativeTags !== undefined && { negative_tags: negativeTags }),
        ...(vocalGender !== undefined && { vocal_gender: vocalGender }),
        ...(styleWeight !== undefined && { style_weight: styleWeight }),
        ...(weirdnessConstraint !== undefined && {
          weirdness_constraint: weirdnessConstraint,
        }),
        ...(audioWeight !== undefined && { audio_weight: audioWeight }),
        ...(personaId !== undefined && { persona_id: personaId }),
        ...(personaModel !== undefined && { persona_model: personaModel }),
        ...(maxMode !== undefined && { max_mode: maxMode }),
      },
      callBackUrl: this.callbackUrl(callBackUrl),
    };
    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateElevenLabsTTS(
    request: ElevenLabsTTSRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const variant = request.model ?? "turbo";
    const resolveVoice = (voice?: string) =>
      voice
        ? (ELEVENLABS_VOICE_ALIASES[voice] ?? voice)
        : ELEVENLABS_DEFAULT_VOICE_ID;
    const modelId =
      variant === "multilingual"
        ? "elevenlabs/text-to-speech-multilingual-v2"
        : variant === "v4"
          ? "elevenlabs/text-to-speech-v4"
          : variant === "v4-turbo"
            ? "elevenlabs/text-to-speech-v4-turbo"
            : variant === "v3-dialogue"
              ? "elevenlabs/text-to-dialogue-v3"
              : "elevenlabs/text-to-speech-turbo-2-5";

    let input: Record<string, unknown>;
    if (variant === "v3-dialogue") {
      input = {
        dialogue: request.dialogue?.map((item) => ({
          text: item.text,
          voice: resolveVoice(item.voice),
        })),
        stability: request.stability ?? 0.5,
        ...(request.language_code
          ? { language_code: request.language_code }
          : {}),
      };
    } else if (variant === "v4" || variant === "v4-turbo") {
      input = {};
      if (request.dialogue?.length) {
        input.dialogue = request.dialogue.map((item) => ({
          text: item.text,
          voice: resolveVoice(item.voice),
        }));
      } else {
        input.text = request.text;
        input.voice = resolveVoice(request.voice);
      }
      input.stability = request.stability ?? 0.5;
      input.similarity_boost = request.similarity_boost ?? 0.75;
      if (request.language_code) input.language_code = request.language_code;
      if (request.audio_effects) input.audio_effects = request.audio_effects;
    } else {
      input = {
        text: request.text,
        voice: resolveVoice(request.voice),
        stability: request.stability ?? 0.5,
        similarity_boost: request.similarity_boost ?? 0.75,
        style: request.style ?? 0,
        speed: request.speed ?? 1,
        timestamps: request.timestamps ?? false,
      };
      if (variant === "multilingual") {
        input.previous_text = request.previous_text ?? "";
        input.next_text = request.next_text ?? "";
      } else {
        input.language_code = request.language_code ?? "";
      }
    }

    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model: modelId,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  async generateElevenLabsSoundEffects(
    request: ElevenLabsSoundEffectsRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const jobRequest = {
      model: "elevenlabs/sound-effect-v2",
      input: {
        text: request.text,
        loop: request.loop || false,
        ...(request.duration_seconds !== undefined && {
          duration_seconds: request.duration_seconds,
        }),
        prompt_influence: request.prompt_influence || 0.3,
        output_format: request.output_format || "mp3_44100_192",
      },
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateByteDanceSeedanceVideo(
    request: ByteDanceSeedanceVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const input: Record<string, unknown> = {
      prompt: request.prompt,
    };

    for (const key of [
      "extension_task_id",
      "first_frame_url",
      "last_frame_url",
      "reference_image_urls",
      "reference_video_urls",
      "reference_audio_urls",
      "generate_audio",
      "resolution",
      "aspect_ratio",
      "duration",
      "return_last_frame",
    ] as const) {
      if (request[key] !== undefined) input[key] = request[key];
    }

    const jobRequest = {
      model: "bytedance/seedance-2-5",
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateRunwayAlephVideo(
    request: RunwayAlephVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const jobRequest = {
      prompt: request.prompt,
      videoUrl: request.videoUrl,
      waterMark: request.waterMark || "",
      uploadCn: request.uploadCn || false,
      aspectRatio: request.aspectRatio || "16:9",
      ...(request.seed !== undefined && { seed: request.seed }),
      ...(request.referenceImage && { referenceImage: request.referenceImage }),
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/api/v1/aleph/generate",
      "POST",
      jobRequest,
    );
  }

  async generateWanVideo(
    request: WanVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = Wan30VideoSchema.parse(request);
    const input: Record<string, unknown> = {};

    if (request.prompt) input.prompt = request.prompt;
    if (request.first_frame_url)
      input.first_frame_url = request.first_frame_url;
    if (request.last_frame_url) input.last_frame_url = request.last_frame_url;
    if (request.reference_image_urls?.length)
      input.reference_image_urls = request.reference_image_urls;
    if (request.reference_video_urls?.length)
      input.reference_video_urls = request.reference_video_urls;
    if (request.reference_audio_urls?.length)
      input.reference_audio_urls = request.reference_audio_urls;
    if (request.reference_file_urls?.length)
      input.reference_file_urls = request.reference_file_urls;
    if (request.reference_link_urls?.length)
      input.reference_link_urls = request.reference_link_urls;
    if (request.seed !== undefined) input.seed = request.seed;
    if (request.nsfw_checker !== undefined)
      input.nsfw_checker = request.nsfw_checker;

    input.resolution = request.resolution || "1080P";
    input.aspect_ratio = request.aspect_ratio || "adaptive";
    input.duration = request.duration || 5;
    input.audio = request.audio !== false;

    const jobRequest = {
      model: request.model ?? "wan/3-0-video",
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateWanImage(
    request: WanImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = WanImageSchema.parse(request);
    const { model, callBackUrl, ...input } = request;
    input.n = request.n ?? (request.enable_sequential ? 12 : 4);
    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model: model ?? "wan/2-7-image",
      input,
      callBackUrl: this.callbackUrl(callBackUrl),
    });
  }

  async generateByteDanceSeedreamImage(
    request: ByteDanceSeedreamImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = ByteDanceSeedreamImageSchema.parse(request);
    const version = request.version ?? "5-pro";
    const layers =
      request.operation === "layer-decomposition" || Boolean(request.image_url);
    const mode = layers
      ? "layer-decomposition"
      : request.image_urls?.length
        ? version === "4-5"
          ? "edit"
          : "image-to-image"
        : "text-to-image";
    const model = `seedream/${version}-${mode}`;
    const input: Record<string, unknown> = {};
    if (request.prompt !== undefined) input.prompt = request.prompt;
    if (layers) {
      input.image_url = request.image_url;
      input.size = request.size ?? "auto";
      if (version === "5-5") {
        input.output_format = request.output_format ?? "png";
        if (request.max_images !== undefined)
          input.max_images = request.max_images;
        if (request.text_recognition !== undefined)
          input.text_recognition = request.text_recognition;
        if (request.nsfw_checker !== undefined)
          input.nsfw_checker = request.nsfw_checker;
      } else {
        input.output_format = request.output_format ?? "jpeg";
      }
    } else {
      input.aspect_ratio = request.aspect_ratio ?? "1:1";
      if (version === "4-5") {
        input.quality = request.quality ?? "basic";
      } else if (version === "5-5") {
        input.output_format = request.output_format ?? "png";
        input.size = request.size ?? "2K";
        if (request.background !== undefined)
          input.background = request.background;
      } else if (version === "5-flash") {
        input.output_format = request.output_format ?? "png";
        input.size = request.size ?? "1K";
      } else {
        input.output_format = request.output_format ?? "png";
        input.quality = request.quality ?? "basic";
      }
      if (request.image_urls) input.image_urls = request.image_urls;
      if (request.nsfw_checker !== undefined)
        input.nsfw_checker = request.nsfw_checker;
    }

    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  async generateOmniHumanVideo(
    request: OmniHumanVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const version = request.version ?? "1-5";
    if (version === "2-0") {
      return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
        model: "omnihuman-2-0",
        input: {
          image_urls: request.image_urls,
          audio_url: request.audio_url,
          ...(request.prompt ? { prompt: request.prompt } : {}),
          enable_watermark: request.enable_watermark ?? true,
        },
        callBackUrl: this.callbackUrl(request.callBackUrl),
      });
    }
    const input: Record<string, unknown> = {
      image_url: request.image_url,
      audio_url: request.audio_url,
      output_resolution: request.output_resolution || "1080",
      pe_fast_mode: request.pe_fast_mode === true,
      seed: request.seed ?? -1,
    };
    if (request.mask_url?.length) input.mask_url = request.mask_url;
    if (request.prompt) input.prompt = request.prompt;

    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model: "omnihuman-1-5",
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  async generateGeminiOmni(
    request: GeminiOmniRequest,
  ): Promise<KieAiResponse<any>> {
    if (request.operation === "audio") {
      return this.makeRequest("/omni/audio/create", "POST", {
        audio_id: request.audio_id,
        name: request.name,
        ...(request.voice_description && {
          voice_description: request.voice_description,
        }),
        ...(request.example_dialogue && {
          example_dialogue: request.example_dialogue,
        }),
      });
    }
    if (request.operation === "character") {
      return this.makeRequest("/omni/character/create", "POST", {
        descriptions: request.descriptions,
        image_urls: request.image_urls,
        ...(request.audio_ids?.length && { audio_ids: request.audio_ids }),
        ...(request.character_name && {
          character_name: request.character_name,
        }),
      });
    }
    if (request.operation === "extend") {
      return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
        model: "google/gemini-omni-flash-1-2-extend",
        input: compactInput({
          task_id: request.task_id,
          prompt: request.prompt,
          duration: Number(request.duration),
          image_urls: request.image_urls,
        }),
        callBackUrl: this.callbackUrl(request.callBackUrl),
      });
    }

    const model = request.model ?? "gemini-omni-video";
    const is12 = model === "google/gemini-omni-flash-1-2";
    const input = compactInput({
      prompt: request.prompt,
      image_urls: request.image_urls,
      first_frame_url: request.first_frame_url,
      last_frame_url: request.last_frame_url,
      audio_ids: request.audio_ids,
      video_list: request.video_list,
      character_ids: request.character_ids,
      duration:
        request.duration === undefined
          ? undefined
          : is12
            ? Number(request.duration)
            : String(request.duration),
      aspect_ratio: request.aspect_ratio,
      resolution: request.resolution,
      ...(is12 ? { seeds: request.seeds } : { seed: request.seed }),
    });
    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  async generateQwenImage(
    request: QwenImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = QwenImageSchema.parse(request);
    const variant = request.model ?? "qwen3";
    const mode = request.image_urls?.length
      ? "image-to-image"
      : "text-to-image";
    let model: string;
    let input: Record<string, unknown>;

    if (variant === "qwen3-5") {
      model = `qwen3-5/${mode}`;
      input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        resolution: request.resolution,
        image_size: request.image_size,
        width: request.width,
        height: request.height,
        n: request.n,
        prompt_extend: request.prompt_extend,
        prompt_extend_mode: request.prompt_extend_mode,
        enable_thinking: request.enable_thinking,
        consistent_edit: request.consistent_edit,
        force_rgba: request.force_rgba,
        watermark: request.watermark,
        seed: request.seed,
        nsfw_checker: request.nsfw_checker,
      });
    } else if (variant === "qwen2-1") {
      model = `qwen2-1/${mode}`;
      input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        mask_url: request.mask_url,
        aspect_ratio: request.image_size,
        resolution: request.resolution,
        background: request.background,
        output_format: request.output_format ?? "png",
        enhance_prompt: request.enhance_prompt,
        seed: request.seed,
        nsfw_checker: request.nsfw_checker,
      });
    } else {
      model = `qwen3/${variant === "qwen3-pro" ? "pro-" : ""}${mode}`;
      input = compactInput({
        prompt: request.prompt,
        image_urls: request.image_urls,
        resolution: request.resolution,
        image_size: request.image_size,
        output_format: request.output_format ?? "png",
        prompt_extend: request.prompt_extend,
        nsfw_checker: request.nsfw_checker,
        negative_prompt: request.negative_prompt,
        seed: request.seed,
      });
    }

    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  async generateMidjourney(
    request: MidjourneyGenerateRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    // Smart task type detection
    let taskType = request.taskType;
    const hasImage =
      request.fileUrl || (request.fileUrls && request.fileUrls.length > 0);
    const isVideoMode =
      request.motion || request.videoBatchSize || request.high_definition_video;
    const isOmniMode = request.ow || request.taskType === "mj_omni_reference";
    const isStyleMode = request.taskType === "mj_style_reference";

    // Auto-detect task type if not provided
    if (!taskType) {
      if (isOmniMode) {
        taskType = "mj_omni_reference";
      } else if (isStyleMode) {
        taskType = "mj_style_reference";
      } else if (isVideoMode) {
        taskType = request.high_definition_video ? "mj_video_hd" : "mj_video";
      } else if (hasImage) {
        taskType = "mj_img2img";
      } else {
        taskType = "mj_txt2img";
      }
    }

    // Build request payload
    const payload: any = {
      taskType,
      prompt: request.prompt,
      aspectRatio: request.aspectRatio || "16:9",
      version: request.version || "7",
      enableTranslation: request.enableTranslation || false,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    // Add image URLs (prefer fileUrls array over fileUrl)
    if (request.fileUrls && request.fileUrls.length > 0) {
      payload.fileUrls = request.fileUrls;
    } else if (request.fileUrl) {
      payload.fileUrls = [request.fileUrl];
    }

    // Add optional parameters based on task type
    if (
      request.speed &&
      !["mj_video", "mj_video_hd", "mj_omni_reference"].includes(taskType)
    ) {
      payload.speed = request.speed;
    }

    if (request.variety !== undefined) {
      payload.variety = request.variety;
    }

    if (request.stylization !== undefined) {
      payload.stylization = request.stylization;
    }

    if (request.weirdness !== undefined) {
      payload.weirdness = request.weirdness;
    }

    if (request.waterMark !== undefined) {
      payload.waterMark = request.waterMark;
    }

    // Task-specific parameters
    if (taskType === "mj_omni_reference" && request.ow) {
      payload.ow = request.ow;
    }

    if (taskType === "mj_video" || taskType === "mj_video_hd") {
      payload.motion =
        request.motion === undefined
          ? "high"
          : request.motion >= 50
            ? "high"
            : "low";
      if (request.videoBatchSize) {
        payload.videoBatchSize = parseInt(request.videoBatchSize.toString());
      }
    }

    return this.makeRequest<TaskResponse>("/mj/generate", "POST", payload);
  }

  async generateGptImage2(
    request: GptImage2Request,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = GptImage2Schema.parse(request);
    const version = request.version ?? "2.5";
    const variant = request.model ?? "flare";
    const hasInputUrls = request.input_urls && request.input_urls.length > 0;
    const mode = hasInputUrls ? "image-to-image" : "text-to-image";
    const model =
      version === "2.6"
        ? `gpt-image-2-6/${variant}-${mode}`
        : `gpt-image-2-5-${variant}-${mode}`;

    const input: Record<string, unknown> = {
      prompt: request.prompt,
    };
    if (hasInputUrls) input.input_urls = request.input_urls;
    if (request.aspect_ratio) input.aspect_ratio = request.aspect_ratio;
    if (request.resolution) input.resolution = request.resolution;
    else if (!(version === "2.6" && variant === "economy"))
      input.resolution = "1K";
    if (request.background) input.background = request.background;

    if (version === "2.6") {
      if (request.quality !== undefined) input.quality = request.quality;
      if (request.output_format !== undefined)
        input.output_format = request.output_format;
      if (request.complexity !== undefined)
        input.complexity = request.complexity;
      if (request.moderation !== undefined)
        input.moderation = request.moderation;
      if (request.output_compression !== undefined)
        input.output_compression = request.output_compression;
      if (request.size !== undefined) input.size = request.size;
      if (request.frame_count !== undefined)
        input.frame_count = request.frame_count;
      if (request.frame_duration_ms !== undefined)
        input.frame_duration_ms = request.frame_duration_ms;
      if (request.svg !== undefined) input.svg = request.svg;
      if (request.mask_url !== undefined) input.mask_url = request.mask_url;
    }

    return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    });
  }

  async generateHappyHorseVideo(
    request: HappyHorseVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    request = HappyHorseVideoSchema.parse(request);
    const mode =
      request.mode ||
      (request.reference_image?.length
        ? "reference-to-video"
        : request.image_urls?.length
          ? "image-to-video"
          : "text-to-video");

    const model = `happyhorse-1-1/${mode}`;

    const input: Record<string, unknown> = {};
    if (request.prompt !== undefined) input.prompt = request.prompt;

    if (request.image_urls?.length) input.image_urls = request.image_urls;
    if (request.reference_image?.length)
      input.reference_image = request.reference_image;

    input.resolution = request.resolution || "1080p";
    if (mode !== "image-to-video")
      input.aspect_ratio = request.aspect_ratio || "16:9";
    input.duration = request.duration || 5;

    const jobRequest = {
      model,
      input,
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateFluxKontextImage(
    request: FluxKontextImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    // Build request payload
    const payload: any = {
      prompt: request.prompt,
      enableTranslation: request.enableTranslation !== false, // Default to true
      uploadCn: request.uploadCn || false,
      aspectRatio: request.aspectRatio || "16:9",
      outputFormat: request.outputFormat || "jpeg",
      promptUpsampling: request.promptUpsampling || false,
      model: request.model || "flux-kontext-pro",
      callBackUrl: this.callbackUrl(request.callBackUrl),
      safetyTolerance: request.safetyTolerance || 6,
    };

    // Add input image if provided (editing mode)
    if (request.inputImage) {
      payload.inputImage = request.inputImage;
    }

    // Add watermark if provided
    if (request.watermark) {
      payload.watermark = request.watermark;
    }

    return this.makeRequest<TaskResponse>(
      "/flux/kontext/generate",
      "POST",
      payload,
    );
  }

  async generateRecraftRemoveBackground(
    request: RecraftRemoveBackgroundRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const jobRequest = {
      model: "recraft/remove-background",
      input: {
        image: request.image,
      },
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateIdeogramReframe(
    request: IdeogramReframeRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const jobRequest = {
      model: "ideogram/v3-reframe",
      input: {
        image_url: request.image_url,
        image_size: request.image_size,
        rendering_speed: request.rendering_speed,
        style: request.style,
        num_images: request.num_images,
        seed: request.seed,
      },
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateKlingVideo(
    request: KlingVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    // Kling 3.0 - single model endpoint
    const input: any = {
      prompt: request.prompt,
      duration: request.duration || "5",
      aspect_ratio: request.aspect_ratio || "16:9",
      mode: request.mode || "std",
      sound: request.sound ?? false,
    };

    // Image-to-video: up to 2 images (start frame, optional end frame)
    if (request.image_urls && request.image_urls.length > 0) {
      input.image_urls = request.image_urls;
    }

    // Multi-shot mode
    if (request.multi_shots) {
      input.multi_shots = true;
      if (request.multi_prompt) {
        input.multi_prompt = request.multi_prompt;
      }
    }

    // Kling Elements (characters, objects)
    if (request.kling_elements && request.kling_elements.length > 0) {
      input.kling_elements = request.kling_elements;
    }

    const jobRequest = {
      model: "kling-3.0/video",
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateHailuoVideo(
    request: HailuoVideoRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const modelChoice = request.model ?? "minimax-h3";
    if (modelChoice !== "minimax-h3") {
      return this.makeRequest<TaskResponse>("/jobs/createTask", "POST", {
        model: modelChoice,
        input: {
          prompt: request.prompt,
          image_url: request.imageUrl,
          duration: String(request.duration),
          resolution: request.resolution,
          ...(request.nsfw_checker !== undefined
            ? { nsfw_checker: request.nsfw_checker }
            : {}),
        },
        callBackUrl: this.callbackUrl(request.callBackUrl),
      });
    }
    const hasReferenceInputs = Boolean(
      request.referenceImageUrls?.length ||
        request.referenceVideoUrls?.length ||
        request.referenceAudioUrls?.length,
    );
    let model: string;
    const input: Record<string, unknown> = {
      prompt: request.prompt,
      duration: request.duration,
    };

    if (request.imageUrl) {
      model = "minimax-h3/image-to-video";
      input.first_frame_url = request.imageUrl;
      if (request.endImageUrl) input.last_frame_url = request.endImageUrl;
    } else if (hasReferenceInputs) {
      model = "minimax-h3/reference-to-video";
      if (request.referenceImageUrls) {
        input.reference_image_urls = request.referenceImageUrls;
      }
      if (request.referenceVideoUrls) {
        input.reference_video_urls = request.referenceVideoUrls;
      }
      if (request.referenceAudioUrls) {
        input.reference_audio_urls = request.referenceAudioUrls;
      }
      if (request.aspectRatio) input.aspect_ratio = request.aspectRatio;
      if (request.resolution) input.resolution = request.resolution;
    } else {
      model = "minimax-h3/text-to-video";
      input.aspect_ratio = request.aspectRatio;
    }

    const jobRequest = {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateFlux2Image(
    request: Flux2ImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    // Smart mode detection based on parameters
    const hasInputUrls = !!request.input_urls && request.input_urls.length > 0;
    const modelType = request.model_type || "pro";

    let model: string;
    if (hasInputUrls) {
      // Image-to-image mode
      model =
        modelType === "flex"
          ? "flux-2/flex-image-to-image"
          : "flux-2/pro-image-to-image";
    } else {
      // Text-to-image mode
      model =
        modelType === "flex"
          ? "flux-2/flex-text-to-image"
          : "flux-2/pro-text-to-image";
    }

    const input: any = {
      prompt: request.prompt,
      aspect_ratio: request.aspect_ratio || "1:1",
      resolution: request.resolution || "1K",
    };

    // Add input_urls for image-to-image mode
    if (hasInputUrls) {
      input.input_urls = request.input_urls;
    }

    const jobRequest = {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateWanAnimate(
    request: WanAnimateRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    // Mode determines the model
    const model =
      request.mode === "replace"
        ? "wan/2-2-animate-replace"
        : "wan/2-2-animate-move";

    const input: any = {
      video_url: request.video_url,
      image_url: request.image_url,
      resolution: request.resolution || "480p",
    };

    const jobRequest = {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateZImage(
    request: ZImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const input = {
      prompt: request.prompt,
      aspect_ratio: request.aspect_ratio || "1:1",
    };

    const jobRequest = {
      model: "z-image",
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateGrokImagine(
    request: GrokImagineRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    // Detect generation mode
    const hasImageUrls = request.image_urls && request.image_urls.length > 0;
    const hasTaskId = !!request.task_id;
    const hasPrompt = !!request.prompt;

    let mode =
      request.generation_mode ||
      (hasTaskId && !hasPrompt && !hasImageUrls
        ? "upscale"
        : hasImageUrls || hasTaskId
          ? "image-to-video"
          : "text-to-video"); // Default to text-to-video if prompt provided

    // If user explicitly wants text-to-image
    if (request.generation_mode === "text-to-image") {
      mode = "text-to-image";
    }

    let model: string;
    let input: any = {};

    switch (mode) {
      case "upscale":
        model = "grok-imagine/upscale";
        input = { task_id: request.task_id };
        break;

      case "image-to-video":
        model = "grok-imagine/image-to-video";
        if (hasImageUrls) {
          input.image_urls = request.image_urls;
        }
        if (hasTaskId) {
          input.task_id = request.task_id;
          if (request.index !== undefined) {
            input.index = request.index;
          }
        }
        if (hasPrompt) {
          input.prompt = request.prompt;
        }
        if (request.aspect_ratio) {
          input.aspect_ratio = request.aspect_ratio;
        }
        input.mode = request.mode || "normal";
        break;

      case "text-to-video":
        model = "grok-imagine/text-to-video";
        input = {
          prompt: request.prompt,
          aspect_ratio: request.aspect_ratio || "1:1",
          mode: request.mode || "normal",
        };
        break;

      case "image-to-image":
        model = "grok-imagine-image-2-0/image-edit";
        input = {
          prompt: request.prompt,
          aspect_ratio: request.aspect_ratio || "1:1",
          image_urls: request.image_urls,
        };
        break;

      case "text-to-image":
        model = "grok-imagine-image-2-0/text-to-image";
        input = {
          prompt: request.prompt,
          aspect_ratio: request.aspect_ratio || "1:1",
        };
        break;

      case "video-1.5-preview":
        model = "grok-imagine-video-1-5-preview";
        input = compactInput({
          prompt: request.prompt,
          image_urls: request.image_urls,
          first_frame_url: request.first_frame_url,
          last_frame_url: request.last_frame_url,
          loop_url: request.loop_url,
          keyframes: request.keyframes,
          aspect_ratio: request.aspect_ratio,
          resolution: request.resolution,
          duration: request.duration,
          enable_audio: request.enable_audio,
          nsfw_checker: request.nsfw_checker,
        });
        break;

      case "extend":
        model = "grok-imagine/extend";
        input = {
          task_id: request.task_id,
          prompt: request.prompt,
          extend_at: request.extend_at,
          extend_times: request.extend_times,
        };
        break;

      case "segment-map":
        model = "grok-imagine-image-2-0/segment-map";
        input = compactInput({
          task_id: request.task_id,
          image_url: request.image_url,
        });
        break;

      default:
        throw new Error(`Unsupported Grok Imagine generation mode: ${mode}`);
    }

    const jobRequest = {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateInfiniTalk(
    request: InfiniTalkRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const input: any = {
      image_url: request.image_url,
      audio_url: request.audio_url,
      prompt: request.prompt,
      resolution: request.resolution || "480p",
    };

    if (request.seed !== undefined) {
      input.seed = request.seed;
    }

    const jobRequest = {
      model: "infinitalk/from-audio",
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateTopazUpscaleImage(
    request: TopazUpscaleImageRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const jobRequest = {
      model: "topaz/image-upscale",
      input: {
        image_url: request.image_url,
        upscale_factor: request.upscale_factor || "2",
      },
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }

  async generateKlingAvatar(
    request: KlingAvatarRequest,
  ): Promise<KieAiResponse<TaskResponse>> {
    const quality = request.quality || "standard";
    const model =
      quality === "pro" ? "kling/ai-avatar-pro" : "kling/ai-avatar-standard";

    const input = {
      image_url: request.image_url,
      audio_url: request.audio_url,
      prompt: request.prompt,
    };

    const jobRequest = {
      model,
      input,
      callBackUrl: this.callbackUrl(request.callBackUrl),
    };

    return this.makeRequest<TaskResponse>(
      "/jobs/createTask",
      "POST",
      jobRequest,
    );
  }
}
