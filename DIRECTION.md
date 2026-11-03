# DeusX Lab — Creative Direction (pre-implementation)

Status: **proposal, awaiting approval. No code written.**
Concept line: *Ideas become systems. Systems move businesses forward.*

---

## 0. What exists today

| Item | Finding |
|---|---|
| Project folder | Empty except `logo.jpg`. No Next.js app, no assets, no content, no screenshots, no case studies. Nothing to preserve or migrate. |
| `logo.jpg` | 2382×2383 JPEG. White wordmark "DeusX" (neo-grotesque, tight spacing) + four-point star icon at its top-right shoulder + "™", all baked onto a blurred multicolour field. **No transparency, no vector.** |
| Consequence | Wordmark + star must be rebuilt as clean SVG (trace, or better: you supply the original vector). The JPEG itself can only be used as a poster/fallback. |

## 1. Brand palette (sampled from `logo.jpg`)

Sampled by pixel, so approximate. Confirm against brand source if one exists.

| Role | Hex | Where in the logo |
|---|---|---|
| Cobalt | `#022BC5` | top-left |
| Cyan | `#44DEDC` | upper band |
| Cream | `#EEEAC5` | top centre, the "light" between cool and warm |
| Yellow | `#FBE254` | orb highlight |
| Amber | `#F9B11F` | bottom-left |
| Red | `#F22A1B` | bottom centre |
| Magenta | `#E62091` / `#ED38B9` | right + bottom-right |
| Pink | `#E955C3` | top-right |
| Lilac | `#F2A9DE` | orb face |
| Peach | `#FCD9A1` | warm mid transition |

Reading of the identity: it is **one continuous spectral sweep** (cobalt → cyan → cream → yellow → red → magenta → pink) with a soft spherical "aperture" at the right. It is not a purple/blue gradient. The warm half (yellow/amber/red) is the part generic tech sites never use. That is our edge.

**Neutrals (proposed, OKLCH, no pure black/white in UI):**
- Paper `oklch(96% 0.012 95)` — warm, derived from the cream.
- Ink `oklch(17% 0.01 60)` — warm near-black.
- Mid `oklch(55% 0.01 70)` for metadata.
- Pure white only inside the logo lock-up.

**Rule:** colour is *light*, not wallpaper. Most of the site is paper and ink. The spectrum appears through apertures (masks), at chapter transitions, and inside project-specific moments. Never as a decorative background behind everything.

## 2. Central visual idea — "Resolve"

The logo is an *unresolved field* of colour with one precise white mark on it. The site's whole motion language is the act of **resolving**: soft colour → hard structure.

- Chapter 1 begins as pure field (soft, blurred, spectral).
- Each chapter pulls the field further into rules, grids, edges and type.
- By *Method* the field is a drawn system. At *Partnership* it is released again, now with a purpose.

The **four-point star** is the recurring actor. It is the cursor-free progress marker, the pinned-section protagonist, the loader, and the final CTA. It morphs (point → cross → grid node → return), it never just spins.

