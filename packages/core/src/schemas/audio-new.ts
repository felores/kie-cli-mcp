import { z } from "zod";

const callbackUrlField = z
  .string()
  .url()
  .optional()
  .describe(
    "Optional URL for task completion notifications (uses KIE_AI_CALLBACK_URL if not provided)",
  );

// Seed Audio 1.5

export const SEED_AUDIO_TARGET_LANGUAGES = [
  "zh",
  "en",
  "ja",
  "ko",
  "de",
  "fr",
  "pt-BR",
  "th",
  "id",
  "vi",
  "ms",
  "fil",
  "it",
  "ru",
  "nl",
  "pl",
  "tr",
  "sv",
  "es-ES",
  "es-MX",
  "ar",
  "pt-PT",
  "fi",
  "da",
  "no",
  "cs",
  "hu",
  "el",
  "ro",
  "hi",
] as const;

export type SeedAudioMode =
  | "text-to-audio"
  | "video-to-audio"
  | "video-dubbing"
  | "audio-separation";

export interface SeedAudioRouteInput {
  audio_url?: string;
  prompt?: string;
  video_url?: string;
  target_language?: string;
}

export function resolveSeedAudioMode(data: SeedAudioRouteInput): SeedAudioMode {
  if (data.audio_url && !data.video_url && !data.target_language) {
    return "audio-separation";
  }
  if (data.target_language) return "video-dubbing";
  if (data.video_url) return "video-to-audio";
  return "text-to-audio";
}

export const SeedAudioSchema = z
  .object({
    prompt: z
      .string()
      .min(1)
      .max(10000)
      .optional()
      .describe(
        "Text to speak, scene, speakers, and sound description. Required for text-to-audio and video-to-audio; must contain the exact words to be spoken in quotes. Optional on audio-separation to describe wanted tracks. Not supported for video-dubbing.",
      ),
    reference_audio_urls: z
      .array(z.string().url())
      .min(1)
      .max(6)
      .optional()
      .describe(
        "Up to 6 reference voice URLs (MP3 or WAV, 2-30 s each, 180 s total). Supported for text-to-audio and video-to-audio only. Cannot be combined with reference_image_url.",
      ),
    reference_image_url: z
      .string()
      .url()
      .optional()
      .describe(
        "One scene reference image URL. Text-to-audio only. Cannot be combined with reference_audio_urls.",
      ),
    video_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Source MP4 or MOV video URL (4-360 s, 12-60 fps, up to 1080p). Required for video-to-audio and video-dubbing.",
      ),
    target_language: z
      .enum(SEED_AUDIO_TARGET_LANGUAGES)
      .optional()
      .describe(
        "Language to dub into. Video-dubbing only; the source speech must be Chinese or English.",
      ),
    audio_url: z
      .string()
      .url()
      .optional()
      .describe(
        "Audio to separate (MP3 or WAV, 2-360 s, up to 90 MB). Selects audio-separation when sent without video_url or target_language.",
      ),
    output_format: z
      .enum(["mp3", "wav"])
      .default("mp3")
      .describe("Output audio format: mp3 (default) or wav"),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const mode = resolveSeedAudioMode(data);
    const add = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    if (mode === "text-to-audio") {
      if (!data.prompt) add(["prompt"], "prompt is required for text-to-audio");
      if (data.audio_url)
        add(
          ["audio_url"],
          "audio_url is only supported for audio-separation when video_url and target_language are omitted",
        );
      if (data.video_url)
        add(["video_url"], "video_url is not supported for text-to-audio");
      if (data.target_language)
        add(
          ["target_language"],
          "target_language is only supported for video-dubbing",
        );
      if (data.reference_image_url && data.reference_audio_urls?.length)
        add(
          ["reference_image_url"],
          "reference_image_url cannot be combined with reference_audio_urls",
        );
      return;
    }

    if (mode === "video-to-audio") {
      if (!data.prompt)
        add(["prompt"], "prompt is required for video-to-audio");
      if (!data.video_url)
        add(["video_url"], "video_url is required for video-to-audio");
      if (data.audio_url)
        add(["audio_url"], "audio_url is not supported for video-to-audio");
      if (data.target_language)
        add(
          ["target_language"],
          "target_language is only supported for video-dubbing",
        );
      if (data.reference_image_url)
        add(
          ["reference_image_url"],
          "reference_image_url is only supported for text-to-audio",
        );
      return;
    }

    if (mode === "video-dubbing") {
      if (!data.video_url)
        add(["video_url"], "video_url is required for video-dubbing");
      if (data.prompt)
        add(["prompt"], "prompt is not supported for video-dubbing");
      if (data.reference_audio_urls?.length)
        add(
          ["reference_audio_urls"],
          "reference_audio_urls is not supported for video-dubbing",
        );
      if (data.reference_image_url)
        add(
          ["reference_image_url"],
          "reference_image_url is only supported for text-to-audio",
        );
      if (data.audio_url)
        add(["audio_url"], "audio_url is not supported for video-dubbing");
      return;
    }

    if (data.reference_audio_urls?.length)
      add(
        ["reference_audio_urls"],
        "reference_audio_urls is not supported for audio-separation",
      );
    if (data.reference_image_url)
      add(
        ["reference_image_url"],
        "reference_image_url is only supported for text-to-audio",
      );
  });

// Gemini TTS

