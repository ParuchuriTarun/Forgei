/* The FORGEI creations, shared by the home page, the Creations page and the footer. */

export const PRODUCTS = [
  {
    id: "voiceflow",
    name: "Voice Flow",
    tagline: "Ultra-Fast Native Speech Dictation",
    replaces: "Closed-Source Dictation Subscriptions (Wispr Flow, Nuance Dragon, Cloud Speech APIs)",
    description:
      "A hyper-fast Windows desktop speech-to-text dictation application that operates directly at the cursor with zero telemetry, automatic filler word removal, and instant clipboard injection.",
    highlights: [
      "Replaces closed subscription speech models with offline privacy",
      "Real-time filler word stripping ('um', 'uh', 'you know', 'basically')",
      "Sub-50ms direct Win32 synthetic input injection",
      "Automatic prior clipboard preservation & instant restoration",
      "Global hotkeys: Ctrl+Win, Ctrl+Shift+Space, or Right Alt"
    ],
    comparison: {
      closedSource: [
        "Monthly $15-30/mo subscription lock-in",
        "Audio voice sent to external third-party cloud servers",
        "Sluggish 500-1200ms round-trip cloud latency",
        "Overwrites user clipboard destructively"
      ],
      forgeiOpenSource: [
        "100% Free & Open Source forever",
        "Zero telemetry; runs local speech models offline",
        "Sub-50ms instant native OS injection",
        "Safe auto-restoring clipboard swap"
      ]
    }
  },
  {
    id: "melophile",
    name: "Melophile",
    tagline: "High-Fidelity Audio & Music Station",
    replaces: "Proprietary Streaming Lock-ins & DRM Walled Gardens (Spotify, Apple Music)",
    description:
      "An open-source high-fidelity audio workstation and music player built with Rust and Tauri. Delivers pure lossless playback, local library organization, and direct audio streaming without proprietary DRM lock-ins.",
    highlights: [
      "Zero DRM restrictions on your music library",
      "Blazing fast Rust engine with sub-25MB memory footprint",
      "Lossless audio decoding and customizable parametric EQ",
      "Offline-first music tagging and instant search"
    ],
    comparison: {
      closedSource: [
        "Music revoked when subscriptions lapse",
        "DRM encrypted files cannot be transferred or backed up",
        "Heavily throttled desktop apps consuming 800MB RAM",
        "Aggressive algorithmic ads and user tracking"
      ],
      forgeiOpenSource: [
        "Permanent ownership of your audio files",
        "Zero DRM; pure open file formats (FLAC, WAV, MP3)",
        "Sub-25MB memory footprint via native Rust",
        "Zero ads, zero telemetry, zero trackers"
      ]
    }
  },
  {
    id: "aura",
    name: "Aura",
    tagline: "Spatial Vision & Perception Assistant",
    replaces: "Closed Enterprise Screen Surveillance & Vision AI (Closed Copilots)",
    description:
      "An open-source visual perception tool that allows developers and creators to analyze code errors on-screen visually, detect UI defects, and accelerate design workflows with on-device computer vision.",
    highlights: [
      "100% local screen perception without uploading frames to cloud",
      "Visual debugging assistance for web and mobile interfaces",
      "Open model weights with zero vendor lock-in",
      "Lightweight companion UI"
    ],
    comparison: {
      closedSource: [
        "Screen recordings streamed to remote enterprise clouds",
        "Proprietary vision models with opaque data retention",
        "High compute costs billed per token/query",
        "Sudden policy changes and API revocations"
      ],
      forgeiOpenSource: [
        "100% On-device processing; zero frame uploads",
        "Fully open architecture and transparent algorithms",
        "Zero per-query billing or license keys required",
        "Community maintained and perpetual"
      ]
    }
  },
  {
    id: "todo",
    name: "To Do",
    tagline: "Minimalist Task & Alarm Suite",
    replaces: "Complex Subscription Task Trackers (Todoist Pro, Cloud Reminders)",
    description:
      "A focused, distraction-free desktop task scheduler and alarm system. Employs local SQLite storage, system tray notifications, and hotkey management.",
    highlights: [
      "Zero cloud sign-in required; works instantly on launch",
      "Persistent local SQLite database that you own",
      "Audio alarms and non-intrusive desktop HUD",
      "Keyboard-first task creation and completion"
    ],
    comparison: {
      closedSource: [
        "Requires mandatory cloud account creation",
        "Task data stored on remote proprietary databases",
        "Basic features paywalled behind pro subscriptions",
        "Notification delays when disconnected from network"
      ],
      forgeiOpenSource: [
        "Zero account required; instant launch",
        "Pure local SQLite database stored in your directory",
        "Every feature 100% free and unlocked",
        "Instant local timer and alarm precision"
      ]
    }
  }
]

export type Product = (typeof PRODUCTS)[number]
export type ProductId = "voiceflow" | "melophile" | "aura" | "todo"
