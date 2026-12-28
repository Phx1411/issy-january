/**
 * January Birthday Month (January 2027) — Issy's Month
 * Zero-build interactive romantic calendar with snowfall, soundtrack,
 * segmented gallery (Memories / Sammy / Private Mike 18+), live personal message,
 * Supabase DB + Storage sync, and localStorage fallback.
 */

/* ==========================================================================
   1. HOST CONFIGURATION (Edit these values to personalize the app)
   ========================================================================== */

const APP_CONFIG = {
  herName: "Issy",
  heroSubtitle:
    "A month dedicated to the most important person for sweet Mike, I know I was late, but I always deliver, it's been an amazing time with you gorgeous beautiful incredible Swiss woman, we will have so many things to do, so be prepared!",

  // Calendar settings (January 2027 starts on Friday, Jan 1)
  year: 2027,
  monthIndex: 0, // 0 = January
  daysInMonth: 31,
  birthdayDay: 22,

  // Hidden Host Admin PIN (visit ?admin=true to unlock)
  adminPin: "0122",

  // Secret 4-digit passcode for Issy to unlock the private "Mike (18+)" gallery tab
  privateTabPin: "2201",

  // Supabase Credentials (leave as placeholders to preview locally with localStorage)
  supabaseUrl: "https://iwtwyvsbaalacyjryazh.supabase.co",
  supabaseAnonKey: "sb_publishable_tB8wigNcj-q-8vuHXpQ0ug_mcgDylJa",
  daysTable: "january_days",
  settingsTable: "site_settings",
  mediaTable: "site_media",
  storageBucket: "issy-media",

  // Local cache keys (bumped to clear old placeholder preview data)
  localDaysKey: "january_2027_birthday_days_v2",
  localMessageKey: "january_2027_personal_message_v3",
  localLetterResponseKey: "january_2027_letter_response_v1",
  localMediaKey: "january_2027_site_media_v1",

  // Optional: Paste a Spotify embed URL (e.g. "https://open.spotify.com/embed/playlist/...")
  // to show a Spotify player instead of uploaded/local audio tracks.
  spotifyEmbedUrl: "",
};

/**
 * Default personal message shown below the calendar.
 * Editable live anytime inside ?admin=true -> "Her Message ✦".
 */
const DEFAULT_PERSONAL_MESSAGE = {
  eyebrow: "A Note For You",
  title: "Message for my beautiful Issy",
  body: "Issy, I want to tell you so many things. My heart rejoices everyday I get to think about you, text you or call you. You've changed my life in a positive way, and I am always happy to do something with you. This is just a small thing I do, cause if you were to see the positive impact you've made in my life this is nothing. I was in a hard spot when I first started talking with you a year ago, for different reasons, but I'm glad that I got the courage to text you, and I did it in the brief window I had. I've always been a shy guy, but somehow luck gifted me with being able to be in your life. All I want is for me to continue to be useful in your life, add to it, that's what I want the most. I'm so sorry for not being perfect, for not delivering or disappointing you, I wish those things never happened, but I'm learning. For everytime I fuck up, at least I have the opportunity to get your heart back again. I've cried multiple times after our talks, cause I love spending time with you, and you make me emotional. Many nights I've gone to sleep hugging my pillow thinking it was you, how many nights I've gone to sleep wishing you were there next to me. I'm a cold guy, so everything my heart wants to tell you takes time, but I know that with all of these things I do little by little you understand it more and more. Issy I need you so much, you mean a ton, a fucking ton to me. I hope and dream that we keep doing all of these things we do almost everyday, and that your life goes perfect, your dreams come true, and that sweet Mike gets to be in your heart forever. Thanks Issy, this is all made from the bottom of my heart babe.",
};

/**
 * Optional static songs in your repo (in addition to any songs you upload in ?admin=true).
 * Example: { title: "Our Song", artist: "Artist Name", src: "media/music/our-song.mp3" }
 */
const SONGS_CONFIG = [];

/**
 * Optional static gallery items in your repo (in addition to items uploaded in ?admin=true).
 * Supported categories: "memories" | "sammy" | "mike"
 * Example:
 * { category: "memories", type: "image", src: "media/photo.jpg", date: "Dec 2026", caption: "Us" }
 */
const MEDIA_GALLERY_CONFIG = [];

/**
 * Default locked days — intentionally kept blank until Mike writes his personalized message.
 * Edit or lock/unlock any day anytime in ?admin=true (or directly on the calendar while in admin mode).
 */
const DEFAULT_LOCKED_TITLE = "Locked by Mike's Brain";

const LOCKED_DAYS_CONFIG = {
  1: { host_title: DEFAULT_LOCKED_TITLE, host_note: "" },
  10: { host_title: DEFAULT_LOCKED_TITLE, host_note: "" },
  16: { host_title: DEFAULT_LOCKED_TITLE, host_note: "" },
  22: { host_title: DEFAULT_LOCKED_TITLE, host_note: "" },
  31: { host_title: DEFAULT_LOCKED_TITLE, host_note: "" },
};

const QUICK_CHIPS_OPEN = [
  "Movie Night",
  "Long Call",
  "Surprise Me",
  "Game Night",
  "Special Request",
];

const QUICK_CHIPS_LOCKED = [
  "Can't wait 🥂",
  "So excited ✨",
  "What should I wear?",
  "Love this ❤️",
];

/**
 * Inside-joke & romantic phrases that drift gently down alongside the snowfall.
 */
const FLOATING_PHRASES = [
  "yas yas yas",
  "nonononono",
  "You are Always Eating",
  "Why is your phone never charged?",
  "You are always trying to see me naked",
  "please babe please no",
  "Im so sorry babe Im so so sorry",
  "I need you so much babe",
  "Ensueño",
  "Ayúdame!",
  "Porfavor!",
  "babe",
  "Gorgeous",
  "Sweet Mike",
  "cope",
  "ragebait",
];

const ROMANTIC_STYLE_PHRASES = new Set([
  "Ensueño",
  "Gorgeous",
  "Sweet Mike",
  "babe",
  "I need you so much babe",
]);

/**
 * Optional extra Sammy sticker image paths/URLs (in addition to all photos
 * already uploaded in Gallery -> Sammy, which become falling stickers automatically!).
 */
const SAMMY_STICKERS_CONFIG = [];

/* ==========================================================================
   2. APPLICATION STATE & STORAGE LAYER
   ========================================================================== */

const state = {
  days: {},
  personalMessage: { ...DEFAULT_PERSONAL_MESSAGE },
  letterResponse: { hearts: 0, reply: "", updated_at: null },
  uploadedMedia: [], // Rows from site_media (or local cache)
  activeDay: null,
  storageMode: "local", // "supabase" | "local"
  supabase: null,
  isAdminUrl: false,
  isAdminUnlocked: false,
  adminFilter: "suggestions",
  toastTimer: null,

  // Music player state
  currentTrackIndex: 0,
  isPlaying: false,
  isSeeking: false,
  autoplayAttempted: false,
  awaitingInteractionForAudio: false,
  userPausedMusic: false,

  // Gallery & Lightbox state
  activeGalleryTab: "memories", // "memories" | "sammy" | "mike"
  mikeTabRevealed: false,
  lightboxItems: [],
  lightboxIndex: -1,

  // Admin clipboard paste file
  pastedFile: null,
};

function createDefaultDaysMap() {
  const map = {};
  for (let day = 1; day <= APP_CONFIG.daysInMonth; day += 1) {
    const lockedSeed = LOCKED_DAYS_CONFIG[day];
    map[day] = {
      day,
      is_locked: Boolean(lockedSeed),
      host_title: lockedSeed ? lockedSeed.host_title : "",
      host_note: lockedSeed ? lockedSeed.host_note : "",
      her_suggestion: "",
      is_completed: false,
      memory_recap: "",
      memory_photo_url: "",
      updated_at: null,
    };
  }
  return map;
}

function isSupabaseConfigured() {
  const { supabaseUrl, supabaseAnonKey } = APP_CONFIG;
  return (
    typeof window.supabase !== "undefined" &&
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes("YOUR_SUPABASE_URL") &&
    !supabaseAnonKey.includes("YOUR_SUPABASE_ANON_KEY") &&
    supabaseUrl.startsWith("http")
  );
}

function readJsonStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Could not read ${key}:`, err);
    return null;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not write ${key}:`, err);
  }
}

async function initDataStore() {
  const defaults = createDefaultDaysMap();
  const cachedDays = readJsonStorage(APP_CONFIG.localDaysKey);
  const cachedMessage = readJsonStorage(APP_CONFIG.localMessageKey);
  const cachedLetterResponse = readJsonStorage(APP_CONFIG.localLetterResponseKey);
  const cachedMedia = readJsonStorage(APP_CONFIG.localMediaKey);

  for (let day = 1; day <= APP_CONFIG.daysInMonth; day += 1) {
    if (cachedDays && cachedDays[day]) {
      state.days[day] = {
        ...defaults[day],
        ...cachedDays[day],
        day,
      };
    } else {
      state.days[day] = defaults[day];
    }
  }

  if (cachedMessage && typeof cachedMessage === "object") {
    state.personalMessage = {
      ...DEFAULT_PERSONAL_MESSAGE,
      ...cachedMessage,
    };
  }

  if (cachedLetterResponse && typeof cachedLetterResponse === "object") {
    state.letterResponse = {
      hearts: Number(cachedLetterResponse.hearts) || 0,
      reply: cachedLetterResponse.reply || "",
      updated_at: cachedLetterResponse.updated_at || null,
    };
  }

  if (Array.isArray(cachedMedia)) {
    state.uploadedMedia = cachedMedia;
  }

  if (!isSupabaseConfigured()) {
    state.storageMode = "local";
    writeJsonStorage(APP_CONFIG.localDaysKey, state.days);
    writeJsonStorage(APP_CONFIG.localMessageKey, state.personalMessage);
    writeJsonStorage(APP_CONFIG.localLetterResponseKey, state.letterResponse);
    updateStorageIndicators();
    return;
  }

  try {
    state.supabase = window.supabase.createClient(
      APP_CONFIG.supabaseUrl,
      APP_CONFIG.supabaseAnonKey
    );

    // Try extended columns first; fall back cleanly if memory columns haven't been added yet
    let { data, error } = await state.supabase
      .from(APP_CONFIG.daysTable)
      .select(
        "day, is_locked, host_title, host_note, her_suggestion, is_completed, memory_recap, memory_photo_url, updated_at"
      )
      .order("day", { ascending: true });

    if (error && String(error.message || "").includes("column")) {
      const fallbackRes = await state.supabase
        .from(APP_CONFIG.daysTable)
        .select("day, is_locked, host_title, host_note, her_suggestion, updated_at")
        .order("day", { ascending: true });
      data = fallbackRes.data;
      error = fallbackRes.error;
    }

    if (error) throw error;

    const merged = createDefaultDaysMap();
    if (Array.isArray(data)) {
      data.forEach((row) => {
        if (row && row.day >= 1 && row.day <= APP_CONFIG.daysInMonth) {
          merged[row.day] = {
            day: row.day,
            is_locked: Boolean(row.is_locked),
            host_title: row.host_title || "",
            host_note: row.host_note || "",
            her_suggestion: row.her_suggestion || "",
            is_completed: Boolean(row.is_completed),
            memory_recap: row.memory_recap || "",
            memory_photo_url: row.memory_photo_url || "",
            updated_at: row.updated_at || null,
          };
        }
      });
    }

    state.days = merged;
    state.storageMode = "supabase";
    writeJsonStorage(APP_CONFIG.localDaysKey, state.days);

    // Optional personal message + letter response rows in site_settings
    try {
      let { data: settingsRows, error: settingsErr } = await state.supabase
        .from(APP_CONFIG.settingsTable)
        .select("key, eyebrow, title, body, heart_count, updated_at")
        .in("key", ["personal_message", "letter_response"]);

      if (settingsErr && String(settingsErr.message || "").includes("column")) {
        const fb = await state.supabase
          .from(APP_CONFIG.settingsTable)
          .select("key, eyebrow, title, body, updated_at")
          .in("key", ["personal_message", "letter_response"]);
        settingsRows = fb.data;
        settingsErr = fb.error;
      }

      if (!settingsErr && Array.isArray(settingsRows)) {
        const msgRow = settingsRows.find((r) => r.key === "personal_message");
        if (msgRow) {
          state.personalMessage = {
            eyebrow: msgRow.eyebrow || DEFAULT_PERSONAL_MESSAGE.eyebrow,
            title: msgRow.title || DEFAULT_PERSONAL_MESSAGE.title,
            body:
              typeof msgRow.body === "string" && msgRow.body.trim().length > 0
                ? msgRow.body
                : DEFAULT_PERSONAL_MESSAGE.body,
            updated_at: msgRow.updated_at || null,
          };
          writeJsonStorage(APP_CONFIG.localMessageKey, state.personalMessage);
        }

        const respRow = settingsRows.find((r) => r.key === "letter_response");
        if (respRow) {
          state.letterResponse = {
            hearts: Number(respRow.heart_count) || 0,
            reply: respRow.body || "",
            updated_at: respRow.updated_at || null,
          };
          writeJsonStorage(APP_CONFIG.localLetterResponseKey, state.letterResponse);
        }
      }
    } catch (msgErr) {
      console.warn("Optional site_settings table not ready yet:", msgErr);
    }

    // Optional site_media table (songs + gallery items uploaded by Mike)
    try {
      const { data: mediaData, error: mediaError } = await state.supabase
        .from(APP_CONFIG.mediaTable)
        .select("id, kind, category, title, subtitle, url, storage_path, created_at")
        .order("created_at", { ascending: false });

      if (!mediaError && Array.isArray(mediaData)) {
        state.uploadedMedia = mediaData;
        writeJsonStorage(APP_CONFIG.localMediaKey, state.uploadedMedia);
      }
    } catch (mediaErr) {
      console.warn("Optional site_media table not ready yet:", mediaErr);
    }
  } catch (err) {
    console.warn("Supabase fetch failed, falling back to localStorage:", err);
    state.storageMode = "local";
  }

  updateStorageIndicators();
}

