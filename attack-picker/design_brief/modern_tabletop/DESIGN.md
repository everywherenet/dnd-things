---
name: Modern Tabletop
colors:
  surface: '#101418'
  surface-dim: '#101418'
  surface-bright: '#36393e'
  surface-container-lowest: '#0b0e12'
  surface-container-low: '#181c20'
  surface-container: '#1c2024'
  surface-container-high: '#272a2e'
  surface-container-highest: '#323539'
  on-surface: '#e0e2e8'
  on-surface-variant: '#bfc7d2'
  inverse-surface: '#e0e2e8'
  inverse-on-surface: '#2d3135'
  outline: '#89929b'
  outline-variant: '#3f4850'
  surface-tint: '#91ccff'
  primary: '#91ccff'
  on-primary: '#003351'
  primary-container: '#3598d9'
  on-primary-container: '#002c46'
  inverse-primary: '#006496'
  secondary: '#abcae8'
  on-secondary: '#12334b'
  secondary-container: '#2d4c65'
  on-secondary-container: '#9dbcd9'
  tertiary: '#ffb961'
  on-tertiary: '#472a00'
  tertiary-container: '#c98114'
  on-tertiary-container: '#3e2400'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#cce5ff'
  primary-fixed-dim: '#91ccff'
  on-primary-fixed: '#001e31'
  on-primary-fixed-variant: '#004b73'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#abcae8'
  on-secondary-fixed: '#001d31'
  on-secondary-fixed-variant: '#2b4a62'
  tertiary-fixed: '#ffddb9'
  tertiary-fixed-dim: '#ffb961'
  on-tertiary-fixed: '#2b1700'
  on-tertiary-fixed-variant: '#663e00'
  background: '#101418'
  on-background: '#e0e2e8'
  surface-variant: '#323539'
typography:
  display-lg:
    fontFamily: Source Serif 4
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: Source Serif 4
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.08em
  headline-lg-mobile:
    fontFamily: Source Serif 4
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for the high-intensity environment of a live tabletop session. It bridges the gap between digital utility and physical roleplaying aesthetics. The brand personality is **mystical yet precise**, catering to players who require instant access to complex data without breaking immersion.

The visual style is a hybrid of **Corporate Modern** and **Subtle Brutalism**. It prioritizes high information density and structural clarity. Surfaces use deep, atmospheric slates rather than pure blacks to maintain a sense of "parchment in the shadows," while the primary azure provides a "technomancy" strike for critical actions. The interface should feel like a high-end, digital grimoire—rugged, efficient, and authoritative.

## Colors

The palette is anchored in deep, desaturated tones to reduce eye strain during long sessions.

- **Primary (Mana Blue):** A focused azure used for primary actions, critical alerts, and active status effects. It represents clarity and magical energy.
- **Secondary (Steel Slate):** A cool, desaturated blue-grey used for secondary buttons, decorative accents, and supportive UI elements.
- **Tertiary (Amber Gold):** A warm, metallic orange reserved for legendary items, rare spell slots, and high-value attributes.
- **Neutral (Deep Lead):** The foundation of the UI. Backgrounds use a layered approach of cool greys to create environmental depth.

**Surface Tiers:**
- Level 0: `#121416` (Global background)
- Level 1: `#1A1C1E` (Cards and main containers)
- Level 2: `#282A2C` (Input fields and nested elements)

## Typography

Typography establishes a "Modern Tome" feel through a strategic pairing of serif and sans-serif faces.

- **Headlines:** Source Serif 4 provides a literary, authoritative tone. It is used for character names, section headers, and item titles.
- **Body:** Inter is the workhorse for all descriptive text, ability descriptions, and table data. It ensures maximum readability at smaller sizes.
- **Data & Labels:** JetBrains Mono is utilized for technical stats (AC, HP, Initiative, Modifiers). The monospaced nature keeps columns of numbers perfectly aligned for quick scanning.

All headers should utilize sentence case, while technical labels and stats should be uppercase to emphasize their functional nature.

## Layout & Spacing

The layout uses a **Fluid Grid** system with a focus on information density. 

- **Desktop (1280px+):** A 12-column grid. Sidebars are fixed at 280px for persistent access to party vitals.
- **Tablet (768px - 1279px):** An 8-column grid. Secondary stats collapse into drawers.
- **Mobile (< 767px):** A 4-column grid. Most content is stacked, with horizontal carousels for quick-action buttons (Spells, Features, Equipment).

Spacing follows a 4px base unit to allow for tight, "utility-first" grouping of related statistics. Vertical rhythm is critical; maintain 24px (lg) between distinct sections and 8px (sm) between labels and their corresponding values.

## Elevation & Depth

This design system avoids heavy shadows, instead using **Tonal Layers** and **Low-Contrast Outlines** to define hierarchy.

- **Base Layer:** The darkest tone, representing the "tabletop."
- **Raised Surfaces:** Cards and panels use a slightly lighter slate (`#1A1C1E`) with a 1px solid border (`#282A2C`). 
- **Interactive States:** On hover, elements gain a subtle inner glow or a primary-colored left-hand border-accent (2px) to signify focus.
- **Modals & Overlays:** Use a backdrop blur (8px) combined with a semi-transparent black overlay (60%) to pull the user's attention into a "focused scroll" or "spell detail" view.

## Shapes

The shape language is **rugged and geometric**. 

- **Containers:** Use `rounded-sm` (4px) for cards and buttons. This provides a modern feel while remaining sharp enough to feel "engineered."
- **Inputs:** Square corners or very slight rounding to maintain the "technical tool" aesthetic.
- **Icons:** Should be encased in hexagonal or diamond-shaped containers when used for primary stats (like Armor Class or Proficiency Bonus) to echo the geometry of polyhedral dice.

## Components

- **Buttons:** Primary buttons are solid Mana Blue with white text. Secondary buttons are outlined in Steel Slate with Steel Slate text. All buttons use `label-md` (Monospace) for a utilitarian feel.
- **Stat Blocks:** Displayed in cards with a `label-sm` header and a `headline-md` value. Use the Monospace font for the value to ensure numbers are always clear.
- **Progress Bars:** Health bars use a dual-layer approach: a dark background, a primary blue "current" fill, and a tertiary amber "ghost" fill for pending damage/healing.
- **Input Fields:** Dark background (`#282A2C`) with a 1px bottom border that glows Mana Blue when focused.
- **Chips/Badges:** Small, rectangular tags used for spell components (V, S, M) or damage types (Fire, Slashing). Use `tertiary` colors for magical properties.
- **Dice Trays:** A specialized component at the bottom of the screen that remains fixed, featuring sharp, outlined icons of d4 through d20.
- **Lists:** Use "Zebra-striping" with very low contrast differences (`#1A1C1E` and `#1D1F23`) for inventory and spell lists to help the eye track across long rows of data.