// ── Client Types ──

export type TurnstileTheme = "light" | "dark" | "auto";
export type TurnstileSize = "normal" | "compact";
export type TurnstileAppearance = "always" | "execute" | "interaction-only";
export type TurnstileRetry = "auto" | "never";

export interface TurnstileRenderOptions {
  /** Widget theme (default: "auto") */
  theme?: TurnstileTheme;
  /** Widget size (default: "normal") */
  size?: TurnstileSize;
  /** When to show the widget (default: "always") */
  appearance?: TurnstileAppearance;
  /** Retry behavior on failure (default: "auto") */
  retry?: TurnstileRetry;
  /** Retry interval in ms (default: 8000) */
  "retry-interval"?: number;
  /** Action identifier for analytics */
  action?: string;
  /** Custom data passed through to verification response */
  cData?: string;
  /** Language override (BCP 47 code, e.g. "en", "de") */
  language?: string;
  /** Tab index for accessibility */
  tabindex?: number;
}

export interface UseTurnstileOptions extends TurnstileRenderOptions {
  /** Cloudflare Turnstile site key */
  siteKey: string;
  /** Called when the token expires */
  onExpire?: () => void;
  /** Called when a token is successfully obtained */
  onSuccess?: (token: string) => void;
  /** Called when the Turnstile script fails to load */
  onError?: (error: Error) => void;
}

export interface UseTurnstileReturn {
  /** Ref callback — attach to the container element where the widget renders */
  ref: React.RefCallback<HTMLElement>;
  /** The current Turnstile token, or null if not yet solved / expired */
  token: string | null;
  /** Whether the Turnstile script has finished loading */
  isReady: boolean;
  /** Reset the widget and clear the token */
  reset: () => void;
}

// ── Server Types ──

export interface VerifyCaptchaOptions {
  /** The token received from the client-side Turnstile widget */
  token: string;
  /** Your Cloudflare Turnstile secret key (server-side only) */
  secretKey: string;
  /** Override the verification endpoint (default: Cloudflare siteverify URL) */
  endpoint?: string;
  /** Idempotency key to prevent replay attacks (recommended) */
  idempotencyKey?: string;
}

export interface TurnstileVerificationResponse {
  success: boolean;
  "error-codes"?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
}

// ── Window Augmentation ──

export interface TurnstileWidgetOptions {
  sitekey: string;
  callback: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: (error: string) => void;
  theme?: TurnstileTheme;
  size?: TurnstileSize;
  appearance?: TurnstileAppearance;
  retry?: TurnstileRetry;
  "retry-interval"?: number;
  action?: string;
  cData?: string;
  language?: string;
  tabindex?: number;
}

export interface TurnstileInstance {
  render: (container: HTMLElement, options: TurnstileWidgetOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileInstance;
  }
}