async function persistDayRecord(record) {
  const payload = {
    day: record.day,
    is_locked: Boolean(record.is_locked),
    host_title: (record.host_title || "").trim(),
    host_note: (record.host_note || "").trim(),
    her_suggestion: (record.her_suggestion || "").trim(),
    is_completed: Boolean(record.is_completed),
    memory_recap: (record.memory_recap || "").trim(),
    memory_photo_url: (record.memory_photo_url || "").trim(),
    updated_at: new Date().toISOString(),
  };

  state.days[record.day] = payload;
  writeJsonStorage(APP_CONFIG.localDaysKey, state.days);

  if (state.storageMode === "supabase" && state.supabase) {
    let { error } = await state.supabase
      .from(APP_CONFIG.daysTable)
      .upsert(payload, { onConflict: "day" });

    // Graceful fallback if new memory columns aren't migrated in Supabase yet
    if (error && String(error.message || "").includes("column")) {
      const basePayload = {
        day: payload.day,
        is_locked: payload.is_locked,
        host_title: payload.host_title,
        host_note: payload.host_note,
        her_suggestion: payload.her_suggestion,
        updated_at: payload.updated_at,
      };
      const fb = await state.supabase
        .from(APP_CONFIG.daysTable)
        .upsert(basePayload, { onConflict: "day" });
      error = fb.error;
    }

    if (error) {
      console.error("Supabase upsert failed:", error);
      throw error;
    }
  }

  return payload;
}

async function persistLetterResponse(nextResp) {
  const payload = {
    key: "letter_response",
    eyebrow: "Issy's Response",
    title: "Issy's note back",
    body: (nextResp.reply || "").trim(),
    heart_count: Math.max(0, Number(nextResp.hearts) || 0),
    updated_at: new Date().toISOString(),
  };

  state.letterResponse = {
    hearts: payload.heart_count,
    reply: payload.body,
    updated_at: payload.updated_at,
  };
  writeJsonStorage(APP_CONFIG.localLetterResponseKey, state.letterResponse);

  if (state.storageMode === "supabase" && state.supabase) {
    const { error } = await state.supabase
      .from(APP_CONFIG.settingsTable)
      .upsert(payload, { onConflict: "key" });

    if (error) {
      console.error("Supabase letter response upsert failed:", error);
      throw error;
    }
  }

  return state.letterResponse;
}

async function persistPersonalMessage(nextMsg) {
  const payload = {
    key: "personal_message",
    eyebrow: (nextMsg.eyebrow || DEFAULT_PERSONAL_MESSAGE.eyebrow).trim(),
    title: (nextMsg.title || DEFAULT_PERSONAL_MESSAGE.title).trim(),
    body: (nextMsg.body || "").trim(),
    updated_at: new Date().toISOString(),
  };

  state.personalMessage = {
    eyebrow: payload.eyebrow,
    title: payload.title,
    body: payload.body,
    updated_at: payload.updated_at,
  };
  writeJsonStorage(APP_CONFIG.localMessageKey, state.personalMessage);

  if (state.storageMode === "supabase" && state.supabase) {
    const { error } = await state.supabase
      .from(APP_CONFIG.settingsTable)
      .upsert(payload, { onConflict: "key" });

    if (error) {
      console.error("Supabase personal message upsert failed:", error);
      throw error;
    }
  }

  return state.personalMessage;
}

function getAllSongs() {
  const dynamicSongs = state.uploadedMedia
    .filter((m) => m.category === "music" || m.kind === "song")
    .map((m) => ({
      id: m.id,
      title: m.title || "Untitled Song",
      artist: m.subtitle || "For Issy",
      src: m.url,
    }));

  return [...SONGS_CONFIG, ...dynamicSongs];
}

function getGalleryItemsByCategory(category) {
  const staticItems = MEDIA_GALLERY_CONFIG.filter(
    (item) => (item.category || "memories") === category
  );
  const dynamicItems = state.uploadedMedia
    .filter((m) => m.category === category && m.kind !== "song")
    .map((m) => ({
      id: m.id,
      category: m.category,
      type: m.kind === "video" ? "video" : "image",
      src: m.url,
      date: m.subtitle || "",
      caption: m.title || "",
    }));

  return [...staticItems, ...dynamicItems];
}

function getTotalGalleryCount() {
  return (
    getGalleryItemsByCategory("memories").length +
    getGalleryItemsByCategory("sammy").length +
    getGalleryItemsByCategory("mike").length
  );
}

/* ==========================================================================
   3. DOM REFERENCES
   ========================================================================== */

const dom = {
  snowCanvas: document.getElementById("snow-canvas"),
  ambientFloatLayer: document.getElementById("ambient-float-layer"),

  appTitle: document.getElementById("app-title"),
  heroSubtitle: document.getElementById("hero-subtitle"),
  countdownLabel: document.getElementById("countdown-label"),
  countdownGrid: document.getElementById("countdown-grid"),
  countdownCelebrate: document.getElementById("countdown-celebrate"),
  countdownCelebrateText: document.getElementById("countdown-celebrate-text"),
  cdDays: document.getElementById("cd-days"),
  cdHours: document.getElementById("cd-hours"),
  cdMinutes: document.getElementById("cd-minutes"),
  cdSeconds: document.getElementById("cd-seconds"),

  progressCount: document.getElementById("progress-count"),
  progressDetail: document.getElementById("progress-detail"),
  progressTrack: document.getElementById("progress-track"),
  progressFill: document.getElementById("progress-fill"),

  calendarGrid: document.getElementById("calendar-grid"),

  personalMessageEyebrow: document.getElementById("personal-message-eyebrow"),
  personalMessageTitle: document.getElementById("personal-message-title"),
  personalMessageBody: document.getElementById("personal-message-body"),
  letterReplyDisplay: document.getElementById("letter-reply-display"),
  letterReplyText: document.getElementById("letter-reply-text"),
  letterHeartBtn: document.getElementById("letter-heart-btn"),
  letterHeartLabel: document.getElementById("letter-heart-label"),
  letterHeartCount: document.getElementById("letter-heart-count"),
  letterReplyToggleBtn: document.getElementById("letter-reply-toggle-btn"),
  letterReplyToggleLabel: document.getElementById("letter-reply-toggle-label"),
  letterReplyForm: document.getElementById("letter-reply-form"),
  letterReplyInput: document.getElementById("letter-reply-input"),
  letterReplyCancelBtn: document.getElementById("letter-reply-cancel-btn"),
  letterReplySaveBtn: document.getElementById("letter-reply-save-btn"),
  editLetterInlineBtn: document.getElementById("edit-letter-inline-btn"),

  syncStatusPill: document.getElementById("sync-status-pill"),
  openAdminBtn: document.getElementById("open-admin-btn"),

  // Music Player
  musicToggleBtn: document.getElementById("music-toggle-btn"),
  musicPillLabel: document.getElementById("music-pill-label"),
  musicEq: document.getElementById("music-eq"),
  musicDrawer: document.getElementById("music-drawer"),
  musicCloseBtn: document.getElementById("music-close-btn"),
  musicTrackTitle: document.getElementById("music-track-title"),
  musicTrackArtist: document.getElementById("music-track-artist"),
  nativePlayerWrap: document.getElementById("native-player-wrap"),
  spotifyEmbedWrap: document.getElementById("spotify-embed-wrap"),
  musicCurrentTime: document.getElementById("music-current-time"),
  musicDuration: document.getElementById("music-duration"),
  musicSeekBar: document.getElementById("music-seek-bar"),
  musicPrevBtn: document.getElementById("music-prev-btn"),
  musicPlayBtn: document.getElementById("music-play-btn"),
  musicNextBtn: document.getElementById("music-next-btn"),
  iconPlay: document.getElementById("icon-play"),
  iconPause: document.getElementById("icon-pause"),
  musicTracklist: document.getElementById("music-tracklist"),
  bgAudio: document.getElementById("bg-audio"),

  // Gallery & Lightbox
  memoriesOpenBtn: document.getElementById("memories-open-btn"),
  memoriesCountBadge: document.getElementById("memories-count-badge"),
  memoriesModalBackdrop: document.getElementById("memories-modal-backdrop"),
  memoriesCloseBtn: document.getElementById("memories-close-btn"),
  galleryTabs: document.querySelectorAll(".gallery-tab"),
  mikePrivacyVeil: document.getElementById("mike-privacy-veil"),
  mikePinForm: document.getElementById("mike-pin-form"),
  mikePinInput: document.getElementById("mike-pin-input"),
  mikePinError: document.getElementById("mike-pin-error"),
  revealMikeBtn: document.getElementById("reveal-mike-btn"),
  memoriesGrid: document.getElementById("memories-grid"),
  memoriesEmpty: document.getElementById("memories-empty"),
  memoriesEmptyTitle: document.getElementById("memories-empty-title"),
  memoriesEmptyDesc: document.getElementById("memories-empty-desc"),
  lightboxBackdrop: document.getElementById("lightbox-backdrop"),
  lightboxCloseBtn: document.getElementById("lightbox-close-btn"),
  lightboxPrevBtn: document.getElementById("lightbox-prev-btn"),
  lightboxNextBtn: document.getElementById("lightbox-next-btn"),
  lightboxMediaHost: document.getElementById("lightbox-media-host"),
  lightboxDate: document.getElementById("lightbox-date"),
  lightboxText: document.getElementById("lightbox-text"),

  // Day Modal
  dayModalBackdrop: document.getElementById("day-modal-backdrop"),
  modalCloseBtn: document.getElementById("modal-close-btn"),
  modalStatusBadge: document.getElementById("modal-status-badge"),
  modalDateTitle: document.getElementById("modal-date-title"),
  modalBirthdayBanner: document.getElementById("modal-birthday-banner"),
  modalHostCard: document.getElementById("modal-host-card"),
  modalHostEyebrow: document.getElementById("modal-host-eyebrow"),
  modalHostTitle: document.getElementById("modal-host-title"),
  modalHostNote: document.getElementById("modal-host-note"),
  modalMemoryCard: document.getElementById("modal-memory-card"),
  modalMemoryRecap: document.getElementById("modal-memory-recap"),
  modalMemoryPhoto: document.getElementById("modal-memory-photo"),
  hostInlineEditor: document.getElementById("host-inline-editor"),
  inlineLockCheckbox: document.getElementById("inline-lock-checkbox"),
  inlineDoneCheckbox: document.getElementById("inline-done-checkbox"),
  inlineHostTitle: document.getElementById("inline-host-title"),
  inlineHostNote: document.getElementById("inline-host-note"),
  inlineMemoryRecap: document.getElementById("inline-memory-recap"),
  inlineMemoryFile: document.getElementById("inline-memory-file"),
  inlineMemoryPhotoUrl: document.getElementById("inline-memory-photo-url"),
  inlineHostSaveBtn: document.getElementById("inline-host-save-btn"),
  dayForm: document.getElementById("day-form"),
  suggestionLabel: document.getElementById("suggestion-label"),
  quickChips: document.getElementById("quick-chips"),
  suggestionInput: document.getElementById("suggestion-input"),
  modalUpdatedAt: document.getElementById("modal-updated-at"),
  charCounter: document.getElementById("char-counter"),
  clearSuggestionBtn: document.getElementById("clear-suggestion-btn"),
  saveSuggestionBtn: document.getElementById("save-suggestion-btn"),
  saveBtnLabel: document.getElementById("save-btn-label"),

  // PIN Modal
  pinModalBackdrop: document.getElementById("pin-modal-backdrop"),
  pinModalSheet: document.getElementById("pin-modal-sheet"),
  pinCloseBtn: document.getElementById("pin-close-btn"),
  pinForm: document.getElementById("pin-form"),
  pinInput: document.getElementById("pin-input"),
  pinError: document.getElementById("pin-error"),

  // Admin Modal
  adminModalBackdrop: document.getElementById("admin-modal-backdrop"),
  adminCloseBtn: document.getElementById("admin-close-btn"),
  adminStorageIndicator: document.getElementById("admin-storage-indicator"),
  adminSyncDefaultsBtn: document.getElementById("admin-sync-defaults-btn"),
  adminExitModeBtn: document.getElementById("admin-exit-mode-btn"),
  adminTabs: document.querySelectorAll(".admin-tab"),
  adminList: document.getElementById("admin-list"),
  adminMessageForm: document.getElementById("admin-message-form"),
  adminMsgEyebrow: document.getElementById("admin-msg-eyebrow"),
  adminMsgTitle: document.getElementById("admin-msg-title"),
  adminMsgBody: document.getElementById("admin-msg-body"),
  adminMsgSaveBtn: document.getElementById("admin-msg-save-btn"),
  adminLetterFeedback: document.getElementById("admin-letter-feedback"),
  adminLetterHearts: document.getElementById("admin-letter-hearts"),
  adminLetterReplyText: document.getElementById("admin-letter-reply-text"),
  adminMediaPanel: document.getElementById("admin-media-panel"),
  adminMediaForm: document.getElementById("admin-media-form"),
  adminMediaCategory: document.getElementById("admin-media-category"),
  adminMediaTitle: document.getElementById("admin-media-title"),
  adminMediaSubtitle: document.getElementById("admin-media-subtitle"),
  adminMediaFile: document.getElementById("admin-media-file"),
  adminMediaUrl: document.getElementById("admin-media-url"),
  adminPasteStatus: document.getElementById("admin-paste-status"),
  adminMediaSubmitBtn: document.getElementById("admin-media-submit-btn"),
  adminMediaList: document.getElementById("admin-media-list"),
  countSuggestions: document.getElementById("count-suggestions"),
  countLocked: document.getElementById("count-locked"),
  countOpen: document.getElementById("count-open"),

  // Toast
  toast: document.getElementById("toast"),
};

