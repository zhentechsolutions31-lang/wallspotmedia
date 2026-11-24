# Provider Adapter Contract

Define a provider-neutral interface:

```ts
type Capability =
  | "PUBLIC_PROFILE"
  | "STORIES"
  | "HIGHLIGHTS"
  | "REELS"
  | "PHOTOS"
  | "VIDEOS"
  | "CAROUSELS";

interface MediaProvider {
  key: string;
  getCapabilities(): Promise<Capability[]>;
  search(input: NormalizedInput, signal: AbortSignal): Promise<NormalizedProfileResult>;
  getDownload(itemId: string, signal: AbortSignal): Promise<AuthorizedDownload | null>;
}
```

Requirements:
- Provider must be approved/authorized for the intended use.
- Provider must expose usage limits, permitted data types, and download rights.
- Normalize all results and validate URLs, MIME types, sizes, and metadata.
- Enforce provider-specific quotas and retention rules.
- Use timeouts and cancellation.
- Do not implement private profile access, session reuse, scraping behind login, stealth mechanisms, proxy rotation, CAPTCHA solving, or rate-limit evasion.
- Add contract tests using fixtures; do not hit live accounts in CI.
