---
name: Precision Trading Interface
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#c2c6d6'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#8c909f'
  outline-variant: '#424754'
  surface-tint: '#adc6ff'
  primary: '#adc6ff'
  on-primary: '#002e6a'
  primary-container: '#4d8eff'
  on-primary-container: '#00285d'
  inverse-primary: '#005ac2'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#ffb3ad'
  on-tertiary: '#68000a'
  tertiary-container: '#ff5451'
  on-tertiary-container: '#5c0008'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffdad7'
  tertiary-fixed-dim: '#ffb3ad'
  on-tertiary-fixed: '#410004'
  on-tertiary-fixed-variant: '#930013'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  data-lg:
    fontFamily: JetBrains Mono
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  data-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  gutter: 16px
  margin-desktop: 32px
  margin-mobile: 16px
---

## Brand & Style

The design system is engineered for a high-performance paper trading environment, prioritizing clarity, speed, and institutional-grade reliability. The brand personality is **Technical, Precise, and Empowering**, catering to both novice learners and experienced traders who require a focused, distraction-free interface.

The visual style is a blend of **Corporate Modern** and **Technical Minimalism**. It utilizes a deep dark-mode foundation to reduce eye strain during extended sessions, while employing high-contrast "signal colors" to convey critical market movements instantly. Layouts are structured and data-dense but maintain a sense of airiness through rigorous adherence to a geometric grid.

## Colors

The palette is anchored in a deep navy-charcoal (`#0F172A`) to establish a sophisticated, "terminal-like" atmosphere. 

- **Action Blue (#3B82F6):** Used for primary UI interactions, focus states, and navigational highlights.
- **Success Green (#10B981):** Reserved strictly for positive price action, profit indicators, and "Buy" executions.
- **Danger Red (#EF4444):** Reserved for negative price action, loss indicators, and "Sell" executions.
- **Neutrals:** A range of Slate grays are used to build hierarchy, with `#F8FAFC` providing maximum legibility for primary data and `#94A3B8` for secondary metadata and labels.

## Typography

This design system utilizes a dual-font strategy. **Inter** is the workhorse for UI elements, headings, and general reading, chosen for its exceptional legibility and neutral, modern tone.

**JetBrains Mono** is employed for all quantitative data, ticker symbols, and price feeds. The monospaced nature ensures that numbers do not "jump" or jitter when prices update rapidly, maintaining visual stability in high-frequency data environments. Use `label-caps` for table headers and small eyebrow text to create a clear structural hierarchy.

## Layout & Spacing

The design system follows an **8px linear scale** to ensure mathematical harmony across all components. 

The layout utilizes a **Fixed Grid** model for the main dashboard to prevent data modules from shifting unexpectedly. 
- **Desktop:** 12-column grid with 16px gutters and 32px side margins. Modular "widgets" (e.g., Order Book, Chart, Portfolio) should snap to these column spans.
- **Tablet:** 8-column grid with 16px gutters.
- **Mobile:** 4-column fluid grid.

Complex trading views should utilize a "Main-Sidebar" layout where the chart occupies the primary span (8-9 columns) and the trade execution panel is pinned to the right (3-4 columns).

## Elevation & Depth

In this design system, depth is communicated through **Tonal Layering** and **Subtle Outlines** rather than traditional shadows, maintaining a crisp and digital-first aesthetic.

1.  **Base Layer:** `#0F172A` (App background).
2.  **Surface Layer:** `#1E293B` (Cards, widgets, and navigation sidebars). These containers use a 1px solid border of `#334155` to define their edges.
3.  **Overlay Layer:** Modals and dropdowns use a slightly lighter surface (`#1E293B`) but include a subtle ambient shadow (0px 8px 24px rgba(0,0,0,0.5)) and a `backdrop-filter: blur(8px)` to separate them from the underlying data.

Active states for input fields should use a 1px Blue (#3B82F6) border to signify focus without shifting the layout.

## Shapes

The shape language is **Soft (0.25rem / 4px)** to maintain a professional, sharp-edged institutional feel while avoiding the harshness of absolute 90-degree corners.

- **Primary Buttons & Inputs:** 4px radius.
- **Widget Containers:** 8px radius (`rounded-lg`) to provide a distinct frame for complex data.
- **Status Pills:** Fully rounded (pill-shaped) to distinguish them from interactive buttons.

This subtle rounding ensures the UI feels modern and engineered rather than "playful."

## Components

### Buttons
- **Primary:** Action Blue background with White text.
- **Success (Buy):** Green background. Should be prominent and solid.
- **Danger (Sell):** Red background. Should be prominent and solid.
- **Ghost:** Transparent background with `#334155` border; for secondary actions like "Cancel" or "Settings."

### Data Tables
Tables are the heart of the interface. Use `data-md` for row content. Alternate row striping is discouraged; use subtle horizontal dividers (`#334155`) instead. Column headers must use `label-caps` in `#94A3B8`.

### Financial Cards
Cards should display a Ticker Symbol (Inter Bold), a Price (JetBrains Mono), and a Sparkline. Sparklines should be 2px thick and colored Green or Red based on the 24h trend.

### Input Fields
Inputs use `#1E293B` background with a `#334155` border. On focus, the border transitions to Action Blue. Labels should be placed above the field in `label-caps`.

### Sidebar Navigation
A slim, vertical sidebar using a slightly darker shade than the surface layer. Active links are indicated by a 2px vertical blue line on the left edge and a subtle Blue tint in the icon.