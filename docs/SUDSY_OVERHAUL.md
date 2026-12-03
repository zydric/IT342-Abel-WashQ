# WashQ → Sudsy: Complete Web Frontend Overhaul

**Branch:** `feat/sudsy-rebrand-ui`  
**Scope:** Complete ground-up architectural, visual, and brand overhaul of all 11 web routes (`web/`), preserving 100% of existing Spring Boot 3 API contracts, JWT + Google OAuth, 3-role RBAC (`CUSTOMER`, `STAFF`, `ADMIN`), real-time slot-locking (`SLOT-001`, `SLOT-002`), and PayMongo checkout flows.

---

## 1. Brand Transformation (WashQ → Sudsy)

All user-facing UI copy, browser tab metadata, navigation wordmarks, and authentication screens were rebranded from **WashQ** to **Sudsy**, while keeping backend packages, REST endpoints, environment variables, and database identifiers untouched.

### Multi-Scale Brand Kit (`web/public/brand/`)
| Placement | Asset | Spec |
|---|---|---|
| Login & Register hero emblem | `/brand/sudsy-icon-128.webp` | `60×60` `@2x` Liquid Glass emblem with soft blue ambient shadow (`0 10px 24px -8px rgba(22, 119, 242, 0.28)`), no border box |
| Floating navbar & Staff sidebar | `/brand/sudsy-mark-color.svg` | `28×28` sharp vector duck mark, no border box |
| Browser favicons & Apple touch | `sudsy-mark-flat.svg`, `favicon-32.png`, `favicon-16.png`, `apple-touch-icon.png` | Wired in `web/index.html` with `<title>Sudsy</title>` |
| Receipts & empty states | `/brand/sudsy-mark-mono.svg` | Subtle single-color watermark |

---

## 2. Design System & Visual Language (`DESIGN.md`)

Replaced the legacy Inter/CRUD wireframe (navy navbar, dark `#0F172A` sidebar, blue gradient banners, crude SVG waves, low-contrast `neutral-400` gray text, `border-l-4` error stripes, `window.confirm()` dialogs) with an **Apple Studio White + Liquid Glass** system:

- **Luminous Studio Canvas (~85% White):** Pure `#FFFFFF` surfaces over a cool studio white-to-ice-alabaster backdrop (`#FFFFFF` → `#F6F9FC`) with an airy top sky-light fade (`rgba(48, 150, 255, 0.055)`).
- **Concentric Squircle Geometry:** `28px` hero/modal cards, `24px` primary panels & sidebar, `14px–16px` nested wells/inputs, `999px` floating docks, buttons, segmented controls, and badges.
- **Liquid Glass Chrome:** Translucent frosted surfaces (`backdrop-filter: blur(22px) saturate(180%)`, `rgba(255, 255, 255, 0.78)`, specular top rim `inset 0 1px 0 rgba(255, 255, 255, 0.94)`) reserved strictly for floating navigation, live summary receipts, and modal sheets.
- **3-Tier WCAG Ink Ramp:**
  - Tier 1 Primary: `#0D0D0F` (headings, prices, active values)
  - Tier 2 Secondary: `#48484D` (body copy, dates, slot windows, Sign Out)
  - Tier 3 Tertiary: `#6B6B72` (quiet metadata, `per kg`, timestamps, table headers)
- **Typography & Numerics:** Native SF Pro + Switzer fallback (`display=swap`), zero Inter, zero decorative monospace, strict `font-variant-numeric: tabular-nums` on every price, weight, time window, ref ID, and slot count.
- **Restrained White · Blue · Yellow · Orange Color System:**
  - **Cerulean Sky Blue (`#1677F2` / `#0E63D4` / `#EFF6FF`):** Primary CTAs, active wash cycle progress bars & checkmarks, `1.5px` selected service/slot rings + subtle `rgba(22, 119, 242, 0.04)` fill, interactive links.
  - **Warm Sunlit Yellow (`#F5B82E` / `#FEF9E7` / `#8A5A00`):** `In Progress` cycle warmth.
  - **Crisp Tangerine Orange (`#F97316` / `#FFF4ED` / `#B84309`):** `1 left` / `Filling up` slot urgency pills & capacity bars, `Ready for Pickup` highlight.
  - **Clean Neutrals:** `Pending`, `Completed`, `Full`, secondary buttons, and `Cancel Booking` stay calm neutral grays.

---

## 3. Shared Primitives & Navigation Architecture (Zero New Dependencies)