export const GEMINI_TTS_MODELS = [
  "google/gemini-2-5-pro-tts",
  "google/gemini-3-1-flash-tts",
  "google/gemini-3-8-flash-tts",
  "google/gemini-3-8-flash-lite-tts",
] as const;

export const GEMINI_TTS_LEGACY_VOICES = [
  "Achernar",
  "Achird",
  "Algenib",
  "Algieba",
  "Alnilam",
  "Aoede",
  "Autonoe",
  "Callirrhoe",
  "Charon",
  "Despina",
  "Enceladus",
  "Erinome",
  "Fenrir",
  "Gacrux",
  "Iapetus",
  "Kore",
  "Laomedeia",
  "Leda",
  "Orus",
  "Puck",
  "Pulcherrima",
  "Rasalgethi",
  "Sadachbia",
  "Sadaltager",
  "Schedar",
  "Sulafat",
  "Umbriel",
  "Vindemiatrix",
  "Zephyr",
  "Zubenelgenubi",
] as const;

export const GEMINI_TTS_VOICE_NAMES = [
  "Bodi",
  "Lumi",
  "Sadaltager",
  "Sola",
  "Sulafat",
  "Varo",
  "Zephyr",
  "Koda",
  "Kore",
  "Nika",
  "Tavi",
  "Zeno",
  "Algenib",
  "Despina",
  "Erinome",
  "Kira",
  "Ludo",
  "Mako",
  "Rasalgethi",
  "Rina",
  "Alnilam",
  "Brio",
  "Jori",
  "Laomedeia",
  "Rami",
  "Veda",
  "Achird",
  "Enzo",
  "Riko",
  "Sami",
  "Zali",
  "Zubenelgenubi",
  "Algieba",
  "Aoede",
  "Autonoe",
  "Callirrhoe",
  "Enceladus",
  "Gero",
  "Iapetus",
  "Neno",
  "Olin",
  "Tari",
  "Umbriel",
  "Achernar",
  "Charon",
  "Daro",
  "Fola",
  "Hali",
  "Milo",
  "Puck",
  "Arlo",
  "Cleo",
  "Fenrir",
  "Finn",
  "Leda",
  "Lora",
  "Orus",
  "Enya",
  "Jett",
  "Knox",
  "Nyla",
  "Sadachbia",
  "Vindemiatrix",
  "Cruz",
  "Elio",
  "Gacrux",
  "Pulcherrima",
  "Schedar",
  "Tova",
  "Zuri",
] as const;

const GEMINI_TTS_LEGACY_VOICE_SET = new Set<string>(GEMINI_TTS_LEGACY_VOICES);

const GEMINI_TTS_SPEAKER_ID = z
  .string()
  .regex(/^Speaker \d+$/, 'speaker_id must be in the "Speaker N" format')
  .describe('Speaker identifier in the "Speaker N" format, e.g. "Speaker 1"');

const GeminiTtsSpeakerSchema = z.object({
  speaker_id: GEMINI_TTS_SPEAKER_ID,
  voice_name: z
    .enum(GEMINI_TTS_VOICE_NAMES)
    .optional()
    .describe(
      "Preset voice name. Required for Gemini 2.5 and 3.1 (30 legacy voices). Optional for Gemini 3.8 models (default Fola) and mutually exclusive with replica.",
    ),
  replica: z
    .object({
      source_audio_url: z
        .string()
        .url()
        .describe(
          "URL of a 10-30 second reference recording of one adult speaker",
        ),
      consent_audio_url: z
        .string()
        .url()
        .describe(
          "URL of the consent recording where the same person reads the required consent sentence",
        ),
    })
    .optional()
    .describe(
      "Voice clone settings for Gemini 3.8 models only. Mutually exclusive with voice_name.",
    ),
  audio_profile: z
    .string()
    .optional()
    .describe(
      "Audio profile description, e.g. a warm and soothing narrator. Gemini 2.5 and 3.1 only.",
    ),
  accent: z
    .enum([
      "Neutral",
      "American (Gen)",
      "American (Valley)",
      "American (South)",
      "British (RP)",
      "British (Brixton)",
      "Transatlantic",
      "Australian",
    ])
    .optional()
    .describe(
      "Speaker accent. Required for Gemini 2.5 and 3.1 only; not used by Gemini 3.8 models.",
    ),
  style: z
    .enum([
      "Vocal Smile",
      "Newscaster",
      "Whisper",
      "Empathetic",
      "Promo/Hype",
      "Deadpan",
    ])
    .optional()
    .describe(
      "Emotional style. Gemini 2.5 and 3.1 only; not used by Gemini 3.8 models.",
    ),
  pace: z
    .enum(["Natural", "Rapid Fire", "The Drift", "Staccato"])
    .optional()
    .describe(
      "Speaking pace. Gemini 2.5 and 3.1 only; not used by Gemini 3.8 models.",
    ),
});

const GeminiTtsDialogueTurnSchema = z.object({
  speaker_id: GEMINI_TTS_SPEAKER_ID,
  text: z
    .string()
    .min(1)
    .max(10000)
    .describe("Text spoken by the speaker (max 10000 characters)"),
  style: z
    .string()
    .optional()
    .describe(
      "Per-turn speaking style, e.g. tone, emotion, and pace. Gemini 3.8 models only.",
    ),
});

