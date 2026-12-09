# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

iOS and Android share one product: iOS uses native system tabs and headers, Android uses a custom JavaScript tab bar. One product adapted per OS, not two separate products.

## Users

Primary users are busy adults seeking calm. They reach for Breathe for short, guided breathing or meditation resets they can fit into a busy routine. The same users also use it at night to wind down with sounds and timers, and to record mood and reflections.

## Product Purpose

Breathe gives people a quiet, reliable place to practice breathing and meditation, wind down for sleep, check in with their mood, journal, and see gentle local progress. Success means a user can complete a short practice or check-in without setup, account creation, or network access, and can trust that what they did stays on their device.

## Positioning

Fully private, offline-first: no account, no backend, no authentication, no analytics, no remote APIs and no remote audio. Practices, bundled audio and all personal data live on the device. A generic meditation or breathing app that requires an account, cloud sync, or streamed content cannot truthfully make this claim.

## Operating Context

Used on a phone, portrait orientation, in short sessions: a desk or commute reset, a bedtime wind-down, or a quick mood check-in. Background audio and lock-screen controls matter during sleep listening. Local notifications are used for optional reminders. Reduced-motion preferences are respected during animated practices.

## Capabilities and Constraints

- Bundled breathing exercises with custom patterns; guided and silent meditations; ambient sleep sounds with a sleep timer.
- Mood check-ins, journal entries with gratitude/reflection prompts, optional linking of entries to completed sessions, history and search.
- Local statistics: sessions, minutes, streaks, charts, mood history and milestones.
- Settings for theme, daily goal, practice defaults, haptics, voice guidance, ambience and local reminders; on-device JSON export and clear-all-data confirmation.
- Versioned local SQLite schema with idempotent seeds; one shared audio player; timestamp-driven session timing that survives backgrounding and app restarts.
- The app makes no network requests. There is no sign-in, sync, sharing or remote content.
- Guided meditation audio for flagged placeholder entries is a bundled ambient drone, clearly labelled in the UI — not narration.
- Open decision: target audiences beyond busy adults seeking calm have not been confirmed.
- Open decision: distribution, pricing and release cadence have not been confirmed.

## Brand Commitments

- Product name: Breathe.
- Voice: calm, gentle and non-clinical; no medical claims, no pressure around streaks, and explicit permission to stop a session at any time.
- Privacy is a product promise, not a settings detail: nothing leaves the device.
- Artwork and audio are generated or bundled locally; the app does not depend on remote assets.

## Evidence on Hand

- `README.md` — product summary, no-network promise, full feature inventory and architecture notes.
- `src/database/` — migrations, seeds and repositories confirming the local-only data model.
- `src/services/audio/` and `src/assets/audio/README.md` — bundled audio, single player, sleep timer and placeholder-content disclosure.
- `AGENTS.md` — stack, platform conventions and verification commands.
- No third-party testimonials, benchmarks, press coverage or customer data are present; none should be invented.

## Product Principles

- Privacy by architecture: if a feature needs the network, it does not belong in Breathe.
- Calm by default: short, forgiving practices with no pressure to perform or maintain a streak.
- One gesture to value: a user should reach a practice or check-in immediately, without setup.
- Local truth: progress reflects what actually happened on this device, never estimated or synced data.
- Native where it matters: each platform uses its familiar navigation and system affordances while keeping the same product voice.

## Accessibility & Inclusion

Reduced-motion preferences are respected in animated practices. No other product-specific accessibility requirement has been confirmed.