/* ==========================================================================
   4. CHRISTMAS FALLING SNOW (Canvas)
   ========================================================================== */

function initSnowfall() {
  const canvas = dom.snowCanvas;
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let animId = null;

  function makeFlake(randomY) {
    const radius = 0.8 + Math.random() * 2.4;
    const isBlushTint = Math.random() < 0.22;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10 - Math.random() * 40,
      r: radius,
      vy: 0.35 + radius * 0.28 + Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      swayAmp: 0.2 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
      alpha: 0.22 + (radius / 3.2) * 0.45,
      color: isBlushTint ? "232, 180, 188" : "252, 245, 247",
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width < 640 ? 52 : 84;
    if (flakes.length === 0) {
      flakes = Array.from({ length: targetCount }, () => makeFlake(true));
    } else if (flakes.length < targetCount) {
      while (flakes.length < targetCount) flakes.push(makeFlake(true));
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      f.swayPhase += f.swaySpeed;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.swayPhase) * f.swayAmp;

      if (f.y > height + 10) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (f.x > width + 10) f.x = -10;
      else if (f.x < -10) f.x = width + 10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${f.color}, ${f.alpha.toFixed(2)})`;
      ctx.fill();
    }

    animId = window.requestAnimationFrame(step);
  }

  resize();
  step();

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && animId) {
      window.cancelAnimationFrame(animId);
      animId = null;
    } else if (!document.hidden && !animId) {
      step();
    }
  });
}

/* ==========================================================================
   4B. FLOATING INSIDE-JOKE PHRASES & MINI SAMMY STICKERS
   ========================================================================== */

function getSammyStickerSources() {
  const gallerySammyPhotos = getGalleryItemsByCategory("sammy")
    .filter((item) => item.type === "image" && item.src)
    .map((item) => item.src);
  return [...SAMMY_STICKERS_CONFIG, ...gallerySammyPhotos];
}

function initAmbientDrift() {
  const container = dom.ambientFloatLayer;
  if (!container) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let phraseBag = [];
  let stickerBag = [];
  let timerId = null;

  function pickNextPhrase() {
    if (phraseBag.length === 0) {
      phraseBag = [...FLOATING_PHRASES];
      for (let i = phraseBag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [phraseBag[i], phraseBag[j]] = [phraseBag[j], phraseBag[i]];
      }
    }
    return phraseBag.pop();
  }

  function pickNextSammySticker() {
    const sources = getSammyStickerSources();
    if (sources.length === 0) return null;
    if (stickerBag.length === 0) {
      stickerBag = [...sources];
      for (let i = stickerBag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [stickerBag[i], stickerBag[j]] = [stickerBag[j], stickerBag[i]];
      }
    }
    return stickerBag.pop();
  }

  function spawnDriftItem(forceType = null) {
    if (document.hidden) return;
    const isMobile = window.innerWidth < 640;
    const maxActive = isMobile ? 6 : 10;
    if (container.childElementCount >= maxActive) return;

    const sammySources = getSammyStickerSources();
    const shouldBeSticker =
      forceType === "sticker"
        ? true
        : forceType === "phrase"
        ? false
        : sammySources.length > 0
        ? Math.random() < 0.36
        : Math.random() < 0.16;

    const wrapper = document.createElement("div");
    wrapper.className = "float-item";

    const inner = document.createElement("div");
    inner.className = "float-item__inner";

    if (shouldBeSticker) {
      const src = pickNextSammySticker();
      const sticker = document.createElement("div");
      if (src) {
        sticker.className = "float-sticker";
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        sticker.appendChild(img);
      } else {
        sticker.className = "float-sticker float-sticker--paw";
        sticker.textContent = "🐾";
      }
      const sizePx = isMobile
        ? 44 + Math.round(Math.random() * 10)
        : 50 + Math.round(Math.random() * 14);
      sticker.style.setProperty("--sticker-size", `${sizePx}px`);
      inner.appendChild(sticker);
    } else {
      const text = pickNextPhrase();
      const pill = document.createElement("span");
      pill.className = `float-phrase${
        ROMANTIC_STYLE_PHRASES.has(text) ? " float-phrase--romantic" : ""
      }`;
      pill.textContent = text;
      inner.appendChild(pill);
    }

    // Random horizontal lane (avoid clipping right edge on phones)
    const minLeft = 4;
    const maxLeft = isMobile ? 62 : 84;
    const leftPct = minLeft + Math.random() * (maxLeft - minLeft);

    const fallDuration = (isMobile ? 13.5 : 15.5) + Math.random() * 7.5;
    const swayDuration = 3.8 + Math.random() * 3.2;
    const swayX = 12 + Math.random() * 20;
    const rotA = (-7 + Math.random() * 5).toFixed(1);
    const rotB = (2 + Math.random() * 6).toFixed(1);
    const maxOpacity = shouldBeSticker
      ? (0.76 + Math.random() * 0.16).toFixed(2)
      : (0.68 + Math.random() * 0.18).toFixed(2);

    wrapper.style.left = `${leftPct.toFixed(1)}%`;
    wrapper.style.setProperty("--fall-dur", `${fallDuration.toFixed(1)}s`);
    wrapper.style.setProperty("--sway-dur", `${swayDuration.toFixed(1)}s`);
    wrapper.style.setProperty("--sway-x", `${swayX.toFixed(0)}px`);
    wrapper.style.setProperty("--rot-a", `${rotA}deg`);
    wrapper.style.setProperty("--rot-b", `${rotB}deg`);
    wrapper.style.setProperty("--max-opacity", maxOpacity);

    wrapper.appendChild(inner);
    wrapper.addEventListener("animationend", () => wrapper.remove());
    container.appendChild(wrapper);
  }

  function scheduleNext() {
    const isMobile = window.innerWidth < 640;
    const delayMs = (isMobile ? 2600 : 1900) + Math.random() * 1800;
    timerId = window.setTimeout(() => {
      spawnDriftItem();
      scheduleNext();
    }, delayMs);
  }

  // Gentle staggered opening wave so she sees phrases + Sammy almost right away
  window.setTimeout(() => spawnDriftItem("phrase"), 500);
  window.setTimeout(() => spawnDriftItem("sticker"), 1600);
  window.setTimeout(() => spawnDriftItem("phrase"), 2900);
  scheduleNext();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timerId) {
      window.clearTimeout(timerId);
      timerId = null;
    } else if (!document.hidden && !timerId) {
      scheduleNext();
    }
  });
}

/* ==========================================================================
   5. DATE & FORMATTING HELPERS
   ========================================================================== */

function getDateObject(day) {
  return new Date(APP_CONFIG.year, APP_CONFIG.monthIndex, day);
}

function formatFullDate(day) {
  const date = getDateObject(day);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatShortDate(day) {
  const date = getDateObject(day);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatUpdatedTimestamp(isoString) {
  if (!isoString) return "";
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return "";
  return `Saved ${dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} at ${dt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  })}`;
}

function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function pad2(num) {
  return String(num).padStart(2, "0");
}

function getDayVisualState(record) {
  if (record.day === APP_CONFIG.birthdayDay) return "birthday";
  if (record.is_completed) return "lived";
  if (record.is_locked) return "locked";
  if (record.her_suggestion && record.her_suggestion.trim().length > 0) return "saved";
  return "open";
}

function isDayPlanned(record) {
  return (
    Boolean(record.is_completed) ||
    Boolean(record.is_locked) ||
    Boolean(record.her_suggestion && record.her_suggestion.trim())
  );
}

/* ==========================================================================
   6. RENDERING: HEADER, COUNTDOWN, PROGRESS, CALENDAR & PERSONAL MESSAGE
   ========================================================================== */

function applyPersonalization() {
  const title = `January — ${APP_CONFIG.herName}'s Month`;
  document.title = title;
  dom.appTitle.textContent = title;
  dom.heroSubtitle.textContent = APP_CONFIG.heroSubtitle;
}

