# Changelog

All notable changes to `@bliztek/turnstile` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-03-13

### Added

- `useTurnstile(options)` — React hook for Cloudflare Turnstile widget management
  - Framework-agnostic script loading (no Next.js dependency)
  - Ref callback pattern for automatic widget render/cleanup
  - SSR-safe and React Strict Mode compatible
  - Singleton script loader with automatic retry on failure
  - `onSuccess` and `onExpire` callbacks
  - `onError` callback for script load failures
  - Full Cloudflare render options: `theme`, `size`, `appearance`, `retry`, `retry-interval`, `action`, `cData`, `language`, `tabindex`
- `verifyCaptcha(options)` — Server-side token verification against Cloudflare siteverify API
  - Explicit `secretKey` parameter (no implicit env var reads)
  - Optional `endpoint` override for testing
  - `idempotencyKey` to prevent replay attacks
  - Input validation — empty token/secret returns structured failure without network call
  - Never throws — HTTP errors and network failures return `TurnstileVerificationResponse`
- Dual entry points: `@bliztek/turnstile` (client) and `@bliztek/turnstile/server` (server)
- ESM and CJS builds with full TypeScript declarations
- Global `Window.turnstile` type augmentation
- React as optional peer dependency (only needed for the hook)