**Signature motion primitive: the aperture.** A shape (circle from the logo's orb, or the star) that opens/closes a window onto the spectral field. Used for page transitions, project reveals, the approach visual. One primitive, reused with intent, is what makes it recognisably DeusX without the logo.

**Typography.** Wordmark is a neo-grotesque; match it. Proposal: **Host Grotesk** (variable, Google Fonts) for display + text, **Geist Mono** for metadata/indices. Display set very large, tight tracking, with *variable-weight shifts* as the kinetic device (not letter-by-letter fades). Swappable if you prefer a licensed face.

## 3. Page narrative — six chapters, one continuous scroll

One home route, one persistent fixed layer (the field + star) that **never unmounts**. Chapters are camera moves on that layer, not stacked sections.

| # | Chapter | Content | Field state | Composition & motion | Original-ness check |
|---|---|---|---|---|---|
| 1 | **Identity** | Hero. "Building what moves business forward." + supporting copy | Full spectrum, slow drift | Wordmark sits centred in the field exactly like the logo lock-up → scales to header corner while headline rises through line masks with a weight shift (light → bold). Star pulses once, then becomes scroll cue. Content is in DOM at first paint; intro is ~1.6s, non-blocking, skipped on interaction/revisit. | Honours the actual logo composition rather than a generic centred H1. |
| 2 | **Possibility** | Positioning, what DeusX does in one breath | Field cools to cobalt/cyan, widens | Oversized sentence set across the full viewport; key words are windows (aperture masks) showing the field behind. Asymmetric: text bleeds off-edge. | Type as mask, not type on gradient. |
| 3 | **Creation** | Capabilities as one interconnected system (8 disciplines) | Warms: cream → yellow → amber | **Pinned.** One diagram: the 8 disciplines are nodes on a single drawn system. Scrolling lights a discipline, draws its links to the others, and swaps the copy. Reads as "how they depend on each other", not 8 cards. | Replaces service-card grid. |
| 4 | **Work** | Project archive teaser → `/work` | Field retreats; paper dominates; each project brings its *own* colour | Horizontal storytelling: large asymmetric project plates at different scales; hover reveals title wipe, metadata, video preview. Transition into case study = aperture opens from the plate. | See §5. |
| 5 | **Method** | Understand → Architect → Design → Engineer → Integrate → Evolve | Hot: red/magenta, then resolves to ink + rules | **Pinned, single evolving visual** (see §4). | No numbered timeline. |
| 6 | **Partnership** | About (philosophy, depth) → Contact | Field returns, full strength | About: short typographic manifesto. Contact: the star expands into the aperture that fills the screen; the CTA is a sentence you complete ("We need help with…") rather than a form dumped at the footer. | Contact is the ending, not a footer. |

Transitions between chapters are driven by the persistent layer (colour shift + aperture morph), so no section "starts" with a fade-up.

## 4. The Method visual (hardest sequence)

One SVG/canvas object that is **transformed**, not replaced, across 6 stages (pinned ~6 viewports of scroll, scrubbed):

1. **Understand** — scattered points, soft blurred field (raw, unresolved).
2. **Architect** — points snap to a ruled structure; hairlines draw.
3. **Design** — surfaces fill with brand colour; typography appears in the frame.
4. **Engineer** — structure separates into layers (offset in Z with transform only).
5. **Integrate** — layers connect, nodes lock with the star as the join.
6. **Evolve** — structure loosens into a loop that exits as the star again.

Mobile: same object, scroll-scrubbed, simplified layers, no pin-jank (uses `position: sticky` over a tall container, not JS pinning).

## 5. Work archive and case studies

**Archive `/work`:**
- Editorial, not a grid. Varied plate sizes on an irregular 12-col rhythm, scroll speed offsets kept subtle (transform only).
- Two ways in: **Index** (typographic list, hover = floating image/video preview) and **Plates** (large visuals). Toggle persists.
- Filter/discovery borrowed from Pentagram's two-axis idea (discipline × sector) but with our own taxonomy: *FinTech · Backend · Business systems · Integration · Security/Audit · Cloud*.
- Each project has its own palette + type treatment, set via CSS custom properties per project; the site chrome stays DeusX.

**Case study `/work/[slug]`:** Problem → Strategy → Design → Engineering → Implementation → Verified outcome.
- Cinematic opener (aperture reveal into project colour world).
- Sticky visual panel with scroll-swapped states (screens, diagrams).
- Animated technical diagrams (architecture, data flow) as SVG draw-ons.
- Device/interface showcase using **real screenshots only**.
- Outcome section only shows **verified** numbers with a source/credit line. No invented metrics.

**Update:** five real projects now received, see §11. Remaining gaps are content details and visuals.

**Original blocker:** the folder had no real projects. Per your own rules (no fabricated stats/clients/dashboards) I will not invent any. Build ships with the full system plus clearly marked placeholder content that is obviously a placeholder, until you supply real material. See §9.

## 6. Technical architecture

```
app/
  layout.tsx                 server; fonts, tokens, <Stage/> persistent layer
  page.tsx                   server; composes chapters
  work/page.tsx              server; archive data + client <Archive/>
  work/[slug]/page.tsx       server; MDX/TS content → case study
  contact/page.tsx           direct route for the same CTA (a11y, deep links)
components/
  stage/      Stage (client, dynamic), FieldShader, Star, ApertureTransition
  chapters/   Identity, Possibility, Creation, WorkTeaser, Method, Partnership
  work/       Plate, IndexRow, Preview, CaseSection, TechDiagram
  motion/     useGsapContext, useReducedMotion, mask/split-text utils
content/work/*.mdx           typed frontmatter + sections
```

**Libraries (one job each):**
- **GSAP + ScrollTrigger**: all scroll choreography, pinned/scrubbed sequences.
- **Motion (Framer)**: component interactions, hover previews, layout/shared-element UI, `AnimatePresence`.
- **WebGL**: only the spectral field. It is a 2D fragment shader, so I propose **OGL (~10 kB)** instead of R3F + Three (~600 kB+). R3F is not justified for a flat shader plane. Dynamic-imported, with the JPEG-derived static gradient as SSR/fallback poster. *If you want real 3D objects, say so and I'll switch to R3F.*
- **Lenis**: **not included** by default. Native scroll avoids hijack and keeps touch natural. I only add it if pinned sections feel rough in testing, and only on desktop.
- **Page transitions**: View Transitions API (Next `experimental.viewTransition`) for archive → case-study shared element, with Motion fallback where unsupported. This is the one piece with real framework risk; I'll prototype it first.

**Server vs client:** all copy/content = server components. Client only for Stage, pinned chapters, archive interaction, contact sentence builder.

## 7. Performance & accessibility constraints

- Animate `transform`/`opacity`/`clip-path` only. No layout-property animation.
- Shader: DPR capped ~1.5, paused offscreen/hidden tab, resolution scaled down on low-end/battery-saver, 30 fps fallback.
- JS budget: home route first-load JS target <150 kB gz excluding lazy chunks. Hero LCP is text, not canvas.
- Images AVIF/WebP via `next/image`; video muted, `preload="none"` with poster; previews load on intent (hover/viewport).
- `prefers-reduced-motion`: no scrubbing/pinning; static gradient poster; chapters render as plain editorial layout; instant state changes.
- Semantic headings, skip link, focus-visible states, keyboard-operable archive and nav, contrast checked on every colour-on-colour pairing (spectrum yellow/cream under text needs ink, never white).
- Mobile keeps the narrative: same six chapters, same persistent layer (lower-res), Method and Creation as sticky scrubbed sequences.
- No custom cursor. Only functional cursor states if an interaction needs them.

## 8. Reference research — what was and was not actually inspected

Honest log. Time/tools limited this pass to homepage-level reads. Deeper inspection of archives, project pages and live interactions (which you asked for) is **not done** for most of these.

| Reference | Access | What I could verify | Adapt | Avoid |
|---|---|---|---|---|
| **Locomotive** | **Blocked**: HTTP 403 and Cloudflare "security verification" in the browser pane. I will not bypass bot checks. | Nothing from the live site. | Only general knowledge (large type, bold project plates); *unverified*. | n/a |
| **Active Theory** | Loads, but WebGL canvas renders **black** in the embedded browser; text extraction shows only "Toggle Audio / Work / Contact" and a numeric loader ("/12"). | Heavy preloader with a counter; minimal nav (Work, Contact, audio toggle); everything else lives in canvas. | Persistent canvas as the stage; minimal nav. | Long preloader. You asked for no forced loading, so ours is instant. |
| **Instrument** | Text read only | Nav: Work, Services, About, Careers, Latest, Contact. Work is image-led carousels with category filters (brand/marketing/product). Strategy+design+tech presented as one integrated practice. | "One integrated practice" framing; filter-led work. | Client-logo roster and award-badge strips (we have none, and fabricating is banned). |
| **Build in Amsterdam** | Text read only | Statement-led opener ("We build digital flagship stores"), two CTAs, work as a plain list of client case pages. | Confident one-line positioning; case URL structure. | Plain list for the archive. Ours needs more visual range. |
| **Hello Monday** | Text read only | Nav: Work, Services, About, Stories, Product. Cards with tagline-style titles + category tags; tags suggest filtering. | Titles written as sentences about the outcome, not just client names. | Uniform card grid. |
| **Pentagram** | Text read only | Two-axis taxonomy (15 disciplines × 18 sectors), search panel of toggle chips, "We design [discipline] for [sector]" framing, project cards with one-line description and sector tags. | Two-axis discovery; the sentence-as-navigation device (reworked for our disciplines). | Their full taxonomy (too large for our portfolio). |
| Awwwards / Godly / SiteInspire / CSSDA | **Not visited this pass.** | — | — | — |

**Limitation to close before final build:** use your Chrome (not the embedded pane) to view Locomotive and Active Theory, or send screenshots/screen recordings. I can then document their transitions and WebGL behaviour properly rather than guessing.

## 9. Open questions (answers change the build)

1. **Real projects.** Which projects, with what screenshots/video/permissions? Even 3 real ones is enough to ship. Anything unprovided stays an explicit placeholder.
2. **Logo source.** Do you have the vector (SVG/AI/PDF) of wordmark + star? If not, I trace it from the JPEG.
3. **Copy.** Are the headline/supporting copy and the 8 capability names final? Any one-line descriptions per capability and per method stage?
4. **Contact.** Destination email / form backend (Resend, etc.)? Domain, hosting target (Vercel?)?
5. **Typeface.** OK with Host Grotesk + Geist Mono, or do you own a licensed face?
6. **3D.** Spectral-field shader only (my recommendation), or do you want real 3D objects (R3F)?

## 10. Build order once approved

1. Scaffold Next.js + TS, tokens, fonts, SVG logo, persistent Stage with the field (poster + shader).
2. Hero choreography + header.
3. Method pinned visual (highest risk, built early).
4. Creation capability diagram.
5. Archive + view-transition into case study template.
6. Possibility, Partnership/Contact, reduced-motion pass, mobile pass.
7. Lighthouse/INP check, accessibility audit, screenshot review in browser.

---

## 11. Real projects received (update 1)

Sources: three live sites inspected (text + first-screen render) and two Play Store apps named. Anything below not stated as "observed" is unknown and must come from you.

| # | Project | Status | Observed | Per-project visual personality (proposal) |
|---|---|---|---|---|
| 1 | **Paringa Park View** — paringaviewpark.com.au | Live | Adelaide Hills dairy farm (farmed since 1846). Static multi-page HTML. Sections: farm tours, practices, process, partners, enquiry form with `?interest=` prefill. Lime-yellow announcement ticker, light serif display type, full-bleed sky/paddock photography. | **Pastoral / editorial.** Paper-and-sky palette, serif display, slow horizontal pan across landscape photo. Case focus: brand-led site + enquiry routing. |
| 2 | **JO Education Consultant** — joeducationconsultant.com.ng | Live | Warri (Nigeria) study-abroad advisory: UK/AU/CA/NZ pages, IELTS, PR, FAQ, WhatsApp click-to-chat. Static HTML, skip-link, responsive nav. Deep-navy overlay on a dark library photo, small blue "JO" monogram. | **Navy / institutional.** Dark ink, blue accent, destination index with coordinates as the visual motif. Case focus: trust, structure, multi-country content architecture. |
| 3 | **Hebron Hotels & Suites** — hebronhotels.com.ng | Live | Owerri hotel. **Next.js** (per `/_next/image` paths). 7 room types, gallery filters, events, membership, packages, booking bar. Black base with warm amber night exterior photography. | **Night / amber.** Near-black, warm light, italic accent words. Case focus: Next.js build, booking flow, room catalogue. |
| 4 | **TBC online** (The Beacon Centre) — `org.thebeaconcentre.app` | Play Store, published by **"DeusX Labs"**, 50+ downloads, rated 3+, updated Sep 30 2026 | Church app: on-demand video/audio sermons, live streaming, short clips, daily devotional, Community Service Groups (find/join, meeting times), giving with card payments "verified end-to-end". **Guest-first**: nothing needs an account; sign-up is name + email + short passcode (no password). Text-scaling accessibility. Data safety lists financial info shared with third parties. Store screenshots: dark green/black UI, rounded phone frames, tagline-led slides ("Your church, every day", "Every message, on demand", "Download it. Play it offline.", "Your group, in your pocket", "Never miss a Sunday"). Logo: leaf/book mark in teal + coral. | **Deep teal / black, calm devotional.** Strongest FinTech-adjacent case: payment verification, passcode auth, offline playback. Device showcase with sticky phone, state-swapping screens. |
| 5 | **Wayfarian** — `com.wayfarian.wayfarianadventures` | Play Store, developer shown as **"wayfarianteam"** (not DeusX Labs), 10+ downloads, updated Nov 1 2026 | Travel diary: journals per trip, photos, automatic or manual location pins, trip details (dates, weather, expenses), optional cloud sync. Store screenshots also show map trails, a profile card, a stats panel and a list of people, so it appears to do more than a diary (not verified). Gold-and-navy compass/pin logo. | **Map / expedition.** Warm orange + navy against cartographic detail. Animated route-drawing diagram. |

| 6 | **Airfree Geospatial** — airfree-zeta.vercel.app (+ `/admin` CMS) | Live on a Vercel preview-style URL (no custom domain seen) | Australian geospatial company site **plus a custom "Airfree CMS v2.0"**. Public site: dark navy, steel-blue accent, large serif display (Playfair-like), mono small-caps labels, hero slider (night-Earth satellite, city aerial), four-part capability strip **GIS / UAV / SAT / ENV** (Spatial Infrastructure, Photogrammetry & 3D, Remote Sensing & AI, Environmental Analytics), four photo panels, floating nav bar that turns light on scroll. CMS (screens received): company info, hero slides (per-slide photo, label, heading, body, two CTAs, reorder/remove), page photos, page content, services, projects, **drag-and-drop page builder** per page (home, about, services, contact, industries, projects, products, technology) with show/hide toggles, enquiries inbox, subscribers, **rich-text newsletter composer with "preview send → N recipients"** from the company mailbox, about, locations, footer, typography, **version history**, import / download JSON, and a **live device-framed preview** (laptop + phone) that updates as you edit. | **Survey / topographic, precise.** Navy ink, steel blue, mono coordinates and graticule lines. Best showcase of "business systems": the CMS itself. Interactive product preview: the real edit-on-left, live-preview-on-right pattern. |

Airfree notes:
- This is the strongest evidence yet for **business systems and integrations** (CMS, content model, versioning, email broadcast). Backend specifics (database, auth, mail provider) are not visible in the screens; I will not state them.
- Public hero shows the coordinates "7.3878° N, 3.8964° E · Nigeria / Oyo State" on an Australian company's site (ABN and Australia in the footer). That looks like a leftover or deliberate label; confirm with the client.
- Hero slides use hot-linked stock imagery (Unsplash URL visible in the CMS).
- The screenshots you sent include your browser tabs, bookmarks and a logged-in admin. They are fine as reference but **cannot be used as portfolio imagery**; I need clean captures (I can take them from the live site / a demo account, with your OK, never using real subscriber data: the newsletter screen shows a live subscriber count).

Your note "DeusX did everything" is recorded for both apps. TBC online's store listing independently names DeusX Labs as publisher. Wayfarian's names "wayfarianteam", so confirm DeusX's exact role there and whether crediting is OK.

Wayfarian listing oddities worth fixing for the client: rated 18+ for "Extreme Violence" (unusual for a travel diary), and it lists personal info, location and photos as shareable with third parties; the description says nothing about tracking, stats or social features although the screenshots show them.

Facts I must not claim without your confirmation: that DeusX built each site/app, the scope (design / engineering / integration), dates, outcomes. Case studies' "Verified outcome" section stays empty until you give measurable results.

Content caveats seen on the live sites (not for the portfolio, but worth fixing for the clients):
- Paringa: social icons point to `#`; hot-linked Unsplash stock imagery; hero text low-contrast over bright sky.
- JO: testimonials are marked placeholder; social links point to `#`; stock imagery hot-linked.
- Hebron: booking points to `/book` but no booking engine or payment was visible from the homepage.

### How the six fit the six chapters / work archive
- Four web projects span **four distinct moods** (pastoral light, institutional navy, night amber, survey blue). That is exactly the "different personalities" the archive needs, and it makes the DeusX chrome the constant.
- The two apps add **mobile product** to the range. Device showcase and sticky-panel treatments need real screenshots from you.
- Capabilities evidenced so far: web build, content architecture, enquiry/booking flows, Next.js, **custom CMS and newsletter system (Airfree)**, **payments and passcode auth (TBC online)**. Still **not evidenced**: FinTech beyond giving, systems integration with third-party platforms, audit/security, fractional CTO, cloud modernization. Those stay claimed only in the Creation chapter's discipline list, not in case studies, unless a project proves them.
- Airfree's CMS suggests a good Method/Creation proof point: the live-preview editor can be reproduced as an **interactive product preview** (real UI recreated from a clean capture, not a fake dashboard).

### Needed next (to begin real case studies)
1. Play Store **links** for TBC Online and Wayfarian (or package IDs).
2. For each project: what DeusX actually did, stack, dates, and any measured result.
3. Visuals: screenshots/recordings, ideally full-page and mobile. I can capture the three live sites myself, but I will ask before saving any files, and stock/hot-linked photos should be replaced with client-owned imagery for the portfolio.
4. Permission from clients to show them publicly (quick confirmation).

---

## 12. Build status (v0.1, first pass)

Built and running: `npm run dev` (port 3100 via `.claude/launch.json`), `npm run build` passes, typecheck clean.

**What exists**
- Persistent colour field (OGL shader, WebGL1, ~0.55 DPR, 30 fps cap) over a poster derived from the logo; poster is the first paint and the fallback.
- Chapters 1-6 on `/`: Identity (lockup travels into the header, masked headline), Possibility (aperture clip-path, words as windows on the spectrum), Creation (pinned, 8 disciplines + relationship matrix), Work (pinned horizontal, desktop only), Method (pinned evolving object, 6 states), Partnership (star aperture, About, contact as a sentence).
- `/work` archive (Index with pointer-following preview, Plates, discipline filter) and `/work/[slug]` for all six projects.
- Aperture page transition (`clip-path` veil in the destination's colour) between archive and case studies.
- Reduced motion: no pins, no scrub, static poster, words and stages shown plainly. Mobile keeps all six chapters; the horizontal Work track becomes a vertical stack.

**Changes from the proposal**
- No View Transitions API. The aperture veil does the same job with less framework risk.
- Hero weight-shift dropped (it animates layout); headline uses fixed light/bold contrast and masked rises.
- Lockup is the extracted white wordmark + star PNG (`public/brand/deusx-lockup.png`). Still need your vector.

**Honest gaps**
- All six plates and case-study openers use **abstract placeholder artwork**, labelled on screen. Problem, Strategy and Verified outcome are marked "Pending" on every case study.
- Contact send is disabled until `NEXT_PUBLIC_CONTACT_EMAIL` is set (UI says so). It opens a mailto; no backend yet.
- Project palettes are approximations from first-screen renders and store art.
- Not yet done: Lighthouse/INP pass, keyboard walk-through of pinned sections, real-device touch testing, Safari check, Locomotive/Active Theory research.
- Possible tuning: the live shader is more saturated than the poster; white hero text over yellow depends on the dark shade layer.