function renderPersonalMessage() {
  const msg = state.personalMessage || DEFAULT_PERSONAL_MESSAGE;
  dom.personalMessageEyebrow.textContent = msg.eyebrow || DEFAULT_PERSONAL_MESSAGE.eyebrow;
  dom.personalMessageTitle.textContent = msg.title || DEFAULT_PERSONAL_MESSAGE.title;

  if (msg.body && msg.body.trim()) {
    dom.personalMessageBody.textContent = msg.body;
    dom.personalMessageBody.classList.remove("hidden");
  } else {
    dom.personalMessageBody.textContent = "";
    dom.personalMessageBody.classList.add("hidden");
  }

  renderLetterResponse();
}

function renderLetterResponse() {
  const resp = state.letterResponse || { hearts: 0, reply: "" };
  const hearts = Number(resp.hearts) || 0;

  dom.letterHeartCount.textContent = String(hearts);
  dom.letterHeartCount.classList.toggle("hidden", hearts <= 0);
  dom.letterHeartLabel.textContent = hearts > 0 ? "Loved" : "Send a heart";

  const hasReply = Boolean(resp.reply && resp.reply.trim());
  dom.letterReplyDisplay.classList.toggle("hidden", !hasReply);
  dom.letterReplyText.textContent = resp.reply || "";
  dom.letterReplyToggleLabel.textContent = hasReply ? "Edit your note" : "Leave Mike a note";
}

function updateCountdown() {
  const now = new Date();
  const birthdayStart = new Date(APP_CONFIG.year, APP_CONFIG.monthIndex, APP_CONFIG.birthdayDay, 0, 0, 0);
  const birthdayEnd = new Date(APP_CONFIG.year, APP_CONFIG.monthIndex, APP_CONFIG.birthdayDay + 1, 0, 0, 0);

  if (now >= birthdayStart && now < birthdayEnd) {
    dom.countdownGrid.classList.add("hidden");
    dom.countdownCelebrate.classList.remove("hidden");
    dom.countdownLabel.textContent = `${APP_CONFIG.herName}'s Birthday`;
    dom.countdownCelebrateText.textContent = `Happy Birthday, ${APP_CONFIG.herName}! Today is Your Day ✨`;
    return;
  }

  if (now >= birthdayEnd) {
    dom.countdownGrid.classList.add("hidden");
    dom.countdownCelebrate.classList.remove("hidden");
    dom.countdownLabel.textContent = "January 2027";
    dom.countdownCelebrateText.textContent = "Celebrating You All Month Long ✨";
    return;
  }

  const diffMs = birthdayStart.getTime() - now.getTime();
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  dom.countdownGrid.classList.remove("hidden");
  dom.countdownCelebrate.classList.add("hidden");
  dom.countdownLabel.textContent = `Counting down to ${APP_CONFIG.herName}'s birthday`;
  dom.cdDays.textContent = String(days);
  dom.cdHours.textContent = pad2(hours);
  dom.cdMinutes.textContent = pad2(minutes);
  dom.cdSeconds.textContent = pad2(seconds);
}

function renderProgress() {
  let planned = 0;
  let lockedCount = 0;
  let suggestionCount = 0;
  let livedCount = 0;

  for (let day = 1; day <= APP_CONFIG.daysInMonth; day += 1) {
    const rec = state.days[day];
    if (!rec) continue;
    if (isDayPlanned(rec)) planned += 1;
    if (rec.is_completed) livedCount += 1;
    if (rec.is_locked) lockedCount += 1;
    if (!rec.is_locked && !rec.is_completed && rec.her_suggestion && rec.her_suggestion.trim()) {
      suggestionCount += 1;
    }
  }

  const pct = Math.round((planned / APP_CONFIG.daysInMonth) * 100);
  dom.progressCount.textContent = `${planned} / ${APP_CONFIG.daysInMonth} days planned`;

  const parts = [
    `${lockedCount} ${lockedCount === 1 ? "surprise" : "surprises"}`,
    `${suggestionCount} ${suggestionCount === 1 ? "suggestion" : "suggestions"}`,
  ];
  if (livedCount > 0) {
    parts.push(`${livedCount} lived ♥`);
  }
  dom.progressDetail.textContent = parts.join(" · ");

  dom.progressTrack.setAttribute("aria-valuenow", String(planned));
  dom.progressFill.style.width = `${pct}%`;
}

function renderCalendar(highlightDay = null) {
  dom.calendarGrid.innerHTML = "";

  const firstWeekdayOffset = new Date(APP_CONFIG.year, APP_CONFIG.monthIndex, 1).getDay();

  for (let i = 0; i < firstWeekdayOffset; i += 1) {
    const spacer = document.createElement("div");
    spacer.className = "calendar-empty";
    spacer.setAttribute("aria-hidden", "true");
    dom.calendarGrid.appendChild(spacer);
  }

  for (let day = 1; day <= APP_CONFIG.daysInMonth; day += 1) {
    const rec = state.days[day];
    const visualState = getDayVisualState(rec);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `day-card day-card--${visualState}`;
    btn.dataset.day = String(day);

    if (rec.is_locked && rec.her_suggestion && rec.her_suggestion.trim()) {
      btn.classList.add("has-reaction");
    }

    if (highlightDay === day) {
      btn.classList.add("just-saved");
    }

    const stateLabelMap = {
      birthday: `${APP_CONFIG.herName}'s birthday highlight`,
      lived: "Day lived — memory kept",
      locked: "Locked by Mike's Brain",
      saved: "Your suggestion saved",
      open: "Open day — tap to add a suggestion",
    };
    btn.setAttribute("aria-label", `${formatFullDate(day)} — ${stateLabelMap[visualState]}`);

    let badgeText = "+";
    if (visualState === "birthday") badgeText = "👑";
    else if (visualState === "lived") badgeText = "♥";
    else if (visualState === "locked") badgeText = "🔒";
    else if (visualState === "saved") badgeText = "✨";

    let previewText = "Add a suggestion";
    if (visualState === "birthday") {
      previewText = rec.memory_recap || rec.host_title || DEFAULT_LOCKED_TITLE;
    } else if (visualState === "lived") {
      previewText = rec.memory_recap || rec.host_title || rec.her_suggestion || "Memory kept ♥";
    } else if (visualState === "locked") {
      previewText = rec.host_title || DEFAULT_LOCKED_TITLE;
    } else if (visualState === "saved") {
      previewText = rec.her_suggestion;
    }

    const topRow = document.createElement("div");
    topRow.className = "day-card__top";

    const numSpan = document.createElement("span");
    numSpan.className = "day-card__num";
    numSpan.textContent = String(day);

    const badgeSpan = document.createElement("span");
    badgeSpan.className = "day-card__badge";
    badgeSpan.setAttribute("aria-hidden", "true");
    badgeSpan.textContent = badgeText;

    topRow.append(numSpan, badgeSpan);

    const previewSpan = document.createElement("span");
    previewSpan.className = "day-card__preview";
    previewSpan.textContent = previewText;

    const indicatorRow = document.createElement("div");
    indicatorRow.className = "day-card__indicator";
    const pill = document.createElement("span");
    pill.className = "day-card__pill";
    indicatorRow.appendChild(pill);

    btn.append(topRow, previewSpan, indicatorRow);
    btn.addEventListener("click", () => openDayModal(day));

    dom.calendarGrid.appendChild(btn);
  }

  renderProgress();
}

/* ==========================================================================
   7. PERSISTENT SOUNDTRACK / MUSIC PLAYER
   ========================================================================== */

function initMusicPlayer() {
  if (APP_CONFIG.spotifyEmbedUrl && APP_CONFIG.spotifyEmbedUrl.trim()) {
    dom.nativePlayerWrap.classList.add("hidden");
    dom.spotifyEmbedWrap.classList.remove("hidden");
    dom.musicTrackTitle.textContent = "Playlist for Issy";
    dom.musicTrackArtist.textContent = "Listen while you browse";

    const iframe = document.createElement("iframe");
    iframe.src = APP_CONFIG.spotifyEmbedUrl.trim();
    iframe.height = "152";
    iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    iframe.loading = "lazy";
    dom.spotifyEmbedWrap.innerHTML = "";
    dom.spotifyEmbedWrap.appendChild(iframe);
    return;
  }

  const songs = getAllSongs();
  if (songs.length === 0) {
    dom.musicTracklist.innerHTML = "";
    dom.musicTrackTitle.textContent = "Our Soundtrack";
    dom.musicTrackArtist.textContent = "Press play while you explore";
    dom.musicPlayBtn.disabled = true;
    dom.musicPrevBtn.disabled = true;
    dom.musicNextBtn.disabled = true;
    dom.musicSeekBar.disabled = true;
    return;
  }

  dom.musicPlayBtn.disabled = false;
  dom.musicPrevBtn.disabled = false;
  dom.musicNextBtn.disabled = false;
  dom.musicSeekBar.disabled = false;

  if (!dom.bgAudio.src || state.currentTrackIndex >= songs.length) {
    // Prioritize "Feliz Navidad" as the opening Christmas track if present
    const featuredIdx = songs.findIndex((s) =>
      /feliz\s*navidad/i.test(`${s.title || ""} ${s.artist || ""}`)
    );
    loadTrack(featuredIdx >= 0 ? featuredIdx : 0, false);
  } else {
    renderTracklist();
  }

  if (!state.autoplayAttempted && !state.userPausedMusic) {
    state.autoplayAttempted = true;
    attemptAutoplay();
  }
}

async function attemptAutoplay() {
  const songs = getAllSongs();
  if (songs.length === 0 || state.isPlaying || state.userPausedMusic) return;

  try {
    await dom.bgAudio.play();
    state.isPlaying = true;
    state.awaitingInteractionForAudio = false;
    dom.musicToggleBtn.classList.remove("is-waiting-autoplay");
    syncMusicUI();
  } catch (err) {
    // Mobile/desktop browsers may block sound until the very first user tap
    state.awaitingInteractionForAudio = true;
    dom.musicToggleBtn.classList.add("is-waiting-autoplay");
    dom.musicPillLabel.textContent = "Tap to play ♫";

    const unlockOnce = async () => {
      ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
        document.removeEventListener(evt, unlockOnce, true);
      });
      if (state.isPlaying || state.userPausedMusic) return;
      state.awaitingInteractionForAudio = false;
      dom.musicToggleBtn.classList.remove("is-waiting-autoplay");
      try {
        await dom.bgAudio.play();
        state.isPlaying = true;
        syncMusicUI();
      } catch (retryErr) {
        dom.musicPillLabel.textContent = "Music";
      }
    };

    ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
      document.addEventListener(evt, unlockOnce, { capture: true, passive: true });
    });
  }
}

function loadTrack(index, autoplay) {
  const songs = getAllSongs();
  if (songs.length === 0) return;

  const safeIndex = ((index % songs.length) + songs.length) % songs.length;
  state.currentTrackIndex = safeIndex;
  const track = songs[safeIndex];

  dom.bgAudio.src = track.src;
  dom.musicTrackTitle.textContent = track.title || `Track ${safeIndex + 1}`;
  dom.musicTrackArtist.textContent = track.artist || "For Issy";
  dom.musicCurrentTime.textContent = "0:00";
  dom.musicDuration.textContent = "0:00";
  dom.musicSeekBar.value = "0";

  renderTracklist();

  if (autoplay) {
    playAudio();
  }
}

function renderTracklist() {
  const songs = getAllSongs();
  dom.musicTracklist.innerHTML = "";

  songs.forEach((track, idx) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `music-track-item ${idx === state.currentTrackIndex ? "is-current" : ""}`;

    const info = document.createElement("span");
    const name = document.createElement("span");
    name.className = "music-track-item__name";
    name.textContent = track.title || `Track ${idx + 1}`;

    const artist = document.createElement("span");
    artist.className = "music-track-item__artist";
    artist.textContent = track.artist || "";

    info.append(name, artist);

    const indicator = document.createElement("span");
    indicator.className = "music-track-item__state";
    indicator.textContent =
      idx === state.currentTrackIndex ? (state.isPlaying ? "Playing" : "Selected") : "Play";

    btn.append(info, indicator);
    btn.addEventListener("click", () => {
      if (idx === state.currentTrackIndex && state.isPlaying) {
        pauseAudio();
      } else {
        loadTrack(idx, true);
      }
    });

    li.appendChild(btn);
    dom.musicTracklist.appendChild(li);
  });
}

