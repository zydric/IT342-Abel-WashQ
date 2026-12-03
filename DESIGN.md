# Sudsy Web Design System — Apple Studio White & Liquid Glass (`DESIGN.md`)

## 1. Creative Direction (5-Line Lock)
1. **Brand Identity:** **Sudsy** — a fresh, luminous, Apple-grade laundry slot reservation and real-time cycle tracking interface (backed by the existing WashQ Spring Boot 3 API).
2. **White & Luminous Studio Fades (~85%):** Pure `#FFFFFF` surfaces floating over a cool studio white-to-ice-alabaster canvas (`#FFFFFF` → `#F6F9FC`) with an airy top sky-light fade (`rgba(48, 150, 255, 0.055)` fading cleanly to transparent).
3. **3-Tier Ink Ramp (WCAG Verified):** Primary `#0D0D0F`, Secondary `#48484D`, Tertiary `#6B6B72` minimum — crisp hierarchy with strict `tabular-nums` on every price, weight, time window, ref ID, and count.
4. **Restrained Semantic Color (White · Blue · Yellow · Orange):**
   - **Cerulean Sky Blue (`#1677F2`):** Primary CTAs, active wash cycle progress bars & completed checkmarks, selected slot/service rings (`1.5px solid #1677F2` + `rgba(22, 119, 242, 0.04)` fill), and interactive links.
   - **Warm Sunlit Yellow (`#F5B82E` / `#FEF9E7` / `#8A5A00`):** Active cycle warmth (`In Progress` badge dot & tint).
   - **Crisp Tangerine Orange (`#F97316` / `#FFF4ED` / `#B84309`):** High-attention operational signals (`Filling up` / `1 left` slot urgency bar & pill, `Ready for Pickup` highlight).
   - **Clean Neutrals:** `Pending`, `Completed`, `Full`, secondary buttons, and `Cancel Booking` stay calm neutral grays so Blue, Yellow, and Orange carry clear semantic weight.
5. **Liquid Glass & Uniform Craft:** Floating centered pill dock, macOS Sequoia inset translucent sidebar, persistent Liquid Glass live receipt, concentric squircle radii (`28px / 24px / 14px / 999px`), and uniform `1.75px` optical SVG iconography.

---

## 2. Multi-Scale Sudsy Brand Kit (`web/public/brand/`)

| Placement | Asset | Spec |
|---|---|---|
| Login & Register hero emblem | `/brand/sudsy-icon-128.webp` | `60×60`, soft shadow `0 10px 24px -8px rgba(22, 119, 242, 0.28)`, no border box |
| Floating navbar & Staff sidebar | `/brand/sudsy-mark-color.svg` | `28×28` crisp vector duck silhouette, no border box |
| Browser favicons & Apple touch | `/brand/sudsy-mark-flat.svg`, `favicon-32.png`, `favicon-16.png`, `apple-touch-icon.png` | Wired in `web/index.html` |
| Receipts / empty states / watermarks | `/brand/sudsy-mark-mono.svg` | Single-color `currentColor` silhouette |

---

## 3. Color & Surface Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#F6F9FC` | Ice-alabaster base fallback |
| `--bg-surface` | `#FFFFFF` | Primary cards & panels |
| `--bg-surface-subtle` | `#F4F6F9` | Nested wells & segmented trays |
| `--glass-bg` | `rgba(255, 255, 255, 0.78)` | Liquid Glass docks, sidebar, live receipt, sheets |
| `--text-primary` | `#0D0D0F` | Tier 1: Display titles, card titles, prices (`19.3:1`) |
| `--text-secondary` | `#48484D` | Tier 2: Body copy, dates, slot windows, Sign Out (`9.1:1`) |
| `--text-muted` | `#6B6B72` | Tier 3: Quiet metadata, `per kg`, timestamps (`5.2:1`) |
| `--accent` | `#1677F2` | Cerulean Sky Blue primary CTAs, active progress, focus rings |
| `--accent-hover` | `#0E63D4` | Primary CTA hover |
| `--accent-soft` | `#EFF6FF` | Soft sky wash for subtle pills & hover accents |
| `--yellow-dot` / `--yellow-bg` / `--yellow-ink` | `#F5B82E` / `#FEF9E7` / `#8A5A00` | `In Progress` cycle warmth |
| `--orange-dot` / `--orange-bg` / `--orange-ink` | `#F97316` / `#FFF4ED` / `#B84309` | `Filling up` (`1 left`) urgency & `Ready for Pickup` highlight |
