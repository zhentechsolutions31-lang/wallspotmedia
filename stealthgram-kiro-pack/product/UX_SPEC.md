# UX and Visual Specification

## Brand direction
Modern, trustworthy utility. Dark charcoal/near-black base with restrained violet accent, white text, soft borders, generous spacing, and high-contrast buttons. Avoid imitating Instagram's exact branding or implying affiliation.

## Homepage
- Header: wordmark, How it works, FAQ, Privacy.
- Hero: clear headline such as "View and save media you’re authorized to access".
- Input: username/profile URL/media URL; paste affordance; clear button.
- Primary CTA: "Search".
- Supported formats strip: Stories, Highlights, Reels, Photos, Videos (only where enabled).
- Three-step how-it-works section.
- Privacy and limitations notice.
- FAQ and footer with legal links.

## Results
- Profile header with avatar only if supplied by provider, display name, username, and profile URL.
- Tabs/categories only for capabilities actually returned.
- Responsive media grid; skeletons during loading; empty states.
- Cards show thumbnail, media type, duration/date if available.
- Detail view with preview and a single clear download action.
- Do not show disabled download buttons as if functional.

## States
Idle, validating, queued, loading, success, empty, unsupported, restricted, provider unavailable, rate limited, timeout, and generic failure.

## Responsive behavior
Single-column hero on mobile; input and CTA stack; media grid 2 columns mobile, 3 tablet, 4 desktop. Touch targets at least 44x44 CSS px.

## Motion
Subtle transitions only; respect prefers-reduced-motion. No fake progress percentage; use indeterminate progress unless actual progress is known.