async function playAudio() {
  const songs = getAllSongs();
  if (songs.length === 0) return;
  state.userPausedMusic = false;
  state.awaitingInteractionForAudio = false;
  dom.musicToggleBtn.classList.remove("is-waiting-autoplay");
  try {
    await dom.bgAudio.play();
    state.isPlaying = true;
    syncMusicUI();
  } catch (err) {
    console.warn("Audio playback could not start:", err);
    showToast("Could not play this audio file");
  }
}

function pauseAudio() {
  state.userPausedMusic = true;
  state.awaitingInteractionForAudio = false;
  dom.musicToggleBtn.classList.remove("is-waiting-autoplay");
  dom.bgAudio.pause();
  state.isPlaying = false;
  syncMusicUI();
}

function syncMusicUI() {
  dom.iconPlay.classList.toggle("hidden", state.isPlaying);
  dom.iconPause.classList.toggle("hidden", !state.isPlaying);
  dom.musicEq.classList.toggle("hidden", !state.isPlaying);
  dom.musicToggleBtn.classList.toggle(
    "is-active",
    state.isPlaying || !dom.musicDrawer.classList.contains("hidden")
  );
  dom.musicPillLabel.textContent = state.isPlaying ? "Playing" : "Music";
  renderTracklist();
}

function toggleMusicDrawer() {
  const willOpen = dom.musicDrawer.classList.contains("hidden");
  dom.musicDrawer.classList.toggle("hidden", !willOpen);
  dom.musicToggleBtn.setAttribute("aria-expanded", String(willOpen));
  dom.musicToggleBtn.classList.toggle("is-active", willOpen || state.isPlaying);
}

/* ==========================================================================
   8. SEGMENTED GALLERY (MEMORIES / SAMMY / PRIVATE MIKE 18+) & LIGHTBOX
   ========================================================================== */

function updateGalleryBadge() {
  const total = getTotalGalleryCount();
  if (total > 0) {
    dom.memoriesCountBadge.textContent = String(total);
    dom.memoriesCountBadge.classList.remove("hidden");
  } else {
    dom.memoriesCountBadge.classList.add("hidden");
  }
}