export const GeminiTtsSchema = z
  .object({
    model: z
      .enum(GEMINI_TTS_MODELS)
      .default("google/gemini-3-8-flash-tts")
      .describe(
        "Gemini TTS model. Default google/gemini-3-8-flash-tts. Gemini 2.5 and 3.1 accept scene, sample_context, and legacy speaker fields; Gemini 3.8 models accept filler_words, replica, and per-turn style.",
      ),
    speakers: z
      .array(GeminiTtsSpeakerSchema)
      .describe("Speaker configurations"),
    dialogue_turns: z
      .array(GeminiTtsDialogueTurnSchema)
      .describe("Dialogue turns, rendered in order"),
    temperature: z
      .number()
      .min(0)
      .max(2)
      .default(1)
      .describe("Sampling temperature from 0 to 2 (default 1)"),
    scene: z
      .string()
      .optional()
      .describe("Scene description. Gemini 2.5 and 3.1 only."),
    sample_context: z
      .string()
      .optional()
      .describe("Sample context and overall tone. Gemini 2.5 and 3.1 only."),
    filler_words: z
      .boolean()
      .optional()
      .describe(
        "Insert filler words and natural sounds in two-speaker dialogue. Gemini 3.8 models only.",
      ),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const legacy =
      data.model === "google/gemini-2-5-pro-tts" ||
      data.model === "google/gemini-3-1-flash-tts";
    const add = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    if (legacy) {
      if (data.filler_words !== undefined)
        add(
          ["filler_words"],
          "filler_words is only supported by Gemini 3.8 TTS models",
        );
      data.speakers.forEach((speaker, index) => {
        if (!speaker.voice_name) {
          add(
            ["speakers", index, "voice_name"],
            "voice_name is required for Gemini 2.5 and 3.1 TTS",
          );
        } else if (!GEMINI_TTS_LEGACY_VOICE_SET.has(speaker.voice_name)) {
          add(
            ["speakers", index, "voice_name"],
            "voice_name is not supported by Gemini 2.5 and 3.1 TTS",
          );
        }
        if (!speaker.accent)
          add(
            ["speakers", index, "accent"],
            "accent is required for Gemini 2.5 and 3.1 TTS",
          );
        if (speaker.replica !== undefined)
          add(
            ["speakers", index, "replica"],
            "replica is only supported by Gemini 3.8 TTS models",
          );
      });
      data.dialogue_turns.forEach((turn, index) => {
        if (turn.style !== undefined)
          add(
            ["dialogue_turns", index, "style"],
            "Per-turn style is only supported by Gemini 3.8 TTS models",
          );
      });
      return;
    }

    if (data.scene !== undefined)
      add(
        ["scene"],
        "scene is only supported by Gemini 2.5 and 3.1 TTS models",
      );
    if (data.sample_context !== undefined)
      add(
        ["sample_context"],
        "sample_context is only supported by Gemini 2.5 and 3.1 TTS models",
      );
    data.speakers.forEach((speaker, index) => {
      if (speaker.audio_profile !== undefined)
        add(
          ["speakers", index, "audio_profile"],
          "audio_profile is only supported by Gemini 2.5 and 3.1 TTS models",
        );
      if (speaker.accent !== undefined)
        add(
          ["speakers", index, "accent"],
          "accent is only supported by Gemini 2.5 and 3.1 TTS models",
        );
      if (speaker.style !== undefined)
        add(
          ["speakers", index, "style"],
          "Speaker style is only supported by Gemini 2.5 and 3.1 TTS models",
        );
      if (speaker.pace !== undefined)
        add(
          ["speakers", index, "pace"],
          "pace is only supported by Gemini 2.5 and 3.1 TTS models",
        );
      if (speaker.voice_name !== undefined && speaker.replica !== undefined)
        add(
          ["speakers", index, "replica"],
          "voice_name and replica are mutually exclusive",
        );
    });
  });

// Nemotron 3.5 Transcribe

export const NEMOTRON_TRANSCRIBE_LANGUAGES = [
  "en",
  "zh",
  "ja",
  "ko",
  "fr",
  "de",
  "es",
  "pt",
  "it",
  "ru",
  "nl",
  "pl",
  "cs",
  "sk",
  "hi",
  "bg",
  "hr",
  "da",
  "et",
  "fi",
  "hu",
  "lv",
  "lt",
  "ro",
  "sl",
  "sv",
  "th",
  "uk",
  "ar",
  "el",
  "he",
  "mt",
] as const;

export const NemotronTranscribeSchema = z
  .object({
    audio_url: z
      .string()
      .url()
      .describe(
        "Public audio or video URL to transcribe (MP3, WAV, M4A/AAC, FLAC, OGG/Opus, WEBM, MP4, MOV; up to 60 minutes and 200 MB)",
      ),
    timestamps: z
      .boolean()
      .optional()
      .describe(
        "Return word-level timestamps and speaker labels. Transcription only; cannot be combined with target_language.",
      ),
    target_language: z
      .enum(NEMOTRON_TRANSCRIBE_LANGUAGES)
      .optional()
      .describe(
        "Translate the speech into this language instead of transcribing. Cannot be combined with timestamps.",
      ),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    if (data.timestamps !== undefined && data.target_language) {
      ctx.addIssue({
        code: "custom",
        path: ["timestamps"],
        message: "timestamps and target_language are mutually exclusive",
      });
    }
  });

// Suno Music API