Built lean, accessible primitives in `web/src/shared/components/ui/`:
- **`Button.jsx`:** Pill geometry, `>= 44px` default touch targets, built-in loading spinner, tactile `scale(0.97)` press feedback, and crisp high-contrast disabled states.
- **`SegmentedControl.jsx`:** Shared-layout sliding white pill indicator measured via `useLayoutEffect`, `document.fonts.ready`, and `ResizeObserver` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **`StatusBadge.jsx` & `StatusTimeline.jsx`:** Semantic status pills with crisp indicator dots and an Apple Live Activity–style 5-stage progress bar (with a concise `Step X of 5` mobile header).
- **`Dialog.jsx` & `Toast.jsx`:** Liquid Glass modal sheets (Escape & backdrop dismiss) and floating bottom-center notifications, replacing all native `window.confirm()` and `alert()` calls.
- **`Icons.jsx`:** Uniform thin-stroke (`1.65px–1.75px`) SVG icon set (`ArrowRightIcon`, `ArrowLeftIcon`, `ChevronDownIcon`, `SearchIcon`, `EyeIcon`, `EyeOffIcon`, `MoreHorizontalIcon`), replacing all raw Unicode arrows (`→`, `←`).
- **`Navbar.jsx`:** Floating centered Liquid Glass pill dock (`Sudsy` brand left, sliding-indicator tabs center, compact profile pill right) + mobile floating glass sheet, eliminating duplicate booking CTAs.
- **`Sidebar.jsx`:** macOS Sequoia–style inset translucent sidebar (`rounded-[24px]`) with concentric profile footer + mobile floating top pill and slide-over glass sheet.

---

## 4. Page-by-Page Architectural Changes

1. **Authentication (`/login`, `/register`):**
   - Full-viewport luminous studio-white composition with the `60×60` Liquid Glass Sudsy emblem, Apple-ID–grade `rounded-[14px]` inputs, thin-stroke password visibility toggles, inline validation, and `VITE_GOOGLE_CLIENT_ID`-guarded Google OAuth.
2. **Customer Overview (`/dashboard`):**
   - Removed the 3 generic KPI boxes and hollow "Our Services" placeholder card.
   - Folded date and Cebu weather quietly into the greeting subtitle (`Thursday, Dec 3 · Cebu City 29°C Clear`).
   - Elevated the active order into an **Apple Live Activity hero card** leading directly with service name, status pill, and 5-stage progress track.
   - Rebuilt **Quick Reserve** as equal-height typographic cards with top-right plain duration (`~4 hrs`), `₱/kg` pricing, and SVG arrow hover nudge.
3. **Service Catalog (`/services`):**
   - Airy 3-column showcase matching Quick Reserve, with direct jump into `/book/step2?serviceId=...`.
4. **Booking Split Configurator (`/book/step1`, `/book/step2`, `/book/step3`):**
   - Unified all three steps inside **`BookingConfiguratorShell.jsx`**: interactive left canvas + persistent floating Liquid Glass **Live Summary** on desktop, sticky bottom glass dock on mobile.
   - **Step 1:** Crisp selectable service rows with `1.5px` Cerulean Blue ring and checkmark.
   - **Step 2:** 7-day pill date strip, 2-layer time-window tiles (time + concise `4 left` / Tangerine `1 left` / `Full` on top, smooth capacity bar on bottom), tactile `1–30 kg` weight stepper, and solid Cerulean Blue `Continue to Review` CTA once a slot is selected.
   - **Step 3:** Care notes, PayMongo security summary, inline slot-lock conflict banners (`SLOT-001`, `SLOT-002`), and a local-dev guard so mock PayMongo URLs open the confirmation dialog cleanly instead of redirecting off-site.
5. **Bookings (`/orders`):**
   - Sliding-pill `SegmentedControl` status filter + custom rounded pill `SortDropdown` (`Newest first` / `Oldest first`, zero native `<select>`).
   - Smooth `grid-template-rows` expandable order drawers showing only non-duplicated details (rate breakdown, care notes, cycle timeline, timestamp, and cancel action).
6. **Profile (`/profile`):**
   - Clean studio-white account sheet with circular avatar upload (`JPEG/PNG <= 2 MB`) and dirty-state `Save Changes` control.
7. **Staff & Admin Consoles (`/staff/dashboard`, `/admin/services`):**
   - Replaced 4 bulky stat cards with one **compact unified KPI ribbon** (`Created Today · Pending Drop-Off · In Progress · Ready for Pickup`).
   - Split **Amount** (right-aligned) and **Status** (left-aligned) into separate vertically aligned columns.
   - Added **1-click inline primary stage actions** (`Mark Received`, `Start Cycle`, `Mark Ready`, `Complete`) with `14px` SVG arrows directly on every row, plus responsive mobile queue cards and Liquid Glass `ServiceFormModal`.

---

## 5. Verification Summary
- **Production Build:** `cd web && npm run build` passes cleanly (`0` warnings/errors).
- **Unit Tests:** `cd web && npx vitest run` passes **15 / 15** tests (`auth.test.js`, `bookingApi.test.js`, `serviceApi.test.js`).
- **Backend Verification:** `cd backend && ./mvnw test-compile` passes cleanly on OpenJDK 21 and verified live against Supabase PostgreSQL (`DataSeeder` seeds `admin@washq.com` and `staff@washq.com`).
- **Visual QA:** Verified all 14 views across desktop (`1440×900`) and mobile (`390×844`) with **0 console errors** and **0 horizontal overflow**.