function setGalleryTab(tabName) {
  // Always re-lock Mike's 18+ passcode veil whenever leaving the Mike tab
  if (tabName !== "mike") {
    state.mikeTabRevealed = false;
    dom.mikePinInput.value = "";
    dom.mikePinError.classList.add("hidden");
  }

  state.activeGalleryTab = tabName;
  dom.galleryTabs.forEach((tab) => {
    const isActive = tab.dataset.galleryTab === tabName;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  renderGalleryGrid();
  if (tabName === "mike" && !state.mikeTabRevealed) {
    window.setTimeout(() => dom.mikePinInput.focus(), 50);
  }
}

function renderGalleryGrid() {
  updateGalleryBadge();
  const tab = state.activeGalleryTab;

  // Strict privacy veil on Mike's 18+ section until explicitly revealed
  if (tab === "mike" && !state.mikeTabRevealed) {
    dom.mikePrivacyVeil.classList.remove("hidden");
    dom.memoriesGrid.classList.add("hidden");
    dom.memoriesEmpty.classList.add("hidden");
    dom.memoriesGrid.innerHTML = "";
    return;
  }

  dom.mikePrivacyVeil.classList.add("hidden");
  const items = getGalleryItemsByCategory(tab);

  if (items.length === 0) {
    dom.memoriesGrid.classList.add("hidden");
    dom.memoriesGrid.innerHTML = "";
    dom.memoriesEmpty.classList.remove("hidden");

    const emptyCopy = {
      memories: ["Our memories are on the way", "Sweet Mike is still gathering our favorite moments ✨"],
      sammy: ["Sammy's corner 🐾", "Photos & videos of Sammy will appear right here 🐾"],
      mike: ["Private vault is empty for now", "Nothing uploaded here yet ✨"],
    };
    const [title, desc] = emptyCopy[tab] || emptyCopy.memories;
    dom.memoriesEmptyTitle.textContent = title;
    dom.memoriesEmptyDesc.textContent = desc;
    return;
  }

  dom.memoriesEmpty.classList.add("hidden");
  dom.memoriesGrid.classList.remove("hidden");
  dom.memoriesGrid.innerHTML = "";

  items.forEach((item, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "memory-tile";

    const mediaBox = document.createElement("div");
    mediaBox.className = "memory-tile__media";

    if (item.type === "video") {
      // Lightweight poster/placeholder in grid so Android doesn't preload multi-GB videos
      if (item.poster) {
        const posterImg = document.createElement("img");
        posterImg.src = item.poster;
        posterImg.alt = item.caption || "Video thumbnail";
        posterImg.loading = "lazy";
        mediaBox.appendChild(posterImg);
      }

      const playBadge = document.createElement("div");
      playBadge.className = "memory-tile__play";
      playBadge.innerHTML = '<span>&#9654;</span><small class="memory-tile__video-tag">Video</small>';
      mediaBox.appendChild(playBadge);
    } else {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption || "Gallery photo";
      img.loading = "lazy";
      mediaBox.appendChild(img);
    }

    tile.appendChild(mediaBox);

    if (item.date || item.caption) {
      const meta = document.createElement("div");
      meta.className = "memory-tile__meta";

      if (item.date) {
        const dateEl = document.createElement("span");
        dateEl.className = "memory-tile__date";
        dateEl.textContent = item.date;
        meta.appendChild(dateEl);
      }

      if (item.caption) {
        const capEl = document.createElement("p");
        capEl.className = "memory-tile__caption";
        capEl.textContent = item.caption;
        meta.appendChild(capEl);
      }

      tile.appendChild(meta);
    }

    tile.addEventListener("click", () => openLightbox(items, index));
    dom.memoriesGrid.appendChild(tile);
  });
}

function openMemoriesModal() {
  // Always open on Memories (safe default) with Mike's 18+ section veiled
  state.mikeTabRevealed = false;
  setGalleryTab("memories");
  dom.memoriesModalBackdrop.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeMemoriesModal() {
  // Re-lock Mike's 18+ passcode veil immediately on close
  state.mikeTabRevealed = false;
  dom.mikePinInput.value = "";
  dom.mikePinError.classList.add("hidden");
  dom.memoriesModalBackdrop.classList.add("hidden");
  releaseBodyScrollIfNoModal();
}

function handleMikePinSubmit(event) {
  event.preventDefault();
  const entered = dom.mikePinInput.value.trim();

  if (entered === String(APP_CONFIG.privateTabPin)) {
    state.mikeTabRevealed = true;
    dom.mikePinInput.value = "";
    dom.mikePinError.classList.add("hidden");
    renderGalleryGrid();
  } else {
    dom.mikePinError.classList.remove("hidden");
    dom.mikePrivacyVeil.classList.remove("shake");
    void dom.mikePrivacyVeil.offsetWidth;
    dom.mikePrivacyVeil.classList.add("shake");
    dom.mikePinInput.select();
  }
}

function getEmbedVideoUrl(rawUrl) {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();

  // Google Drive share link -> clean Android + PC embeddable player
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  // Direct embed players (Cloudflare Stream, Bunny Stream, Vimeo, Streamable)
  if (
    /iframe\.mediadelivery\.net\/embed/i.test(trimmed) ||
    /iframe\.videodelivery\.net\//i.test(trimmed) ||
    /customer-[a-z0-9]+\.cloudflarestream\.com\//i.test(trimmed) ||
    /player\.vimeo\.com\/video\//i.test(trimmed) ||
    /streamable\.com\/e\//i.test(trimmed)
  ) {
    return trimmed;
  }

  return null;
}

function openLightbox(items, index) {
  if (!Array.isArray(items) || items.length === 0) return;
  state.lightboxItems = items;
  const safeIdx = ((index % items.length) + items.length) % items.length;
  state.lightboxIndex = safeIdx;

  const item = items[safeIdx];
  dom.lightboxMediaHost.innerHTML = "";

  if (item.type === "video") {
    const embedUrl = getEmbedVideoUrl(item.src);

    if (embedUrl) {
      if (state.isPlaying) pauseAudio();
      const wrap = document.createElement("div");
      wrap.className = "lightbox-iframe-wrap";
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.setAttribute("allowfullscreen", "");
      wrap.appendChild(iframe);
      dom.lightboxMediaHost.appendChild(wrap);
    } else {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.preload = "metadata";
      if (item.poster) video.poster = item.poster;

      const source = document.createElement("source");
      source.src = item.src;
      if (/\.webm(\?|$)/i.test(item.src)) source.type = "video/webm";
      else if (/\.mov(\?|$)/i.test(item.src)) source.type = "video/mp4";
      else source.type = "video/mp4";
      video.appendChild(source);

      video.addEventListener("play", () => {
        if (state.isPlaying) pauseAudio();
      });
      video.addEventListener("error", () => {
        showToast("Video format unsupported on this browser (use MP4 H.264)");
      });
      dom.lightboxMediaHost.appendChild(video);
    }
  } else {
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption || "Gallery photo";
    dom.lightboxMediaHost.appendChild(img);
  }

  dom.lightboxDate.textContent = item.date || "";
  dom.lightboxText.textContent = item.caption || "";

  const showNav = items.length > 1;
  dom.lightboxPrevBtn.classList.toggle("hidden", !showNav);
  dom.lightboxNextBtn.classList.toggle("hidden", !showNav);

  dom.lightboxBackdrop.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeLightbox() {
  const activeVideo = dom.lightboxMediaHost.querySelector("video");
  if (activeVideo) activeVideo.pause();
  dom.lightboxMediaHost.innerHTML = "";
  dom.lightboxBackdrop.classList.add("hidden");
  state.lightboxIndex = -1;
  releaseBodyScrollIfNoModal();
}

/* ==========================================================================
   9. DAY DETAIL MODAL (with Mike-Only Inline Lock & Edit Controls)
   ========================================================================== */

function openDayModal(day) {
  const rec = state.days[day];
  if (!rec) return;

  state.activeDay = day;
  const visualState = getDayVisualState(rec);
  const isBirthday = day === APP_CONFIG.birthdayDay;
  const isLocked = Boolean(rec.is_locked);
  const isCompleted = Boolean(rec.is_completed);

  dom.modalDateTitle.textContent = formatFullDate(day);
  dom.modalStatusBadge.className = "status-badge";

  if (isBirthday) {
    dom.modalStatusBadge.classList.add("status-badge--birthday");
    dom.modalStatusBadge.textContent = isCompleted
      ? `${APP_CONFIG.herName}'s Birthday ♥`
      : `${APP_CONFIG.herName}'s Birthday 👑`;
  } else if (isCompleted) {
    dom.modalStatusBadge.classList.add("status-badge--saved");
    dom.modalStatusBadge.textContent = "Day Lived ♥";
  } else if (isLocked) {
    dom.modalStatusBadge.classList.add("status-badge--locked");
    dom.modalStatusBadge.textContent = "Locked Surprise 🔒";
  } else if (visualState === "saved") {
    dom.modalStatusBadge.classList.add("status-badge--saved");
    dom.modalStatusBadge.textContent = "Suggestion Saved ✨";
  } else {
    dom.modalStatusBadge.textContent = "Open Day";
  }

  dom.modalBirthdayBanner.classList.toggle("hidden", !isBirthday);

  if (isLocked || isBirthday) {
    dom.modalHostCard.classList.remove("hidden");
    dom.modalHostEyebrow.textContent = isBirthday ? "Birthday Plan" : "Planned for You";
    dom.modalHostTitle.textContent = rec.host_title || DEFAULT_LOCKED_TITLE;

    if (rec.host_note && rec.host_note.trim()) {
      dom.modalHostNote.textContent = rec.host_note;
      dom.modalHostNote.classList.remove("hidden");
    } else {
      dom.modalHostNote.textContent = "";
      dom.modalHostNote.classList.add("hidden");
    }
  } else {
    dom.modalHostCard.classList.add("hidden");
  }

  // Completed Day Keepsake Card (Post-Event Savoring)
  if (isCompleted) {
    dom.modalMemoryCard.classList.remove("hidden");
    const hasRecap = Boolean(rec.memory_recap && rec.memory_recap.trim());
    dom.modalMemoryRecap.textContent = hasRecap
      ? rec.memory_recap
      : "Another January day lived together ♥";
    dom.modalMemoryRecap.classList.remove("hidden");

    if (rec.memory_photo_url && rec.memory_photo_url.trim()) {
      dom.modalMemoryPhoto.src = rec.memory_photo_url;
      dom.modalMemoryPhoto.classList.remove("hidden");
    } else {
      dom.modalMemoryPhoto.removeAttribute("src");
      dom.modalMemoryPhoto.classList.add("hidden");
    }
  } else {
    dom.modalMemoryCard.classList.add("hidden");
  }

  // Mike-only inline editor when Admin Mode is unlocked
  if (state.isAdminUnlocked) {
    dom.hostInlineEditor.classList.remove("hidden");
    dom.inlineLockCheckbox.checked = isLocked;
    dom.inlineDoneCheckbox.checked = isCompleted;
    dom.inlineHostTitle.value = rec.host_title || "";
    dom.inlineHostNote.value = rec.host_note || "";
    dom.inlineMemoryRecap.value = rec.memory_recap || "";
    dom.inlineMemoryPhotoUrl.value = rec.memory_photo_url || "";
    dom.inlineMemoryFile.value = "";
  } else {
    dom.hostInlineEditor.classList.add("hidden");
  }

  if (isCompleted) {
    dom.suggestionLabel.textContent = "Your favorite part or memory from this day";
    dom.suggestionInput.placeholder = "Add a little memory or reaction to keep forever...";
    dom.saveBtnLabel.textContent = rec.her_suggestion ? "Update Memory" : "Save Memory ♥";
  } else if (isLocked) {
    dom.suggestionLabel.textContent = "Leave an optional note or reaction";
    dom.suggestionInput.placeholder = "Excited? Any outfit hint, craving, or little note for me...";
    dom.saveBtnLabel.textContent = rec.her_suggestion ? "Update Note" : "Send Note";
  } else {
    dom.suggestionLabel.textContent = "What do you want to do this day?";
    dom.suggestionInput.placeholder =
      "Write a suggestion—a cozy night in, a long call, an adventure, or a tiny craving...";
    dom.saveBtnLabel.textContent = rec.her_suggestion ? "Update Suggestion" : "Save Suggestion";
  }

  dom.suggestionInput.value = rec.her_suggestion || "";
  dom.saveSuggestionBtn.classList.remove("is-saved");
  dom.saveSuggestionBtn.disabled = false;
  dom.clearSuggestionBtn.classList.toggle("hidden", !rec.her_suggestion);
  dom.modalUpdatedAt.textContent = rec.her_suggestion
    ? formatUpdatedTimestamp(rec.updated_at)
    : "";

  renderQuickChips(isLocked ? QUICK_CHIPS_LOCKED : QUICK_CHIPS_OPEN);
  updateCharCounter();

  dom.dayModalBackdrop.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeDayModal() {
  dom.dayModalBackdrop.classList.add("hidden");
  state.activeDay = null;
  releaseBodyScrollIfNoModal();
}

async function handleInlineHostSave() {
  if (!state.activeDay || !state.isAdminUnlocked) return;
  const rec = state.days[state.activeDay];
  const nextLocked = dom.inlineLockCheckbox.checked;
  const nextDone = dom.inlineDoneCheckbox.checked;
  const nextTitle =
    dom.inlineHostTitle.value.trim() || (nextLocked ? DEFAULT_LOCKED_TITLE : "");
  const nextNote = dom.inlineHostNote.value.trim();
  const nextRecap = dom.inlineMemoryRecap.value.trim();
  let nextPhotoUrl = dom.inlineMemoryPhotoUrl.value.trim();
  const memoryFile = dom.inlineMemoryFile.files[0];

  dom.inlineHostSaveBtn.disabled = true;
  dom.inlineHostSaveBtn.textContent = "Saving...";

  try {
    if (memoryFile) {
      if (state.storageMode === "supabase" && state.supabase) {
        const ext = (memoryFile.name.split(".").pop() || "jpg").toLowerCase();
        const storagePath = `memories/day-${rec.day}-${Date.now()}.${ext}`;
        const { error: upErr } = await state.supabase.storage
          .from(APP_CONFIG.storageBucket)
          .upload(storagePath, memoryFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: memoryFile.type || undefined,
          });
        if (upErr) throw upErr;
        const { data: pubData } = state.supabase.storage
          .from(APP_CONFIG.storageBucket)
          .getPublicUrl(storagePath);
        nextPhotoUrl = pubData.publicUrl;
      } else if (memoryFile.size <= 1.8 * 1024 * 1024) {
        nextPhotoUrl = await readFileAsDataUrl(memoryFile);
      } else {
        nextPhotoUrl = URL.createObjectURL(memoryFile);
      }
    }

    await persistDayRecord({
      ...rec,
      is_locked: nextLocked,
      is_completed: nextDone,
      host_title: nextTitle,
      host_note: nextNote,
      memory_recap: nextRecap,
      memory_photo_url: nextPhotoUrl,
    });
    renderCalendar(rec.day);
    openDayModal(rec.day);
    renderAdminView();
    showToast(`Jan ${rec.day} updated ✨`);
  } catch (err) {
    renderCalendar(rec.day);
    showToast("Saved locally — check Supabase connection");
  } finally {
    dom.inlineHostSaveBtn.disabled = false;
    dom.inlineHostSaveBtn.textContent = "Save Mike's Plan";
  }
}

async function handleLetterHeartClick() {
  dom.letterHeartBtn.classList.remove("is-pulsing");
  void dom.letterHeartBtn.offsetWidth;
  dom.letterHeartBtn.classList.add("is-pulsing");

  const nextHearts = (Number(state.letterResponse.hearts) || 0) + 1;
  try {
    await persistLetterResponse({
      ...state.letterResponse,
      hearts: nextHearts,
    });
    renderLetterResponse();
    if (state.isAdminUnlocked) renderAdminView();
    showToast("Heart sent to Mike ♥");
  } catch (err) {
    renderLetterResponse();
    showToast("Heart saved locally ♥");
  }
}

function toggleLetterReplyForm(forceState = null) {
  const willOpen =
    forceState !== null ? forceState : dom.letterReplyForm.classList.contains("hidden");
  dom.letterReplyForm.classList.toggle("hidden", !willOpen);
  dom.letterReplyToggleBtn.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) {
    dom.letterReplyInput.value = state.letterResponse.reply || "";
    dom.letterReplyInput.focus();
  }
}

async function handleLetterReplySubmit(event) {
  event.preventDefault();
  const replyText = dom.letterReplyInput.value.trim();

  dom.letterReplySaveBtn.disabled = true;
  dom.letterReplySaveBtn.textContent = "Sending...";

  try {
    await persistLetterResponse({
      ...state.letterResponse,
      reply: replyText,
    });
    renderLetterResponse();
    if (state.isAdminUnlocked) renderAdminView();
    toggleLetterReplyForm(false);
    showToast(replyText ? "Note sent to Mike ♥" : "Note cleared");
  } catch (err) {
    renderLetterResponse();
    toggleLetterReplyForm(false);
    showToast("Saved locally ♥");
  } finally {
    dom.letterReplySaveBtn.disabled = false;
    dom.letterReplySaveBtn.textContent = "Send Note ♥";
  }
}

function renderQuickChips(chipLabels) {
  dom.quickChips.innerHTML = "";
  const currentText = dom.suggestionInput.value.toLowerCase();

  chipLabels.forEach((label) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = label;

    if (currentText.includes(label.toLowerCase())) {
      chip.classList.add("is-selected");
    }

    chip.addEventListener("click", () => handleChipClick(label));
    dom.quickChips.appendChild(chip);
  });
}

function handleChipClick(label) {
  const current = dom.suggestionInput.value.trim();

  if (!current) {
    dom.suggestionInput.value = label;
  } else if (current.toLowerCase() === label.toLowerCase()) {
    dom.suggestionInput.value = "";
  } else if (current.toLowerCase().includes(label.toLowerCase())) {
    dom.suggestionInput.focus();
  } else {
    dom.suggestionInput.value = `${current} · ${label}`;
  }

  refreshChipHighlights();
  updateCharCounter();
  dom.suggestionInput.focus();
}

function refreshChipHighlights() {
  const val = dom.suggestionInput.value.toLowerCase();
  dom.quickChips.querySelectorAll(".chip").forEach((chip) => {
    const active = val.includes(chip.textContent.toLowerCase());
    chip.classList.toggle("is-selected", active);
  });
}

function updateCharCounter() {
  const len = dom.suggestionInput.value.length;
  dom.charCounter.textContent = `${len} / 500`;
}

async function handleSaveDayForm(event) {
  event.preventDefault();
  if (!state.activeDay) return;

  const rec = state.days[state.activeDay];
  const nextText = dom.suggestionInput.value.trim();
  const hadPrevious = Boolean(rec.her_suggestion && rec.her_suggestion.trim());

  if (!nextText && !hadPrevious) {
    showToast("Tap a quick idea or write a suggestion first ✨");
    dom.suggestionInput.focus();
    return;
  }

  dom.saveSuggestionBtn.disabled = true;
  dom.saveBtnLabel.textContent = "Saving...";

  try {
    const saved = await persistDayRecord({
      ...rec,
      her_suggestion: nextText,
    });

    dom.saveSuggestionBtn.classList.add("is-saved");
    dom.saveBtnLabel.textContent = "Saved ✨";
    dom.modalUpdatedAt.textContent = saved.her_suggestion
      ? formatUpdatedTimestamp(saved.updated_at)
      : "";
    dom.clearSuggestionBtn.classList.toggle("hidden", !saved.her_suggestion);

    renderCalendar(saved.day);
    if (state.isAdminUnlocked) renderAdminView();
    showToast(nextText ? "Saved ✨" : "Cleared for now");

    window.setTimeout(() => {
      if (state.activeDay === saved.day) {
        closeDayModal();
      }
    }, 680);
  } catch (err) {
    renderCalendar(rec.day);
    if (state.isAdminUnlocked) renderAdminView();
    dom.saveSuggestionBtn.disabled = false;
    dom.saveBtnLabel.textContent = "Try Again";
    showToast("Saved locally — cloud sync paused");
  }
}

async function handleClearSuggestion() {
  if (!state.activeDay) return;
  dom.suggestionInput.value = "";
  refreshChipHighlights();
  updateCharCounter();
  dom.dayForm.requestSubmit();
}

/* ==========================================================================
   10. HIDDEN HOST ADMIN MODE (?admin=true + PIN) & MEDIA UPLOADER
   ========================================================================== */

function initAdminTrigger() {
  const params = new URLSearchParams(window.location.search);
  state.isAdminUrl = params.get("admin") === "true";

  if (!state.isAdminUrl) return;

  const unlocked = sessionStorage.getItem("jan2027_admin_unlocked") === "1";
  if (unlocked) {
    state.isAdminUnlocked = true;
    dom.openAdminBtn.classList.remove("hidden");
    dom.syncStatusPill.classList.remove("hidden");
    dom.editLetterInlineBtn.classList.remove("hidden");
    openAdminModal();
  } else {
    openPinModal();
  }
}

function updateStorageIndicators() {
  const label =
    state.storageMode === "supabase"
      ? "Cloud Sync: Supabase Live"
      : "Preview Mode: Local Storage";

  dom.adminStorageIndicator.textContent = label;
  dom.syncStatusPill.textContent = label;
}

function openPinModal() {
  dom.pinInput.value = "";
  dom.pinError.classList.add("hidden");
  dom.pinModalBackdrop.classList.remove("hidden");
  document.body.classList.add("modal-open");
  window.setTimeout(() => dom.pinInput.focus(), 60);
}

function closePinModal() {
  dom.pinModalBackdrop.classList.add("hidden");
  releaseBodyScrollIfNoModal();
}

function handlePinSubmit(event) {
  event.preventDefault();
  const entered = dom.pinInput.value.trim();

  if (entered === String(APP_CONFIG.adminPin)) {
    sessionStorage.setItem("jan2027_admin_unlocked", "1");
    state.isAdminUnlocked = true;
    dom.openAdminBtn.classList.remove("hidden");
    dom.syncStatusPill.classList.remove("hidden");
    dom.editLetterInlineBtn.classList.remove("hidden");
    closePinModal();
    openAdminModal();
    showToast("Host view unlocked");
  } else {
    dom.pinError.classList.remove("hidden");
    dom.pinModalSheet.classList.remove("shake");
    void dom.pinModalSheet.offsetWidth;
    dom.pinModalSheet.classList.add("shake");
    dom.pinInput.select();
  }
}

function openAdminModal() {
  updateStorageIndicators();
  renderAdminView();
  dom.adminModalBackdrop.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeAdminModal() {
  dom.adminModalBackdrop.classList.add("hidden");
  releaseBodyScrollIfNoModal();
}

function exitAdminMode() {
  sessionStorage.removeItem("jan2027_admin_unlocked");
  state.isAdminUnlocked = false;
  dom.openAdminBtn.classList.add("hidden");
  dom.syncStatusPill.classList.add("hidden");
  dom.editLetterInlineBtn.classList.add("hidden");
  closeAdminModal();

  const url = new URL(window.location.href);
  url.searchParams.delete("admin");
  window.history.replaceState({}, "", url.toString());
  showToast("Returned to Issy's view");
}

function renderAdminView() {
  const isMessageTab = state.adminFilter === "message";
  const isMediaTab = state.adminFilter === "media";

  dom.adminList.classList.toggle("hidden", isMessageTab || isMediaTab);
  dom.adminMessageForm.classList.toggle("hidden", !isMessageTab);
  dom.adminMediaPanel.classList.toggle("hidden", !isMediaTab);

  const allDays = Object.values(state.days).sort((a, b) => a.day - b.day);
  const suggestionsDays = allDays.filter((d) => d.her_suggestion && d.her_suggestion.trim());
  const lockedDays = allDays.filter((d) => d.is_locked);
  const openDays = allDays.filter(
    (d) => !d.is_locked && !(d.her_suggestion && d.her_suggestion.trim())
  );

  dom.countSuggestions.textContent = String(suggestionsDays.length);
  dom.countLocked.textContent = String(lockedDays.length);
  dom.countOpen.textContent = String(openDays.length);

  if (isMessageTab) {
    dom.adminMsgEyebrow.value = state.personalMessage.eyebrow || "";
    dom.adminMsgTitle.value = state.personalMessage.title || "";
    dom.adminMsgBody.value = state.personalMessage.body || "";

    const hearts = Number(state.letterResponse.hearts) || 0;
    const reply = (state.letterResponse.reply || "").trim();
    const hasFeedback = hearts > 0 || reply.length > 0;
    dom.adminLetterFeedback.classList.toggle("hidden", !hasFeedback);
    dom.adminLetterHearts.textContent = `♥ ${hearts}`;
    dom.adminLetterReplyText.textContent = reply || "She sent you hearts on your letter ♥";
    return;
  }

  if (isMediaTab) {
    renderAdminMediaList();
    return;
  }

  let filtered = allDays;
  if (state.adminFilter === "suggestions") filtered = suggestionsDays;
  else if (state.adminFilter === "locked") filtered = lockedDays;
  else if (state.adminFilter === "open") filtered = openDays;

  dom.adminList.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "admin-empty";
    empty.textContent =
      state.adminFilter === "suggestions"
        ? "No suggestions or notes from Issy yet—they'll appear here as soon as she saves one."
        : "No dates in this filter.";
    dom.adminList.appendChild(empty);
    return;
  }

  filtered.forEach((rec) => {
    const row = document.createElement("div");
    row.className = `admin-row ${rec.is_locked ? "admin-row--locked" : ""}`;

    const head = document.createElement("div");
    head.className = "admin-row__head";

    const dateTitle = document.createElement("span");
    dateTitle.className = "admin-row__date";
    dateTitle.textContent = `${formatShortDate(rec.day)}${
      rec.day === APP_CONFIG.birthdayDay ? " 👑" : ""
    }`;

    const badge = document.createElement("span");
    badge.className = `status-badge ${
      rec.is_locked
        ? "status-badge--locked"
        : rec.her_suggestion
        ? "status-badge--saved"
        : ""
    }`;
    badge.textContent = rec.is_locked
      ? "Locked 🔒"
      : rec.her_suggestion
      ? "Suggested ✨"
      : "Open";

    head.append(dateTitle, badge);
    row.appendChild(head);

    if (rec.her_suggestion && rec.her_suggestion.trim()) {
      const box = document.createElement("div");
      box.className = "admin-row__suggestion";

      const label = document.createElement("span");
      label.className = "admin-row__suggestion-label";
      label.textContent = rec.is_locked ? "Her Reaction / Note" : "Her Suggestion";

      const body = document.createElement("div");
      body.textContent = rec.her_suggestion;

      box.append(label, body);
      row.appendChild(box);
    }

    const fields = document.createElement("div");
    fields.className = "admin-row__fields";

    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.className = "admin-row__input";
    titleInput.placeholder = DEFAULT_LOCKED_TITLE;
    titleInput.value = rec.host_title || "";

    const noteInput = document.createElement("textarea");
    noteInput.rows = 2;
    noteInput.className = "admin-row__input";
    noteInput.placeholder = "Your personalized message for this day (optional)";
    noteInput.value = rec.host_note || "";

    const recapInput = document.createElement("textarea");
    recapInput.rows = 2;
    recapInput.className = "admin-row__input";
    recapInput.placeholder = "Memory recap after this day happens (shown when marked Lived ♥)";
    recapInput.value = rec.memory_recap || "";

    fields.append(titleInput, noteInput, recapInput);
    row.appendChild(fields);

    const footer = document.createElement("div");
    footer.className = "admin-row__footer";

    const togglesWrap = document.createElement("div");
    togglesWrap.className = "host-inline-toggles";

    const toggleLabel = document.createElement("label");
    toggleLabel.className = "admin-toggle";

    const lockCheckbox = document.createElement("input");
    lockCheckbox.type = "checkbox";
    lockCheckbox.checked = Boolean(rec.is_locked);

    const toggleText = document.createElement("span");
    toggleText.textContent = "Lock day";

    toggleLabel.append(lockCheckbox, toggleText);

    const doneLabel = document.createElement("label");
    doneLabel.className = "admin-toggle admin-toggle--rose";

    const doneCheckbox = document.createElement("input");
    doneCheckbox.type = "checkbox";
    doneCheckbox.checked = Boolean(rec.is_completed);

    const doneText = document.createElement("span");
    doneText.textContent = "Lived ♥";

    doneLabel.append(doneCheckbox, doneText);
    togglesWrap.append(toggleLabel, doneLabel);

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn-mini";
    saveBtn.textContent = "Save Day";

    const commitAdminRow = async () => {
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";
      const nextLocked = lockCheckbox.checked;
      const nextDone = doneCheckbox.checked;
      const nextTitle = titleInput.value.trim() || (nextLocked ? DEFAULT_LOCKED_TITLE : "");
      try {
        await persistDayRecord({
          ...state.days[rec.day],
          is_locked: nextLocked,
          is_completed: nextDone,
          host_title: nextTitle,
          host_note: noteInput.value,
          memory_recap: recapInput.value,
        });
        renderCalendar(rec.day);
        renderAdminView();
        showToast(`Jan ${rec.day} updated ✨`);
      } catch (err) {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Day";
        showToast("Updated locally — check Supabase connection");
      }
    };

    lockCheckbox.addEventListener("change", commitAdminRow);
    doneCheckbox.addEventListener("change", commitAdminRow);
    saveBtn.addEventListener("click", commitAdminRow);

    footer.append(togglesWrap, saveBtn);
    row.appendChild(footer);

    dom.adminList.appendChild(row);
  });
}

function inferMediaKind(category, file, url) {
  if (category === "music") return "song";
  if (file && file.type) {
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("audio/")) return "song";
    return "image";
  }
  const lower = (url || "").toLowerCase();
  if (
    /\.(mp4|mov|webm|m4v)(\?|$)/.test(lower) ||
    Boolean(getEmbedVideoUrl(url))
  ) {
    return "video";
  }
  if (/\.(mp3|m4a|wav|ogg|aac)(\?|$)/.test(lower)) return "song";
  return "image";
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

async function handleAdminMediaUpload(event) {
  event.preventDefault();
  if (!state.isAdminUnlocked) return;

  const category = dom.adminMediaCategory.value;
  const title = dom.adminMediaTitle.value.trim();
  const subtitle = dom.adminMediaSubtitle.value.trim();
  const file = dom.adminMediaFile.files[0] || state.pastedFile;
  const manualUrl = dom.adminMediaUrl.value.trim();

  if (!file && !manualUrl) {
    showToast("Choose a file, paste an image, or enter a URL");
    return;
  }

  const kind = inferMediaKind(category, file, manualUrl);
  dom.adminMediaSubmitBtn.disabled = true;
  dom.adminMediaSubmitBtn.textContent = "Uploading...";

  try {
    let finalUrl = manualUrl;
    let storagePath = null;

    if (file) {
      if (state.storageMode === "supabase" && state.supabase) {
        const ext = (file.name && file.name.includes(".")
          ? file.name.split(".").pop()
          : kind === "song"
          ? "mp3"
          : kind === "video"
          ? "mp4"
          : "png"
        ).toLowerCase();
        const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        storagePath = `${category}/${safeName}`;

        const { error: uploadErr } = await state.supabase.storage
          .from(APP_CONFIG.storageBucket)
          .upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type || undefined,
          });

        if (uploadErr) throw uploadErr;

        const { data: pubData } = state.supabase.storage
          .from(APP_CONFIG.storageBucket)
          .getPublicUrl(storagePath);

        finalUrl = pubData.publicUrl;
      } else {
        // Local preview fallback (Data URL for small files, Object URL for larger videos/songs)
        if (file.size <= 1.8 * 1024 * 1024) {
          finalUrl = await readFileAsDataUrl(file);
        } else {
          finalUrl = URL.createObjectURL(file);
        }
      }
    }

    const fallbackTitle =
      title ||
      (file && file.name ? file.name.replace(/\.[^.]+$/, "") : "") ||
      (kind === "song" ? "Untitled Song" : "");

    const newItem = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `local-${Date.now()}`,
      kind,
      category,
      title: fallbackTitle,
      subtitle,
      url: finalUrl,
      storage_path: storagePath,
      created_at: new Date().toISOString(),
    };

    if (state.storageMode === "supabase" && state.supabase) {
      const { data: inserted, error: dbErr } = await state.supabase
        .from(APP_CONFIG.mediaTable)
        .insert({
          kind: newItem.kind,
          category: newItem.category,
          title: newItem.title,
          subtitle: newItem.subtitle,
          url: newItem.url,
          storage_path: newItem.storage_path,
        })
        .select("id, kind, category, title, subtitle, url, storage_path, created_at")
        .single();

      if (dbErr) throw dbErr;
      state.uploadedMedia.unshift(inserted);
    } else {
      state.uploadedMedia.unshift(newItem);
    }

    // Cache only persistable entries (skip transient blob: URLs)
    writeJsonStorage(
      APP_CONFIG.localMediaKey,
      state.uploadedMedia.filter((m) => !String(m.url || "").startsWith("blob:"))
    );

    // Reset form
    dom.adminMediaForm.reset();
    state.pastedFile = null;
    dom.adminPasteStatus.textContent =
      "Tip: You can also press Ctrl+V here to paste an image directly from your clipboard.";

    initMusicPlayer();
    updateGalleryBadge();
    renderAdminMediaList();
    showToast("Added ✨");
  } catch (err) {
    console.error("Media upload failed:", err);
    showToast("Upload failed — run updated SQL in Supabase first");
  } finally {
    dom.adminMediaSubmitBtn.disabled = false;
    dom.adminMediaSubmitBtn.textContent = "Add to Section";
  }
}

