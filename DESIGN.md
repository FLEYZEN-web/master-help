# DESIGN.md — Мастер Хелп (Минск)

## 1. Visual Theme and Atmosphere

Calm, grounded, architectural light-mode interface built for a Minsk home-repair and handyman service (`minsk.master-help.by`). The visual world is **plaster, stone countertops, brass fittings, and daylight** — warm neutral surfaces with crisp hairline borders, quiet navigation chrome, and one disciplined terracotta-amber accent reserved strictly for primary actions and key pricing anchors. No purple gradients, no glows, no decorative emoji, and no template-style hype.

## 2. Color Palette and Roles

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Page Canvas | `--bg-page` | `#F8F7F4` | Warm plaster off-white primary background |
| Elevated Surface | `--bg-surface` | `#FFFFFF` | Cards, price table, modal dialogs, inputs |
| Subtle Surface | `--bg-subtle` | `#F1EFE9` | Category tags, code badges (ERIP/IBAN), hover fills |
| Dark Contrast Surface | `--bg-dark` | `#171A1F` | Footer and bottom consultation CTA band |
| Primary Ink | `--ink-primary` | `#171A1F` | Headings, primary copy, prices, active tabs |
| Secondary Ink | `--ink-secondary` | `#525965` | Body descriptions, secondary links |
| Muted Ink | `--ink-muted` | `#666D7A` | Captions, metadata, helper notes (AA contrast on white) |
| Hairline Border | `--border-hairline` | `#E4E1D9` | 1px structural dividers and card outlines |
| Primary Accent | `--accent` | `#C24614` | Primary CTA buttons, active focus rings, price anchors (5.05:1 contrast with white) |
| Accent Hover | `--accent-hover` | `#A63A0F` | Hover/pressed state for primary buttons |
| Accent Soft | `--accent-soft` | `#FDF1EB` | Subtle highlight surface for region/callout badges |

## 3. Typography Rules

- **Display & Headings**: `Manrope` (`600` Semibold only — never `700`–`900` heavy weights; hierarchy comes from scale and color). Tight display tracking (`-0.02em`) on `h1`–`h2` only; zero negative tracking on body/small text.
- **Body & UI Controls**: `Inter` (`400` Regular, `500` Medium, `600` Semibold for emphasis).
- **Case**: Sentence case everywhere. No `uppercase` tracked micro-labels.
- **Numerals**: `font-variant-numeric: tabular-nums` on all prices, phone numbers, counts, and legal identifiers.
- **Punctuation & Wrapping**: Typographic ellipsis (`…`), guillemets (`«»`), `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, zero exclamation marks in UI chrome.

## 4. Component Stylings

- **Primary Button**: `bg-[#C24614] text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-[#A63A0F] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2`.
- **Secondary / Outline Button**: `border border-[#E4E1D9] bg-white text-[#171A1F] rounded-lg hover:border-[#C24614] hover:bg-[#C24614] hover:text-white`.
- **Cards**: `rounded-2xl border border-[#E4E1D9] bg-white` (16px outer radius; nested inner controls use `rounded-lg` 8px).
- **Inputs & Selects**: `rounded-lg border border-[#D8D4CA] bg-[#FAF9F7] focus-visible:border-[#C24614] focus-visible:ring-2 focus-visible:ring-[#C24614]/25 focus-visible:bg-white`.
- **Icons**: Lucide React exclusively, uniform `strokeWidth={1.5}`, `16px`–`18px` sizing, colored to match their text role (`aria-hidden="true"` when decorative).

## 5. Layout Principles

- **Grid & Container**: `max-w-7xl` (1280px) centered container with equal `px-4 sm:px-6 lg:px-8` horizontal edges.
- **Spacing Scale**: Strict 4px rhythm (`gap-2`, `gap-4`, `p-5`, `p-6`, `py-12`, `py-16`).
- **Hero**: Asymmetric 12-column split (7 cols left copy + inline quick lead form, 5 cols right frameless editorial photograph) filling the first screen cleanly without empty dead bands.
- **Anchor Scrolling**: `scroll-margin-top: 5rem` on anchored sections (`#prices`, `#payment`) to clear the sticky 64px header.

## 6. Depth and Elevation

- Structure comes from **surface stepping** (`#F8F7F4` canvas vs `#FFFFFF` cards) and **1px hairlines** (`#E4E1D9`), not heavy drop shadows.
- Neutral, subtle shadow (`shadow-md shadow-black/5`) reserved for dropdowns, hover cards, and modal dialogs.

## 7. Do's and Don'ts

- **Do**: Keep chrome quiet; put visual richness into real apartment-repair photographs; label every form control; preserve explicit `width`/`height` on images; respect `prefers-reduced-motion`.
- **Don't**: Never use `transition-all`, purple/violet accents, gradients on surfaces or text, emoji as UI icons, `outline-none` without a `focus-visible` ring, or uppercase wide-tracked labels.

## 8. Responsive Behavior

- **Desktop (`lg` ≥ 1024px)**: Sticky horizontal header with dropdown menu, 12-column hero split, 4-column service hub grid, horizontal price rows.
- **Tablet (`md` ≥ 768px)**: 2-column grids, compact header CTA.
- **Mobile (`< 768px`)**: Collapsible navigation drawer, stacked hero (copy + form first, photo below), and a fixed bottom `MobileCallBar` with `env(safe-area-inset-bottom)` padding for 1-tap calling and lead submission.

## 9. Agent Prompt Guide

- **Palette quick ref**: Canvas `#F8F7F4`, Surface `#FFFFFF`, Ink `#171A1F`, Muted `#525965`, Border `#E4E1D9`, Accent `#C24614` (hover `#A63A0F`).
- **Implementation rule**: Use `Manrope` (600) for headings, `Inter` (400/500) for body, Lucide icons at `strokeWidth={1.5}`, explicit CSS transition properties, `tabular-nums` for BYN prices, and full keyboard/screen-reader accessibility on every form and modal.