export const SUNO_MUSIC_API_OPERATIONS = [
  "extend",
  "upload-and-extend-audio",
  "cover-generate",
  "upload-and-cover-audio",
  "add-vocals",
  "add-instrumental",
  "replace-section",
  "separate-vocals",
  "remove-fx",
  "convert-to-wav-format",
  "get-timestamped-lyrics",
  "generate-lyrics",
  "generate-midi-from-audio",
  "create-music-video",
  "boost-music-style",
  "generate-sounds",
  "generate-speech",
  "generate-mashup",
  "generate-persona",
  "validation-phrase",
  "regenerate-phrase",
  "create-voice",
  "check-voice",
] as const;

export type SunoMusicApiOperation = (typeof SUNO_MUSIC_API_OPERATIONS)[number];

export const SUNO_MUSIC_API_MODEL_IDS: Record<SunoMusicApiOperation, string> = {
  extend: "ai-music-api/extend",
  "upload-and-extend-audio": "ai-music-api/upload-and-extend-audio",
  "cover-generate": "ai-music-api/cover-generate",
  "upload-and-cover-audio": "ai-music-api/upload-and-cover-audio",
  "add-vocals": "ai-music-api/add-vocals",
  "add-instrumental": "ai-music-api/add-instrumental",
  "replace-section": "ai-music-api/replace-section",
  "separate-vocals": "ai-music-api/separate-vocals",
  "remove-fx": "ai-music-api/remove-fx",
  "convert-to-wav-format": "ai-music-api/convert-to-wav-format",
  "get-timestamped-lyrics": "ai-music-api/timeStamped-lyrics",
  "generate-lyrics": "ai-music-api/generate-lyrics",
  "generate-midi-from-audio": "ai-music-api/generate-midi-from-audio",
  "create-music-video": "ai-music-api/create-music-video",
  "boost-music-style": "ai-music-api/boost-music-style",
  "generate-sounds": "ai-music-api/sounds",
  "generate-speech": "ai-music-api/speech",
  "generate-mashup": "ai-music-api/mashup",
  "generate-persona": "ai-music-api/generate-persona",
  "validation-phrase": "ai-music-api/validation-phrase",
  "regenerate-phrase": "ai-music-api/regenerate-phrase",
  "create-voice": "ai-music-api/create-voice",
  "check-voice": "ai-music-api/check-voice",
};

export const SUNO_MUSIC_API_SYNC_OPERATIONS: readonly SunoMusicApiOperation[] =
  ["get-timestamped-lyrics", "check-voice"];

const SUNO_MUSIC_MODELS = [
  "V6",
  "V6_MINI",
  "V6_WILD",
  "V6_1",
  "V6_1_WILD",
] as const;

const SUNO_STEM_NAMES = [
  "Lead Vocal",
  "Drum Kit",
  "Kick",
  "Snare",
  "Risers",
  "Bass",
  "Backing Vocals",
  "Piano",
  "Electric Guitar",
  "Percussion",
  "String Section",
  "Synth",
  "Acoustic Guitar",
  "Sound Effects",
  "Synth Pad",
  "Synth Bass",
  "Guitar",
  "Brass Section",
  "Organ",
  "Electronic Drum Kit",
  "Lead Electric Guitar",
  "Synth Keys",
  "Rhythm Electric Guitar",
  "Electric Piano",
  "Upright Bass",
  "Keyboards",
  "Distorted Electric Guitar",
  "Synth Strings",
  "Synth Lead",
  "Woodwinds",
  "Rhythm Acoustic Guitar",
  "Flute",
  "Harp",
  "Tambourine",
  "Trumpet",
  "Arpeggiator",
  "Accordion",
  "Fiddle",
  "Pedal Steel Guitar",
  "Synth Voice",
  "Violin",
  "Digital Piano",
  "Synth Brass",
  "Mandolin",
  "Choir",
  "Banjo",
  "Bells",
  "Clarinet",
  "Tenor Saxophone",
  "Trombone",
  "Shaker",
  "French Horn",
  "Glockenspiel",
  "Electric Bass",
  "Cello",
  "Timpani",
  "Harmonica",
  "Marimba",
  "Vibraphone",
  "Lap Steel Guitar",
  "Saxophone",
  "Orchestra",
  "Horns",
  "Cymbals",
  "Hand Clap",
  "Oboe",
  "Celesta",
  "Congas",
  "Drone",
  "Alto Saxophone",
  "Double Bass",
  "Ukulele",
  "Harpsichord",
  "Baritone Saxophone",
  "Xylophone",
  "Tuba",
  "Bass Guitar",
  "Whistle",
  "Lead Guitar",
  "Rhodes",
  "808",
  "Bongos",
  "Bassoon",
  "Cowbell",
  "Viola",
  "Sitar",
  "Steel Drums",
  "Piccolo",
  "Theremin",
  "Bagpipes",
  "Hi-Hat",
  "Music Box",
  "Melodica",
  "Tabla",
  "Koto",
  "Djembe",
  "Taiko",
  "Didgeridoo",
] as const;