function renderAdminMediaList() {
  dom.adminMediaList.innerHTML = "";

  if (state.uploadedMedia.length === 0) {
    const empty = document.createElement("div");
    empty.className = "admin-empty";
    empty.textContent = "No uploaded songs, photos, or videos yet.";
    dom.adminMediaList.appendChild(empty);
    return;
  }

  const labelMap = {
    memories: "Memories",
    sammy: "Sammy",
    mike: "Mike (18+)",
    music: "Soundtrack",
  };

  state.uploadedMedia.forEach((item) => {
    const row = document.createElement("div");
    row.className = "admin-media-row";

    const info = document.createElement("div");
    info.className = "admin-media-row__info";

    const title = document.createElement("span");
    title.className = "admin-media-row__title";
    title.textContent = item.title || "(Untitled)";

    const meta = document.createElement("span");
    meta.className = "admin-media-row__meta";
    meta.textContent = `${labelMap[item.category] || item.category} · ${item.kind}${
      item.subtitle ? ` · ${item.subtitle}` : ""
    }`;

    info.append(title, meta);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-mini btn-mini--danger";
    delBtn.textContent = "Remove";
    delBtn.addEventListener("click", () => handleDeleteMediaItem(item));

    row.append(info, delBtn);
    dom.adminMediaList.appendChild(row);
  });
}

