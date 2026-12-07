import { contrastRatio, type FontId, readableTextOn, type Theme } from "@kiw/website-schema";

/**
 * Schriftstapel. Die exportierte Seite lädt bewusst keine Schriften von Fremdservern (Datenschutz);
 * selbst gehostete Webfonts folgen mit dem Export (siehe docs/DECISIONS.md ADR-018).
 */
export const FONT_STACKS: Record<FontId, string> = {
  "system-sans": 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  "system-serif": 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  inter: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  "source-sans-3": '"Source Sans 3", "Source Sans Pro", ui-sans-serif, system-ui, sans-serif',
  "work-sans": '"Work Sans", ui-sans-serif, system-ui, sans-serif',
  merriweather: 'Merriweather, Georgia, Cambria, "Times New Roman", serif',
  lora: 'Lora, Georgia, Cambria, "Times New Roman", serif',
  "playfair-display": '"Playfair Display", Didot, "Bodoni MT", Georgia, serif',
  "roboto-slab": '"Roboto Slab", Rockwell, "Courier New", Georgia, serif',
};

const RADIUS: Record<Theme["radius"], [string, string]> = {
  none: ["0px", "0px"],
  sm: ["4px", "6px"],
  md: ["10px", "14px"],
  lg: ["16px", "24px"],
};

/** Gestaltungsparameter je Layoutvariante. */
const VARIANTS: Record<Theme["layoutVariant"], string> = {
  classic: `
  --h1: clamp(2.1rem, 4.2vw + 1rem, 3.4rem); --h2: clamp(1.6rem, 1.6vw + 1rem, 2.2rem);
  --h-weight: 700; --h-track: -0.01em; --section-pad: clamp(3.5rem, 6vw, 5.5rem);
  --shadow: 0 1px 2px rgb(0 0 0 / .05); --card-border: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
  --eyebrow-display: none;`,
  modern: `
  --h1: clamp(2.4rem, 5vw + 1rem, 4.25rem); --h2: clamp(1.75rem, 2vw + 1rem, 2.6rem);
  --h-weight: 700; --h-track: -0.025em; --section-pad: clamp(4rem, 8vw, 7rem);
  --shadow: 0 1px 2px rgb(0 0 0 / .04), 0 12px 32px -12px rgb(0 0 0 / .14); --card-border: 1px solid color-mix(in srgb, var(--text) 8%, transparent);
  --eyebrow-display: block;`,
  bold: `
  --h1: clamp(2.8rem, 7vw + 1rem, 5.75rem); --h2: clamp(2rem, 3vw + 1rem, 3.25rem);
  --h-weight: 800; --h-track: -0.035em; --section-pad: clamp(4.5rem, 9vw, 8rem);
  --shadow: 0 20px 40px -20px rgb(0 0 0 / .35); --card-border: 2px solid var(--text);
  --eyebrow-display: block;`,
};