const SUNO_SOUND_KEYS = [
  "Any",
  "Cm",
  "C#m",
  "Dm",
  "D#m",
  "Em",
  "Fm",
  "F#m",
  "Gm",
  "G#m",
  "Am",
  "A#m",
  "Bm",
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

const SUNO_VALIDATION_LANGUAGES = [
  "en",
  "zh",
  "es",
  "fr",
  "pt",
  "de",
  "ja",
  "ko",
  "hi",
  "ru",
] as const;

const SUNO_ALLOWED_FIELDS: Record<SunoMusicApiOperation, readonly string[]> = {
  extend: [
    "audio_id",
    "prompt",
    "style",
    "title",
    "continue_at",
    "model",
    "negative_tags",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "persona_id",
    "persona_model",
    "instrumental",
    "lyrics",
    "variety",
    "max_mode",
  ],
  "upload-and-extend-audio": [
    "upload_url",
    "instrumental",
    "prompt",
    "style",
    "title",
    "continue_at",
    "model",
    "negative_tags",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "persona_id",
    "persona_model",
    "lyrics",
    "variety",
    "max_mode",
  ],
  "cover-generate": ["task_id"],
  "upload-and-cover-audio": [
    "upload_url",
    "prompt",
    "style",
    "title",
    "instrumental",
    "model",
    "negative_tags",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "persona_id",
    "persona_model",
    "duration",
    "lyrics",
    "variety",
    "task_id",
    "audio_id",
    "max_mode",
  ],
  "add-vocals": [
    "prompt",
    "model",
    "title",
    "negative_tags",
    "style",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "upload_url",
    "lyrics",
    "variety",
    "max_mode",
  ],
  "add-instrumental": [
    "upload_url",
    "model",
    "title",
    "negative_tags",
    "tags",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "lyrics",
    "variety",
    "max_mode",
  ],
  "replace-section": [
    "prompt",
    "tags",
    "title",
    "negative_tags",
    "infill_start_s",
    "infill_end_s",
    "full_lyrics",
    "lyrics",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "variety",
    "persona_id",
    "persona_model",
    "max_mode",
    "task_id",
    "audio_id",
    "upload_url",
    "model",
  ],
  "separate-vocals": ["type", "stem_name", "task_id", "audio_id", "audio_url"],
  "remove-fx": ["task_id", "audio_id", "audio_url"],
  "convert-to-wav-format": ["task_id", "audio_id"],
  "get-timestamped-lyrics": ["task_id", "audio_id"],
  "generate-lyrics": ["prompt"],
  "generate-midi-from-audio": ["task_id", "audio_id"],
  "create-music-video": ["task_id", "audio_id", "author", "domain_name"],
  "boost-music-style": ["content"],
  "generate-sounds": [
    "prompt",
    "model",
    "sound_loop",
    "sound_tempo",
    "sound_key",
    "grab_lyrics",
  ],
  "generate-speech": [
    "customMode",
    "model",
    "prompt",
    "script",
    "tone",
    "variety",
    "vocalGender",
    "backgroundMusic",
  ],
  "generate-mashup": [
    "upload_url_list",
    "prompt",
    "style",
    "title",
    "model",
    "vocal_gender",
    "style_weight",
    "weirdness_constraint",
    "audio_weight",
    "duration",
    "lyrics",
    "variety",
    "persona_id",
    "persona_model",
    "max_mode",
  ],
  "generate-persona": [
    "task_id",
    "audio_id",
    "name",
    "description",
    "vocal_start",
    "vocal_end",
    "style",
  ],
  "validation-phrase": [
    "voice_url",
    "vocal_start_s",
    "vocal_end_s",
    "language",
  ],
  "regenerate-phrase": ["task_id"],
  "create-voice": [
    "task_id",
    "verify_url",
    "voice_name",
    "description",
    "style",
    "singer_skill_level",
  ],
  "check-voice": ["task_id"],
};

export const SunoMusicApiSchema = z
  .object({
    operation: z
      .enum(SUNO_MUSIC_API_OPERATIONS)
      .describe("Suno Music API operation to run"),
    task_id: z
      .string()
      .min(1)
      .optional()
      .describe("Task ID of a source or validation task"),
    audio_id: z
      .string()
      .min(1)
      .optional()
      .describe("Audio track or stem ID from a completed Suno task"),
    audio_url: z
      .string()
      .url()
      .optional()
      .describe("Public audio URL for audio-separation or remove-fx"),
    upload_url: z
      .string()
      .url()
      .optional()
      .describe("Public source audio URL to extend, cover, or add tracks to"),
    upload_url_list: z
      .array(z.string().url())
      .min(2)
      .optional()
      .describe("Two public audio URLs for generate-mashup"),
    prompt: z
      .string()
      .min(1)
      .max(5000)
      .optional()
      .describe(
        "Prompt or lyrics text. Operation limits apply: 200 chars for generate-lyrics, 500 for generate-sounds, 3000 for generate-speech, and 5000 elsewhere.",
      ),
    style: z
      .string()
      .min(1)
      .max(1000)
      .optional()
      .describe("Music style or genre, up to 1000 characters"),
    title: z
      .string()
      .min(1)
      .max(100)
      .optional()
      .describe(
        "Track title, up to 100 characters (80 for upload-and-cover-audio)",
      ),
    negative_tags: z
      .string()
      .min(1)
      .optional()
      .describe("Music styles or traits to exclude"),
    tags: z
      .string()
      .min(1)
      .max(1000)
      .optional()
      .describe("Style tags for replace-section or add-instrumental"),
    lyrics: z
      .string()
      .min(1)
      .max(5000)
      .optional()
      .describe("Lyrics text, up to 5000 characters"),
    full_lyrics: z
      .string()
      .min(1)
      .optional()
      .describe("Complete lyrics after section replacement"),
    infill_start_s: z
      .number()
      .min(0)
      .optional()
      .describe("Section replacement start time in seconds"),
    infill_end_s: z
      .number()
      .min(0)
      .optional()
      .describe("Section replacement end time in seconds"),
    continue_at: z
      .number()
      .positive()
      .optional()
      .describe("Time in seconds where the extension begins"),
    model: z
      .enum(SUNO_MUSIC_MODELS)
      .optional()
      .describe(
        "Suno music model version for the input: V6, V6_MINI, V6_WILD, V6_1, or V6_1_WILD",
      ),
    vocal_gender: z
      .enum(["m", "f"])
      .optional()
      .describe("Vocal gender preference: m or f"),
    style_weight: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe("Style adherence from 0 to 1, up to 2 decimal places"),
    weirdness_constraint: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe("Creative deviation from 0 to 1, up to 2 decimal places"),
    audio_weight: z
      .number()
      .min(0)
      .max(1)
      .multipleOf(0.01)
      .optional()
      .describe("Audio weight from 0 to 1, up to 2 decimal places"),
    persona_id: z
      .string()
      .min(1)
      .optional()
      .describe("Persona or voice ID to apply"),
    persona_model: z
      .enum(["style_persona", "voice_persona"])
      .optional()
      .describe("Persona model: style_persona or voice_persona"),
    duration: z
      .number()
      .int()
      .min(10)
      .max(360)
      .optional()
      .describe("Target length in seconds from 10 to 360"),
    instrumental: z
      .boolean()
      .optional()
      .describe("Generate instrumental audio without vocals"),
    variety: z
      .number()
      .int()
      .min(0)
      .max(4)
      .optional()
      .describe("Variety from 0 to 4"),
    max_mode: z
      .boolean()
      .optional()
      .describe("Enable Max Mode for supported V6 models"),
    image_urls: z
      .array(z.string().url())
      .optional()
      .describe(
        "Image references for generate-music only; not supported by any suno_music_api operation",
      ),
    video_urls: z
      .array(z.string().url())
      .optional()
      .describe(
        "Video references for generate-music only; not supported by any suno_music_api operation",
      ),
    midi_urls: z
      .array(z.string().url())
      .optional()
      .describe(
        "MIDI references for generate-music only; not supported by any suno_music_api operation",
      ),
    type: z
      .enum(["separate_vocal", "split_stem", "split_stem_advanced"])
      .optional()
      .describe("Stem separation mode"),
    stem_name: z
      .enum(SUNO_STEM_NAMES)
      .optional()
      .describe(
        "Target stem for split_stem_advanced; required and only valid with that mode",
      ),
    sound_loop: z.boolean().optional().describe("Loop the generated sound"),
    sound_tempo: z
      .number()
      .int()
      .min(1)
      .max(300)
      .optional()
      .describe("Sound tempo in BPM from 1 to 300"),
    sound_key: z
      .enum(SUNO_SOUND_KEYS)
      .optional()
      .describe("Musical key, default Any"),
    grab_lyrics: z
      .boolean()
      .optional()
      .describe("Capture lyrics subtitles after completion"),
    customMode: z
      .boolean()
      .optional()
      .describe(
        "Generate Speech mode: false is Simple (prompt), true is Advanced (script)",
      ),
    script: z
      .string()
      .min(1)
      .max(5000)
      .optional()
      .describe("Text to be spoken for generate-speech Advanced mode"),
    tone: z
      .string()
      .max(1000)
      .optional()
      .describe("Tone, rhythm, emotion, and setting for generate-speech"),
    vocalGender: z
      .enum(["f", "m"])
      .optional()
      .describe("Vocal gender for generate-speech Advanced mode"),
    backgroundMusic: z
      .boolean()
      .optional()
      .describe("Add background music in generate-speech Advanced mode"),
    author: z
      .string()
      .min(1)
      .max(50)
      .optional()
      .describe("Artist or creator name on the music video cover"),
    domain_name: z
      .string()
      .min(1)
      .max(50)
      .optional()
      .describe("Website or brand watermark for the music video"),
    verify_url: z
      .string()
      .url()
      .optional()
      .describe("Verification recording URL for create-voice"),
    voice_name: z
      .string()
      .min(1)
      .optional()
      .describe("Custom voice name for create-voice"),
    name: z
      .string()
      .min(1)
      .optional()
      .describe("Persona name for generate-persona"),
    description: z
      .string()
      .min(1)
      .optional()
      .describe("Persona or voice description"),
    singer_skill_level: z
      .enum(["beginner", "intermediate", "advanced", "professional"])
      .optional()
      .describe("Singer skill level, default beginner"),
    voice_url: z
      .string()
      .url()
      .optional()
      .describe("Original voice recording URL for validation-phrase"),
    vocal_start_s: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe("Vocal segment start in seconds"),
    vocal_end_s: z
      .number()
      .int()
      .min(0)
      .optional()
      .describe("Vocal segment end in seconds"),
    vocal_start: z
      .number()
      .min(0)
      .optional()
      .describe("Persona analysis segment start in seconds, default 0"),
    vocal_end: z
      .number()
      .min(0)
      .multipleOf(0.01)
      .optional()
      .describe("Persona analysis segment end in seconds, default 30"),
    language: z
      .enum(SUNO_VALIDATION_LANGUAGES)
      .optional()
      .describe("Language code for the validation phrase"),
    content: z
      .string()
      .min(1)
      .optional()
      .describe("Style description for boost-music-style"),
    callBackUrl: callbackUrlField,
  })
  .superRefine((data, ctx) => {
    const operation = data.operation;
    const add = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });
    const isSet = (key: keyof typeof data) => data[key] !== undefined;
    const requireField = (key: keyof typeof data, reason?: string) => {
      if (!isSet(key))
        add([key], reason ?? `${String(key)} is required for ${operation}`);
    };

    const allowed = SUNO_ALLOWED_FIELDS[operation];
    for (const [key, value] of Object.entries(data)) {
      if (key === "operation" || key === "callBackUrl" || value === undefined)
        continue;
      if (!allowed.includes(key)) {
        add([key], `${key} is not supported for Suno operation ${operation}`);
      }
    }

    if (data.negative_tags && data.negative_tags.length > 200) {
      if (operation === "add-vocals" || operation === "add-instrumental")
        add(["negative_tags"], "negative_tags must be 200 characters or fewer");
    }

    switch (operation) {
      case "extend": {
        requireField("audio_id");
        requireField("model");
        if (data.instrumental === true) {
          if (isSet("prompt"))
            add(
              ["prompt"],
              "prompt cannot be combined with instrumental: true",
            );
          if (isSet("lyrics"))
            add(
              ["lyrics"],
              "lyrics cannot be combined with instrumental: true",
            );
          if (isSet("vocal_gender"))
            add(
              ["vocal_gender"],
              "vocal_gender cannot be combined with instrumental: true",
            );
        }
        break;
      }
      case "upload-and-extend-audio": {
        requireField("upload_url");
        requireField("model");
        if (data.instrumental === true) {
          if (isSet("prompt"))
            add(
              ["prompt"],
              "prompt cannot be combined with instrumental: true",
            );
          if (isSet("lyrics"))
            add(
              ["lyrics"],
              "lyrics cannot be combined with instrumental: true",
            );
          if (isSet("vocal_gender"))
            add(
              ["vocal_gender"],
              "vocal_gender cannot be combined with instrumental: true",
            );
        }
        break;
      }
      case "cover-generate": {
        requireField("task_id");
        break;
      }
      case "upload-and-cover-audio": {
        requireField("instrumental");
        requireField("model");
        const hasUpload = isSet("upload_url");
        const hasTask = isSet("task_id");
        const hasAudio = isSet("audio_id");
        if (hasUpload && (hasTask || hasAudio)) {
          add(
            ["upload_url"],
            "upload_url is mutually exclusive with task_id and audio_id",
          );
        }
        if (!hasUpload) {
          if (!hasTask)
            add(
              ["task_id"],
              "Provide upload_url, or task_id with audio_id for upload-and-cover-audio",
            );
          if (!hasAudio)
            add(
              ["audio_id"],
              "Provide upload_url, or task_id with audio_id for upload-and-cover-audio",
            );
        }
        if (data.title && data.title.length > 80)
          add(
            ["title"],
            "title must be 80 characters or fewer for upload-and-cover-audio",
          );
        if (data.instrumental === true) {
          if (isSet("prompt"))
            add(
              ["prompt"],
              "prompt cannot be combined with instrumental: true",
            );
          if (isSet("lyrics"))
            add(
              ["lyrics"],
              "lyrics cannot be combined with instrumental: true",
            );
          if (isSet("vocal_gender"))
            add(
              ["vocal_gender"],
              "vocal_gender cannot be combined with instrumental: true",
            );
        }
        break;
      }
      case "add-vocals": {
        requireField("upload_url");
        requireField("title");
        requireField("negative_tags");
        requireField("style");
        break;
      }
      case "add-instrumental": {
        requireField("upload_url");
        requireField("title");
        requireField("negative_tags");
        requireField("tags");
        break;
      }
      case "replace-section": {
        requireField("prompt");
        requireField("tags");
        requireField("title");
        requireField("infill_start_s");
        requireField("infill_end_s");
        requireField("full_lyrics");
        const hasUpload = isSet("upload_url");
        const hasTask = isSet("task_id");
        const hasAudio = isSet("audio_id");
        const hasModel = isSet("model");
        if (hasUpload) {
          if (hasTask)
            add(
              ["task_id"],
              "task_id cannot be combined with upload_url for replace-section",
            );
          if (hasAudio)
            add(
              ["audio_id"],
              "audio_id cannot be combined with upload_url for replace-section",
            );
          if (!hasModel)
            add(
              ["model"],
              "model is required when upload_url is provided for replace-section",
            );
        } else if (hasTask || hasAudio) {
          if (!hasTask)
            add(
              ["task_id"],
              "task_id is required when audio_id is provided for replace-section",
            );
          if (!hasAudio)
            add(
              ["audio_id"],
              "task_id and audio_id must be provided together for replace-section",
            );
          if (hasModel)
            add(
              ["model"],
              "model is only supported with upload_url for replace-section",
            );
        } else {
          add(
            ["task_id"],
            "Provide task_id and audio_id, or upload_url and model for replace-section",
          );
          add(
            ["upload_url"],
            "Provide task_id and audio_id, or upload_url and model for replace-section",
          );
        }
        if (
          data.infill_start_s !== undefined &&
          data.infill_end_s !== undefined &&
          data.infill_start_s < data.infill_end_s &&
          data.infill_end_s - data.infill_start_s < 10
        ) {
          add(
            ["infill_end_s"],
            "The replacement range must be at least 10 seconds",
          );
        }
        if (
          data.infill_start_s !== undefined &&
          data.infill_end_s !== undefined &&
          data.infill_start_s >= data.infill_end_s
        ) {
          add(
            ["infill_end_s"],
            "infill_end_s must be greater than infill_start_s",
          );
        }
        break;
      }
      case "separate-vocals": {
        const hasAudioUrl = isSet("audio_url");
        const hasTask = isSet("task_id");
        const hasAudio = isSet("audio_id");
        if (hasAudioUrl) {
          if (hasTask)
            add(
              ["task_id"],
              "task_id cannot be combined with audio_url for separate-vocals",
            );
          if (hasAudio)
            add(
              ["audio_id"],
              "audio_id cannot be combined with audio_url for separate-vocals",
            );
        } else {
          if (!hasTask)
            add(
              ["task_id"],
              "Provide task_id with audio_id, or audio_url for separate-vocals",
            );
          if (!hasAudio)
            add(
              ["audio_id"],
              "Provide task_id with audio_id, or audio_url for separate-vocals",
            );
        }
        const separationType = data.type ?? "separate_vocal";
        if (separationType === "split_stem_advanced") {
          if (!isSet("stem_name"))
            add(
              ["stem_name"],
              "stem_name is required when type is split_stem_advanced",
            );
        } else if (isSet("stem_name")) {
          add(
            ["stem_name"],
            "stem_name is only supported when type is split_stem_advanced",
          );
        }
        break;
      }
      case "remove-fx": {
        const hasAudioUrl = isSet("audio_url");
        const hasTask = isSet("task_id");
        const hasAudio = isSet("audio_id");
        if (hasAudioUrl) {
          if (hasTask)
            add(
              ["task_id"],
              "task_id cannot be combined with audio_url for remove-fx",
            );
          if (hasAudio)
            add(
              ["audio_id"],
              "audio_id cannot be combined with audio_url for remove-fx",
            );
        } else {
          if (!hasTask)
            add(
              ["task_id"],
              "Provide task_id with audio_id, or audio_url for remove-fx",
            );
          if (!hasAudio)
            add(
              ["audio_id"],
              "Provide task_id with audio_id, or audio_url for remove-fx",
            );
        }
        break;
      }
      case "convert-to-wav-format": {
        requireField("task_id");
        requireField("audio_id");
        break;
      }
      case "get-timestamped-lyrics": {
        requireField("task_id");
        requireField("audio_id");
        break;
      }
      case "generate-lyrics": {
        requireField("prompt");
        if (data.prompt && data.prompt.length > 200)
          add(
            ["prompt"],
            "prompt must be 200 characters or fewer for generate-lyrics",
          );
        break;
      }
      case "generate-midi-from-audio": {
        requireField("task_id");
        break;
      }
      case "create-music-video": {
        requireField("task_id");
        requireField("audio_id");
        break;
      }
      case "boost-music-style": {
        requireField("content");
        break;
      }
      case "generate-sounds": {
        requireField("prompt");
        requireField("model");
        if (data.prompt && data.prompt.length > 500)
          add(
            ["prompt"],
            "prompt must be 500 characters or fewer for generate-sounds",
          );
        break;
      }
      case "generate-speech": {
        if (!isSet("customMode")) {
          add(["customMode"], "customMode is required for generate-speech");
          break;
        }
        if (data.customMode === false) {
          requireField("prompt");
          if (data.prompt && data.prompt.length > 3000)
            add(
              ["prompt"],
              "prompt must be 3000 characters or fewer in Simple mode",
            );
          if (isSet("script"))
            add(["script"], "script is only supported when customMode is true");
          if (isSet("tone"))
            add(["tone"], "tone is only supported when customMode is true");
          if (isSet("variety"))
            add(
              ["variety"],
              "variety is only supported when customMode is true",
            );
          if (isSet("vocalGender"))
            add(
              ["vocalGender"],
              "vocalGender is only supported when customMode is true",
            );
          if (isSet("backgroundMusic"))
            add(
              ["backgroundMusic"],
              "backgroundMusic is only supported when customMode is true",
            );
        } else if (data.customMode === true) {
          requireField("script");
          if (isSet("prompt"))
            add(
              ["prompt"],
              "prompt is only supported when customMode is false",
            );
        }
        break;
      }
      case "generate-mashup": {
        requireField("upload_url_list");
        requireField("model");
        requireField("style");
        requireField("title");
        break;
      }
      case "generate-persona": {
        requireField("task_id");
        requireField("audio_id");
        requireField("name");
        requireField("description");
        const start = data.vocal_start ?? 0;
        const end = data.vocal_end ?? 30;
        if (start >= end) {
          add(["vocal_end"], "vocal_end must be greater than vocal_start");
        } else {
          const diff = end - start;
          if (diff < 10 || diff > 30)
            add(
              ["vocal_end"],
              "vocal_end - vocal_start must be between 10 and 30 seconds",
            );
        }
        break;
      }
      case "validation-phrase": {
        requireField("voice_url");
        requireField("vocal_start_s");
        requireField("vocal_end_s");
        if (
          data.vocal_start_s !== undefined &&
          data.vocal_end_s !== undefined &&
          data.vocal_end_s <= data.vocal_start_s
        ) {
          add(
            ["vocal_end_s"],
            "vocal_end_s must be greater than vocal_start_s",
          );
        }
        break;
      }
      case "regenerate-phrase": {
        requireField("task_id");
        break;
      }
      case "create-voice": {
        requireField("task_id");
        requireField("verify_url");
        break;
      }
      case "check-voice": {
        requireField("task_id");
        break;
      }
    }
  });
