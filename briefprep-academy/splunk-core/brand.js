/* ============================================================
   BRAND · the only file you edit to change the look.
   Give at least `primary`. Everything else is derived from it,
   or set it yourself under colors.vars (any CSS variable).
   ============================================================ */
window.BRAND = {
  name: 'BriefPrep',                                   // shown in the browser tab
  logo: { text: 'briefprep', dot: '.', sub: 'Academy' }, // or logo: { html: '<img src="logo.svg" alt="BriefPrep" height="28">' }
  colors: {
    primary: '#014122',     // main brand color (header, buttons, hero)
    accent: '#1FA463',      // success, highlights, progress
    highlight: '#7EE2A8',   // light accent on dark backgrounds
    vars: {                 // optional: exact values that override the derived palette
      '--brand-2': '#06572F', '--brand-3': '#0B7A43', '--soft': '#E8F5EE', '--soft-2': '#D3EDDF',
      '--bg': '#F5F8F6', '--ink': '#0F2219', '--ink-2': '#3A5246', '--ink-3': '#6B8277', '--line': '#DCE7E0',
      '--code-bg': '#0B1F15', '--code-ink': '#CFF5DE'
    }
  },
  fonts: {
    body: 'Heebo, system-ui, sans-serif',
    mono: "'JetBrains Mono', ui-monospace, monospace",
    googleFonts: 'family=Heebo:wght@400..900&family=JetBrains+Mono:wght@400;600'
  },
  // default footer (a course can override it in meta.footer)
  footer: {
    he: 'הדרכת BriefPrep.',
    en: 'BriefPrep training.'
  }
};