/** Erzeugt das vollständige Stylesheet der Seite aus dem Theme. Deterministisch. */
export function buildCss(theme: Theme): string {
  const c = theme.colors;
  const [radius, radiusLg] = RADIUS[theme.radius];
  const onPrimary = readableTextOn(c.primary);
  const onSecondary = readableTextOn(c.secondary);
  // Akzentfarbe nur als Linkfarbe, wenn sie auf dem Hintergrund lesbar ist.
  const link = contrastRatio(c.primary, c.background) >= 4.5 ? c.primary : c.text;
  return `:root {
  --primary: ${c.primary}; --on-primary: ${onPrimary}; --secondary: ${c.secondary}; --on-secondary: ${onSecondary};
  --accent: ${c.accent}; --bg: ${c.background}; --surface: ${c.surface}; --text: ${c.text}; --link: ${link};
  --muted: color-mix(in srgb, var(--text) 68%, var(--bg)); --line: color-mix(in srgb, var(--text) 12%, transparent);
  --font-h: ${FONT_STACKS[theme.fonts.heading]}; --font-b: ${FONT_STACKS[theme.fonts.body]};
  --radius: ${radius}; --radius-lg: ${radiusLg}; --max: 72rem;${VARIANTS[theme.layoutVariant]}
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
body { margin: 0; background: var(--bg); color: var(--text); font-family: var(--font-b); font-size: 1.0625rem; line-height: 1.65; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
img { max-width: 100%; display: block; }
a { color: var(--link); text-underline-offset: 3px; }
h1, h2, h3 { font-family: var(--font-h); font-weight: var(--h-weight); letter-spacing: var(--h-track); line-height: 1.1; margin: 0; text-wrap: balance; }
h1 { font-size: var(--h1); } h2 { font-size: var(--h2); } h3 { font-size: 1.2rem; line-height: 1.3; letter-spacing: -0.01em; }
p { margin: 0; text-wrap: pretty; }
.wrap { width: min(100% - 2.5rem, var(--max)); margin-inline: auto; }
.skip { position: absolute; left: -9999px; } .skip:focus { left: 1rem; top: 1rem; z-index: 100; background: var(--bg); padding: .5rem 1rem; }
:focus-visible { outline: 3px solid color-mix(in srgb, var(--primary) 70%, white); outline-offset: 2px; }

/* Kopfzeile */
.site-header { position: sticky; top: 0; z-index: 50; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: saturate(1.4) blur(12px); border-bottom: 1px solid var(--line); }
.site-header .wrap { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 4.25rem; }
.brand { display: inline-flex; align-items: center; gap: .65rem; color: var(--text); text-decoration: none; font-family: var(--font-h); font-weight: 700; font-size: 1.1rem; letter-spacing: -0.01em; }
.brand-mark { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: var(--radius); background: var(--primary); color: var(--on-primary); font-size: .95rem; }
.nav { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: .25rem; }
.nav a { color: var(--muted); text-decoration: none; font-size: .95rem; font-weight: 500; padding: .45rem .8rem; border-radius: 999px; transition: background .15s, color .15s; }
.nav a:hover { color: var(--text); background: color-mix(in srgb, var(--text) 6%, transparent); }
.nav a[aria-current="page"] { color: var(--text); background: color-mix(in srgb, var(--primary) 12%, transparent); }

/* Abschnitte */
.section { padding-block: var(--section-pad); }
.section.alt { background: var(--surface); }
.page-title { padding-bottom: 0; } .page-title + .section:not(.alt) { padding-top: clamp(2rem, 4vw, 3rem); }
.section-head { max-width: 44rem; margin-bottom: clamp(2rem, 4vw, 3rem); }
.section-head p { margin-top: 1rem; color: var(--muted); font-size: 1.125rem; }
.eyebrow { display: var(--eyebrow-display); font-size: .8rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--link); margin-bottom: .9rem; }

/* Buttons */
.btn { display: inline-flex; align-items: center; gap: .5rem; padding: .85rem 1.5rem; border-radius: var(--radius); background: var(--primary); color: var(--on-primary); font-weight: 600; text-decoration: none; border: 2px solid transparent; transition: transform .15s, box-shadow .15s, filter .15s; }
.btn:hover { transform: translateY(-1px); filter: brightness(1.06); box-shadow: 0 8px 20px -8px color-mix(in srgb, var(--primary) 70%, transparent); }
.btn.light { background: #fff; color: #111; }
.btn::after { content: "→"; transition: transform .15s; } .btn:hover::after { transform: translateX(3px); }

/* Hero */
.hero { position: relative; overflow: hidden; }
.hero-centered { padding-block: calc(var(--section-pad) * 1.15); text-align: center; background:
  radial-gradient(60rem 30rem at 50% -10%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 70%), var(--bg); }
.hero-centered .hero-inner { max-width: 52rem; margin-inline: auto; }
.hero p.lead { margin-top: 1.4rem; font-size: clamp(1.1rem, .6vw + 1rem, 1.35rem); color: var(--muted); }
.hero .actions { margin-top: 2.25rem; display: flex; gap: .75rem; flex-wrap: wrap; }
.hero-centered .actions { justify-content: center; }
.hero-split { padding-block: var(--section-pad); }
.hero-split .wrap { display: grid; gap: clamp(2rem, 5vw, 4rem); align-items: center; grid-template-columns: 1fr; }
@media (min-width: 52rem) { .hero-split .wrap { grid-template-columns: 1.05fr .95fr; } }
.hero-bg { min-height: min(44rem, 88vh); display: grid; align-items: end; color: #fff; padding-block: calc(var(--section-pad) * 1.2) var(--section-pad);
  background: linear-gradient(180deg, rgb(0 0 0 / .05) 0%, rgb(0 0 0 / .6) 100%), var(--hero-image, linear-gradient(135deg, var(--primary), var(--secondary))); background-size: cover; background-position: center; }
.hero-bg h1 { color: #fff; max-width: 18ch; } .hero-bg p.lead { color: rgb(255 255 255 / .88); max-width: 40rem; }
.hero-bg .eyebrow { color: rgb(255 255 255 / .85); }

/* Bilder und Platzhalter */
.media { position: relative; border-radius: var(--radius-lg); overflow: hidden; aspect-ratio: 4 / 3; background: var(--surface); box-shadow: var(--shadow); }
.media img { width: 100%; height: 100%; object-fit: cover; }
.ph { display: grid; place-items: end start; width: 100%; height: 100%; padding: 1rem; color: #fff; font-size: .85rem;
  background: radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--accent) 75%, transparent), transparent 60%),
    linear-gradient(135deg, var(--primary), var(--secondary)); }
.ph span { background: rgb(0 0 0 / .35); padding: .3rem .6rem; border-radius: 999px; backdrop-filter: blur(4px); }

/* Text */
.prose { max-width: 44rem; display: grid; gap: 1.1rem; font-size: 1.125rem; }
.highlight { border-radius: var(--radius-lg); padding: clamp(2rem, 5vw, 3.5rem); background: color-mix(in srgb, var(--primary) 8%, var(--bg)); border-left: 4px solid var(--primary); }
.highlight .prose { max-width: 48rem; }

/* Karten und Listen */
.grid { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16.5rem), 1fr)); }
.card { background: var(--bg); border: var(--card-border); border-radius: var(--radius-lg); padding: 1.6rem; box-shadow: var(--shadow); display: flex; flex-direction: column; gap: .65rem; }
.section.alt .card { background: var(--bg); }
.card p { color: var(--muted); }
.card .icon { width: 2.6rem; height: 2.6rem; border-radius: var(--radius); display: grid; place-items: center; background: color-mix(in srgb, var(--primary) 12%, transparent); color: var(--link); font-weight: 700; margin-bottom: .35rem; }
.price { margin-top: auto; padding-top: .5rem; font-weight: 700; color: var(--text) !important; }
.rows { display: grid; border-top: 1px solid var(--line); }
.row { display: grid; gap: .25rem 2rem; grid-template-columns: 1fr; padding-block: 1.25rem; border-bottom: 1px solid var(--line); }
@media (min-width: 40rem) { .row { grid-template-columns: 1fr auto; align-items: baseline; } }
.row p { color: var(--muted); grid-column: 1 / -1; }

/* Galerie */
.gallery { display: grid; gap: .9rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); }
.gallery figure { margin: 0; } .gallery .media { aspect-ratio: 4 / 3; max-height: 30rem; }
.gallery-masonry { columns: 3 14rem; column-gap: .9rem; } .gallery-masonry figure { break-inside: avoid; margin: 0 0 .9rem; }
.gallery-masonry figure:nth-child(3n+1) .media { aspect-ratio: 3 / 4; } .gallery-masonry figure:nth-child(3n+2) .media { aspect-ratio: 1; }
figcaption { margin-top: .5rem; font-size: .9rem; color: var(--muted); }

/* Termine */
.events { display: grid; gap: 1rem; }
.event { display: grid; grid-template-columns: auto 1fr; gap: 1.25rem; align-items: start; padding: 1.25rem; border-radius: var(--radius-lg); background: var(--bg); border: var(--card-border); box-shadow: var(--shadow); }
.date-badge { width: 4.5rem; text-align: center; border-radius: var(--radius); background: var(--primary); color: var(--on-primary); padding: .55rem .3rem; line-height: 1.15; }
.date-badge b { display: block; font-size: 1.6rem; font-family: var(--font-h); } .date-badge small { font-size: .75rem; text-transform: uppercase; letter-spacing: .06em; }
.meta { display: flex; flex-wrap: wrap; gap: .25rem 1rem; color: var(--muted); font-size: .95rem; margin-top: .35rem; }
.event p.desc { margin-top: .6rem; }
.events-cards { grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr)); }
.events-cards .event { grid-template-columns: 1fr; }

/* Team */
.person { text-align: center; align-items: center; }
.avatar { width: 6.5rem; height: 6.5rem; border-radius: 999px; overflow: hidden; margin-bottom: .5rem; display: grid; place-items: center; font-family: var(--font-h); font-size: 1.8rem; font-weight: 700; color: var(--on-primary); background: linear-gradient(135deg, var(--primary), var(--secondary)); }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.role { color: var(--link) !important; font-weight: 600; font-size: .95rem; }
.team-list .person { text-align: left; flex-direction: row; align-items: center; gap: 1.25rem; }
.team-list .avatar { margin: 0; flex: none; width: 4.5rem; height: 4.5rem; font-size: 1.3rem; }

/* Gigs */
.gigs { width: 100%; border-collapse: collapse; }
.gigs th { text-align: left; font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); padding: .75rem 1rem; border-bottom: 1px solid var(--line); }
.gigs td { padding: 1.1rem 1rem; border-bottom: 1px solid var(--line); vertical-align: middle; }
.gigs .when { font-family: var(--font-h); font-weight: 700; white-space: nowrap; }
.ticket { display: inline-block; padding: .4rem .9rem; border-radius: 999px; border: 1.5px solid currentColor; color: var(--link); text-decoration: none; font-weight: 600; font-size: .9rem; }
.gig-list { display: grid; gap: .75rem; }
.gig { display: grid; grid-template-columns: auto 1fr auto; gap: 1.25rem; align-items: center; padding: 1rem 1.25rem; border-radius: var(--radius-lg); border: var(--card-border); background: var(--bg); }
@media (max-width: 36rem) { .gigs thead { display: none; } .gigs td { display: block; padding: .25rem 0; border: 0; } .gigs tr { display: block; padding: 1rem 0; border-bottom: 1px solid var(--line); } .gig { grid-template-columns: 1fr; } }

/* Kontakt und Öffnungszeiten */
.contact { display: grid; gap: 2rem; }
.contact-split { grid-template-columns: 1fr; } @media (min-width: 52rem) { .contact-split { grid-template-columns: 1fr 1fr; align-items: start; } }
.contact-list { display: grid; gap: 1rem; margin: 0; padding: 0; list-style: none; }
.contact-list li { display: grid; grid-template-columns: 2.75rem 1fr; gap: 1rem; align-items: center; padding: 1rem 1.25rem; border-radius: var(--radius-lg); background: var(--bg); border: var(--card-border); }
.contact-list .k { display: block; font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); }
.contact-list .icon { width: 2.75rem; height: 2.75rem; border-radius: var(--radius); display: grid; place-items: center; background: color-mix(in srgb, var(--primary) 12%, transparent); color: var(--link); font-size: 1.1rem; }
.contact-list a { color: var(--text); font-weight: 600; text-decoration: none; } .contact-list a:hover { color: var(--link); }
.hours { width: 100%; border-collapse: collapse; max-width: 34rem; }
.hours th, .hours td { padding: .8rem 0; border-bottom: 1px solid var(--line); text-align: left; font-weight: 500; }
.hours td { text-align: right; font-variant-numeric: tabular-nums; }
.hours-compact { display: flex; flex-wrap: wrap; gap: .5rem; } .hours-compact span { padding: .45rem .9rem; border-radius: 999px; background: var(--bg); border: var(--card-border); font-size: .95rem; }
.notes { margin-top: 1rem; color: var(--muted); font-size: .95rem; }

/* Call to Action */
.cta-banner { background: var(--primary); color: var(--on-primary); text-align: center; }
.cta-banner h2 { color: inherit; } .cta-banner p { color: inherit; opacity: .88; margin: 1rem auto 0; max-width: 40rem; font-size: 1.15rem; }
.cta-banner .btn { margin-top: 2rem; background: var(--on-primary); color: var(--primary); }
.cta-card { border-radius: var(--radius-lg); padding: clamp(2.5rem, 6vw, 4.5rem); background: linear-gradient(135deg, var(--primary), var(--secondary)); color: var(--on-primary); display: grid; gap: 1.5rem; }
@media (min-width: 52rem) { .cta-card { grid-template-columns: 1fr auto; align-items: center; } }
.cta-card p { opacity: .9; margin-top: .75rem; } .cta-card .btn { background: var(--on-primary); color: var(--primary); }

/* Fußzeile */
.site-footer { background: var(--surface); border-top: 1px solid var(--line); padding-block: 3rem 2rem; font-size: .95rem; color: var(--muted); }
.footer-grid { display: grid; gap: 2rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); }
.site-footer h2 { font-size: 1rem; color: var(--text); margin-bottom: .75rem; letter-spacing: 0; }
.site-footer ul { list-style: none; margin: 0; padding: 0; display: grid; gap: .4rem; }
.site-footer a { color: var(--muted); text-decoration: none; } .site-footer a:hover { color: var(--text); }
.footer-bottom { margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; font-size: .875rem; }
.legal-text { white-space: pre-wrap; max-width: 46rem; }

/* Vorschau-Markierungen (nur im Vorschaumodus erzeugt) */
.kiw-missing { display: inline-block; font: 600 .8rem/1.4 ui-sans-serif, system-ui, sans-serif; letter-spacing: 0; text-transform: none; color: #92400e; background: #fef3c7; border: 1px dashed #d97706; border-radius: 6px; padding: .15rem .5rem; }
.kiw-review { outline: 2px dotted #d97706; outline-offset: 2px; border-radius: 3px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; scroll-behavior: auto !important; } }
`;
}
