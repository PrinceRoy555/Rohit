/**
 * TailwindAdmin React Source Design System Tokens (MIT License)
 * Adapted to Rohitwork CRM Official Royal Blue (#5d87ff).
 */

export const CRM_TOKENS = {
  brandPrimary: '#5D87FF',
  brandPrimaryHover: '#4A73E8',
  brandPrimaryBright: '#5D87FF',
  brandSecondary: '#49BEFF',
  lightBg: '#FFFFFF',
  lightSurface: '#FFFFFF',
  lightSubtle: '#F5F7FA',
  lightBorder: '#DFE5EF',
  darkBg: '#1C2536',
  darkSurface: '#1C2536',
  darkMuted: '#2A3851',
  darkBorder: '#333F55',
} as const;

export const CRM_UI = {
  // Typography matching TailwindAdmin React (DM Sans + card-title 18px + 24px headings)
  pageTitle:
    'text-[22px] sm:text-[24px] font-semibold tracking-[-0.02em] text-foreground leading-tight',
  sectionTitle:
    'card-title text-[17px] sm:text-[18px] font-semibold tracking-[-0.01em] text-foreground',
  kpiValue:
    'text-[24px] sm:text-[26px] font-bold tracking-[-0.02em] tabular-nums leading-none',
  body: 'text-[14px] text-foreground',
  caption: 'text-[12.5px] text-muted-foreground',

  // Flat Bordered CardBox Surfaces (shadow-none border border-ld rounded-lg)
  card: 'bg-card border border-ld rounded-lg shadow-none',
  cardHover:
    'bg-card border border-ld rounded-lg shadow-none hover:border-primary/40 transition-colors',

  // Filter / Toolbar Shell
  toolbar:
    'px-4 py-3 rounded-lg bg-muted/40 dark:bg-muted/30 border border-ld flex flex-wrap items-center justify-between gap-3',

  // Tables
  tableWrap: 'bg-card border border-ld rounded-lg overflow-hidden',
  tableTh:
    'text-[13px] font-semibold text-foreground px-4 py-3 text-left bg-muted/40 border-b border-ld whitespace-nowrap',
  tableTd: 'px-4 py-3.5 text-[14px] text-foreground align-middle',

  // Buttons (TailwindAdmin variants)
  btnPrimary:
    'h-10 px-4 rounded-md bg-primary hover:bg-primaryemphasis text-white text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap',
  btnSecondary:
    'h-10 px-4 rounded-md bg-lightprimary hover:bg-primary text-primary hover:text-white text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap',
  btnOutline:
    'h-10 px-4 rounded-md border border-ld bg-card hover:bg-lightprimary hover:text-primary text-foreground text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap',

  // Inputs & Selects
  input:
    'h-10 px-3 rounded-lg bg-transparent border border-ld text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors',
  select:
    'h-10 px-3 rounded-lg bg-card border border-ld text-[14px] text-foreground focus:outline-none focus:border-primary cursor-pointer transition-colors',
} as const;