async function handleDeleteMediaItem(item) {
  try {
    if (state.storageMode === "supabase" && state.supabase) {
      if (item.storage_path) {
        await state.supabase.storage
          .from(APP_CONFIG.storageBucket)
          .remove([item.storage_path]);
      }
      await state.supabase.from(APP_CONFIG.mediaTable).delete().eq("id", item.id);
    }

    state.uploadedMedia = state.uploadedMedia.filter((m) => m.id !== item.id);
    writeJsonStorage(
      APP_CONFIG.localMediaKey,
      state.uploadedMedia.filter((m) => !String(m.url || "").startsWith("blob:"))
    );

    initMusicPlayer();
    updateGalleryBadge();
    renderAdminMediaList();
    showToast("Removed");
  } catch (err) {
    console.error("Failed to remove item:", err);
    showToast("Could not remove item");
  }
}

async function handleSavePersonalMessage(event) {
  event.preventDefault();
  dom.adminMsgSaveBtn.disabled = true;
  dom.adminMsgSaveBtn.textContent = "Saving...";

  try {
    await persistPersonalMessage({
      eyebrow: dom.adminMsgEyebrow.value,
      title: dom.adminMsgTitle.value,
      body: dom.adminMsgBody.value,
    });
    renderPersonalMessage();
    showToast("Personal message updated ✨");
  } catch (err) {
    renderPersonalMessage();
    showToast("Saved locally — run updated SQL for cloud sync");
  } finally {
    dom.adminMsgSaveBtn.disabled = false;
    dom.adminMsgSaveBtn.textContent = "Save Personal Message";
  }
}

async function handleSyncDefaultsToStore() {
  dom.adminSyncDefaultsBtn.disabled = true;
  dom.adminSyncDefaultsBtn.textContent = "Syncing...";

  try {
    const lockedEntries = Object.entries(LOCKED_DAYS_CONFIG);
    for (const [dayStr, cfg] of lockedEntries) {
      const day = Number(dayStr);
      const existing = state.days[day] || { day, her_suggestion: "" };
      await persistDayRecord({
        ...existing,
        day,
        is_locked: true,
        host_title: existing.host_title || cfg.host_title,
        host_note: existing.host_note || cfg.host_note,
      });
    }
    renderCalendar();
    renderAdminView();
    showToast("Locked days synced ✨");
  } catch (err) {
    showToast("Sync partially saved locally");
  } finally {
    dom.adminSyncDefaultsBtn.disabled = false;
    dom.adminSyncDefaultsBtn.textContent = "Sync Locked Config";
  }
}

/* ==========================================================================
   11. UTILITIES & EVENT LISTENERS
   ========================================================================== */

function releaseBodyScrollIfNoModal() {
  const anyOpen =
    !dom.dayModalBackdrop.classList.contains("hidden") ||
    !dom.memoriesModalBackdrop.classList.contains("hidden") ||
    !dom.lightboxBackdrop.classList.contains("hidden") ||
    !dom.pinModalBackdrop.classList.contains("hidden") ||
    !dom.adminModalBackdrop.classList.contains("hidden");

  if (!anyOpen) {
    document.body.classList.remove("modal-open");
  }
}

function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.remove("hidden");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    dom.toast.classList.add("hidden");
  }, 2400);
}

function bindEvents() {
  // Music Player
  dom.musicToggleBtn.addEventListener("click", toggleMusicDrawer);
  dom.musicCloseBtn.addEventListener("click", toggleMusicDrawer);
  dom.musicPlayBtn.addEventListener("click", () => {
    if (state.isPlaying) pauseAudio();
    else playAudio();
  });
  dom.musicPrevBtn.addEventListener("click", () => loadTrack(state.currentTrackIndex - 1, true));
  dom.musicNextBtn.addEventListener("click", () => loadTrack(state.currentTrackIndex + 1, true));

  dom.musicSeekBar.addEventListener("input", () => {
    state.isSeeking = true;
    if (dom.bgAudio.duration) {
      const target = (Number(dom.musicSeekBar.value) / 100) * dom.bgAudio.duration;
      dom.musicCurrentTime.textContent = formatAudioTime(target);
    }
  });
  dom.musicSeekBar.addEventListener("change", () => {
    if (dom.bgAudio.duration) {
      dom.bgAudio.currentTime = (Number(dom.musicSeekBar.value) / 100) * dom.bgAudio.duration;
    }
    state.isSeeking = false;
  });

  dom.bgAudio.addEventListener("loadedmetadata", () => {
    dom.musicDuration.textContent = formatAudioTime(dom.bgAudio.duration);
  });
  dom.bgAudio.addEventListener("timeupdate", () => {
    if (state.isSeeking || !dom.bgAudio.duration) return;
    const pct = (dom.bgAudio.currentTime / dom.bgAudio.duration) * 100;
    dom.musicSeekBar.value = String(pct);
    dom.musicCurrentTime.textContent = formatAudioTime(dom.bgAudio.currentTime);
  });
  dom.bgAudio.addEventListener("ended", () => {
    if (getAllSongs().length > 1) {
      loadTrack(state.currentTrackIndex + 1, true);
    } else {
      state.isPlaying = false;
      syncMusicUI();
    }
  });

  // Segmented Gallery & Lightbox
  dom.memoriesOpenBtn.addEventListener("click", openMemoriesModal);
  dom.memoriesCloseBtn.addEventListener("click", closeMemoriesModal);
  dom.memoriesModalBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.memoriesModalBackdrop) closeMemoriesModal();
  });

  dom.galleryTabs.forEach((tab) => {
    tab.addEventListener("click", () => setGalleryTab(tab.dataset.galleryTab));
  });

  dom.mikePinForm.addEventListener("submit", handleMikePinSubmit);

  // Personal Letter Heart & Reply
  dom.letterHeartBtn.addEventListener("click", handleLetterHeartClick);
  dom.letterReplyToggleBtn.addEventListener("click", () => toggleLetterReplyForm());
  dom.letterReplyCancelBtn.addEventListener("click", () => toggleLetterReplyForm(false));
  dom.letterReplyForm.addEventListener("submit", handleLetterReplySubmit);
  dom.editLetterInlineBtn.addEventListener("click", () => {
    state.adminFilter = "message";
    dom.adminTabs.forEach((t) => {
      const isMsg = t.dataset.filter === "message";
      t.classList.toggle("is-active", isMsg);
      t.setAttribute("aria-selected", String(isMsg));
    });
    openAdminModal();
  });

  dom.lightboxCloseBtn.addEventListener("click", closeLightbox);
  dom.lightboxBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.lightboxBackdrop) closeLightbox();
  });
  dom.lightboxPrevBtn.addEventListener("click", () =>
    openLightbox(state.lightboxItems, state.lightboxIndex - 1)
  );
  dom.lightboxNextBtn.addEventListener("click", () =>
    openLightbox(state.lightboxItems, state.lightboxIndex + 1)
  );

  // Day Modal
  dom.modalCloseBtn.addEventListener("click", closeDayModal);
  dom.dayModalBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.dayModalBackdrop) closeDayModal();
  });
  dom.dayForm.addEventListener("submit", handleSaveDayForm);
  dom.clearSuggestionBtn.addEventListener("click", handleClearSuggestion);
  dom.suggestionInput.addEventListener("input", () => {
    updateCharCounter();
    refreshChipHighlights();
  });
  dom.inlineHostSaveBtn.addEventListener("click", handleInlineHostSave);

  // PIN Modal
  dom.pinCloseBtn.addEventListener("click", closePinModal);
  dom.pinModalBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.pinModalBackdrop) closePinModal();
  });
  dom.pinForm.addEventListener("submit", handlePinSubmit);

  // Admin Modal
  dom.openAdminBtn.addEventListener("click", openAdminModal);
  dom.adminCloseBtn.addEventListener("click", closeAdminModal);
  dom.adminModalBackdrop.addEventListener("click", (e) => {
    if (e.target === dom.adminModalBackdrop) closeAdminModal();
  });
  dom.adminSyncDefaultsBtn.addEventListener("click", handleSyncDefaultsToStore);
  dom.adminExitModeBtn.addEventListener("click", exitAdminMode);
  dom.adminMessageForm.addEventListener("submit", handleSavePersonalMessage);
  dom.adminMediaForm.addEventListener("submit", handleAdminMediaUpload);

  // Allow Mike to Ctrl+V paste an image directly inside the Media & Songs admin tab
  document.addEventListener("paste", (e) => {
    if (!state.isAdminUnlocked || state.adminFilter !== "media") return;
    if (dom.adminModalBackdrop.classList.contains("hidden")) return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;

    for (let i = 0; i < items.length; i += 1) {
      if (items[i].type.startsWith("image/")) {
        const pasted = items[i].getAsFile();
        if (pasted) {
          state.pastedFile = pasted;
          dom.adminPasteStatus.textContent = `Image pasted from clipboard (${Math.round(
            pasted.size / 1024
          )} KB) — click "Add to Section" to save!`;
          showToast("Image ready to upload ✨");
          break;
        }
      }
    }
  });

  dom.adminTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      dom.adminTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      state.adminFilter = tab.dataset.filter;
      renderAdminView();
    });
  });

  // Keyboard Navigation
  document.addEventListener("keydown", (e) => {
    if (!dom.lightboxBackdrop.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft")
        openLightbox(state.lightboxItems, state.lightboxIndex - 1);
      else if (e.key === "ArrowRight")
        openLightbox(state.lightboxItems, state.lightboxIndex + 1);
      return;
    }

    if (e.key !== "Escape") return;
    if (!dom.dayModalBackdrop.classList.contains("hidden")) closeDayModal();
    else if (!dom.memoriesModalBackdrop.classList.contains("hidden")) closeMemoriesModal();
    else if (!dom.pinModalBackdrop.classList.contains("hidden")) closePinModal();
    else if (!dom.adminModalBackdrop.classList.contains("hidden")) closeAdminModal();
  });
}

/* ==========================================================================
   12. BOOTSTRAP
   ========================================================================== */

async function boot() {
  applyPersonalization();
  initSnowfall();
  bindEvents();

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  await initDataStore();
  renderCalendar();
  renderPersonalMessage();
  initMusicPlayer();
  updateGalleryBadge();
  initAmbientDrift();
  initAdminTrigger();
}

boot();
