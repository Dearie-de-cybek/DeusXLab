/**
 * Content model. Everything here is either (a) observed on the live product / store listing / project repository,
 * (b) stated by the studio in chat, or (c) explicitly marked "pending".
 * Do not add metrics, client quotes or dates that were not supplied.
 */

export type ArtKind = "horizon" | "graticule" | "facade" | "wave" | "route" | "contour";
/** How a project's screenshots are composed in the editorial layout. */
export type Layout = "landscape" | "portrait" | "bleed" | "stack";
export type ShotKind = "desktop" | "phone" | "plain";
export type Shot = { id: string; src: string; kind: ShotKind; caption: string; w: number; h: number };

export type Project = {
  slug: string;
  title: string;
  client: string;
  kind: "Website" | "Website + CMS" | "Mobile app" | "Platform";
  /** Disciplines. Drive the archive's discipline filter. */
  tags: string[];
  /** Sector the product serves. Drives the archive's industry filter. */
  industry: string;
  tagline: string;
  /** What it is and who it serves. */
  overview: string;
  layout: Layout;
  /** Relevant technologies only. Leave empty when not known. */
  stack: string[];
  /** Approximate, taken from first-screen renders / store art. Replace with brand tokens when supplied. */
  palette: { bg: string; fg: string; accent: string; accent2: string };
  art: ArtKind;
  /** Real captures. The first one is the hero. Abstract artwork shows when there are none. */
  shots: Shot[];
  links: { live?: string; play?: string };
  credit: { label: string; confirmed: boolean };
  observed: string[];
  design: string[];
  engineering: string[];
  hasRealVisuals: boolean;
};

const shot = (slug: string, file: string, kind: ShotKind, caption: string): Shot => ({
  id: `${slug}-${file}`,
  src: `/work/${slug}/${file}.webp`,
  kind,
  caption,
  w: kind === "phone" ? 640 : 1440,
  h: kind === "phone" ? 1385 : 900,
});

export const projects: Project[] = [
  {
    slug: "yuwa-hair-world",
    title: "Yuwa Hair World",
    client: "Yuwa Hair World, Adelaide",
    kind: "Platform",
    tags: ["Web", "Mobile", "FinTech", "Backend", "Business systems"],
    industry: "Beauty & Wellness",
    tagline: "A braiding studio's website, booking engine, CRM and two phone apps, run as one system.",
    overview:
      "Yuwa Hair World is a hair and beauty studio in Adelaide. DeusX built the website clients book through, the CRM the studio runs from, a customer app, and a staff app. All four share one booking and payment engine.",
    layout: "stack",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "SQLite", "Stripe", "Expo", "React Native", "Resend"],
    palette: { bg: "#cd1061", fg: "#fff7f9", accent: "#ffe283", accent2: "#fc90bc" },
    art: "horizon",
    shots: [
      shot("yuwa-hair-world", "desktop-1", "desktop", "Home page"),
      shot("yuwa-hair-world", "phone-1", "phone", "Home on a phone"),
      shot("yuwa-hair-world", "desktop-2", "desktop", "Lookbook and statement"),
      shot("yuwa-hair-world", "phone-booking", "phone", "Booking: choose a service"),
      shot("yuwa-hair-world", "booking-desktop", "desktop", "Booking on desktop"),
    ],
    links: {},
    credit: { label: "Designed and engineered by DeusX", confirmed: true },
    observed: [
      "Public website: story, services, lookbook, the app, journal and contact, with a pink editorial design system.",
      "Three-step online booking: service, date and time, then details and payment.",
      "Studio CRM at /admin: today, calendar, bookings, clients, payments, team and hours, website and app content, photos and messages.",
      "Customer phone app (Expo, React Native) that books through the same API, with saved looks, visits and local reminders.",
      "Staff phone app for the owner and stylists: diary, phone and walk-in bookings, takings, and payment by QR code or link.",
    ],
    design: [
      "One pink system across website and apps: Fraunces for display, League Gothic for shouted headings, rounded colour-coded tiles.",
      "App designed as photo-rich bento and pin grids inside a fixed frame that always says where you are and what to do next.",
      "The staff app uses a dark header so staff can tell it apart from the customer app.",
    ],
    engineering: [
      "A time is offered only when a stylist who does that service is working and free.",
      "Clients pay the booking fee or, if switched on, the full price, through Stripe Checkout.",
      "Cancellation rules are enforced in code: enough notice refunds everything paid online; later or no-show keeps only the fee. Each booking keeps the fee and rules it was made under.",
      "Owner and stylist roles are enforced by the server: stylists see their own diary and clients and cannot refund or see takings.",
      "Studio staff edit words, photos, services, prices and terms in the CRM; changes reach the website at once and the apps the next time they open.",
      "Uploaded photos are resized and have location data removed. Client details can be erased on request.",
    ],
    hasRealVisuals: true,
  },
  {
    slug: "tbc-online",
    title: "TBC online",
    client: "The Beacon Centre",
    kind: "Mobile app",
    tags: ["Mobile", "FinTech", "Backend"],
    industry: "Faith & Community",
    tagline: "A church in your pocket: sermons, live service, devotional, groups and giving.",
    overview:
      "The Beacon Centre's church app. Members watch and listen on demand, join the live service, read the daily devotional, find a group and give, without needing an account. Published on Google Play by DeusX Labs.",
    layout: "portrait",
    stack: [],
    palette: { bg: "#0b2b27", fg: "#e6f2ee", accent: "#2fbfa8", accent2: "#f2674f" },
    art: "wave",
    shots: [],
    links: { play: "https://play.google.com/store/apps/details?id=org.thebeaconcentre.app" },
    credit: { label: "Published on Google Play by DeusX Labs", confirmed: true },
    observed: [
      "On-demand video sermons and audio messages, live service streaming and short clips.",
      "Daily devotional with a verse and reflection; save content and resume where you left off.",
      "Community Service Groups: find and join a group, see meeting times.",
      "Giving by card, with payments verified end to end.",
      "Guest-first: nothing needs an account. Sign-up is a name, email and a short passcode, no password.",
      "Text-scaling accessibility support on phones from compact Android to the largest iPhone.",
    ],
    design: [
      "Dark teal and black interface with tagline-led store slides.",
      "Designed so a visitor can browse, watch and read without ever creating an account.",
    ],
    engineering: [
      "Card payment flow with verification before a gift is recorded.",
      "Passcode-based sign-in in place of passwords.",
      "Offline download and playback of messages.",
    ],
    hasRealVisuals: false,
  },
  {
    slug: "airfree-geospatial",
    title: "Airfree Geospatial",
    client: "Airfree Geospatial",
    kind: "Website + CMS",
    tags: ["Web", "Business systems", "Backend"],
    industry: "Geospatial",
    tagline: "A geospatial company site, and the CMS the client runs it with.",
    overview:
      "Airfree Geospatial is an Australian geospatial company. The project pairs its public website with a custom CMS, so the client edits pages, services, projects and the newsletter without a developer.",
    layout: "landscape",
    stack: [],
    palette: { bg: "#0a1630", fg: "#e9eef8", accent: "#4a86c0", accent2: "#e8a44a" },
    art: "graticule",
    shots: [shot("airfree-geospatial", "desktop-1", "desktop", "Public site hero"), shot("airfree-geospatial", "phone-1", "phone", "On a phone")],
    links: { live: "https://airfree-zeta.vercel.app" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Public site with hero slider, four-part capability strip (GIS, UAV, SAT, ENV) and photo panels.",
      "Custom CMS: hero slides, page content, services, projects, enquiries, subscribers, locations, footer, typography.",
      "Drag-and-drop page builder per page with show/hide toggles.",
      "Newsletter composer with rich text and a preview-send step.",
      "Version history, JSON import and export, live device-framed preview beside the editor.",
    ],
    design: [
      "Navy and steel blue, serif display against mono small-caps labels, coordinates as a motif.",
      "Editor on the left, live laptop and phone preview on the right.",
    ],
    engineering: [
      "Content model editable without a developer, with versioning.",
      "Subscriber management and email broadcast from the company mailbox.",
    ],
    hasRealVisuals: true,
  },
  {
    slug: "hebron-hotels",
    title: "Hebron Hotels & Suites",
    client: "Hebron Hotels & Suites, Owerri",
    kind: "Website",
    tags: ["Web", "Next.js"],
    industry: "Hospitality",
    tagline: "A Next.js hotel site: seven room types, a booking bar and a filtered gallery.",
    overview: "A hotel in Owerri, Nigeria, with seven room categories, a booking bar and a filtered gallery, built on Next.js.",
    layout: "bleed",
    stack: ["Next.js"],
    palette: { bg: "#0e0b09", fg: "#f3ece1", accent: "#e8a24a", accent2: "#b4562c" },
    art: "facade",
    shots: [shot("hebron-hotels", "desktop-1", "desktop", "Hero with booking bar"), shot("hebron-hotels", "desktop-2", "desktop", "Our story"), shot("hebron-hotels", "phone-1", "phone", "On a phone")],
    links: { live: "https://hebronhotels.com.ng/" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Seven room categories from Standard to Presidential Suite, each with size, occupancy and features.",
      "Booking bar with check-in, check-out and guests; enquire or book.",
      "Gallery filtered by Rooms, Facilities, Dining, Events and Exterior.",
      "Events, membership and package sections.",
    ],
    design: ["Near-black base, warm amber exterior photography, italic accent words in the headlines."],
    engineering: ["Built on Next.js with optimised images; click-to-call and enquiry paths."],
    hasRealVisuals: true,
  },
  {
    slug: "wayfarian",
    title: "Wayfarian",
    client: "wayfarianteam",
    kind: "Mobile app",
    tags: ["Mobile"],
    industry: "Travel",
    tagline: "A travel diary that maps where you have been.",
    overview: "A travel diary app. Travellers keep a journal per trip, attach photos, pin places on a map and keep trip details such as dates, weather and expenses.",
    layout: "portrait",
    stack: [],
    palette: { bg: "#12213f", fg: "#f2ede2", accent: "#f3a21b", accent2: "#5ea0d6" },
    art: "route",
    shots: [],
    links: { play: "https://play.google.com/store/apps/details?id=com.wayfarian.wayfarianadventures" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Journals per trip with photos, daily entries and personal reflections.",
      "Automatic or manual location pins mapped across a trip.",
      "Trip details such as dates, weather and expenses.",
      "Optional cloud sync across devices.",
    ],
    design: ["Gold-and-navy compass mark; map-led screens with a clean, distraction-free layout."],
    engineering: ["Location capture, media attachments and optional cloud sync."],
    hasRealVisuals: false,
  },
  {
    slug: "jo-education-consultant",
    title: "JO Education Consultant",
    client: "JO Education Consultant, Warri",
    kind: "Website",
    tags: ["Web"],
    industry: "Education",
    tagline: "Study-abroad guidance for four countries, organised into one clear site.",
    overview: "A study-abroad and migration advisory in Warri, Nigeria. The site guides people to the UK, Australia, Canada and New Zealand and gets them into a consultation.",
    layout: "landscape",
    stack: ["Static HTML"],
    palette: { bg: "#0b1f4a", fg: "#eaf0ff", accent: "#2f6bff", accent2: "#f0b34a" },
    art: "contour",
    shots: [shot("jo-education-consultant", "desktop-1", "desktop", "Home page"), shot("jo-education-consultant", "phone-1", "phone", "On a phone")],
    links: { live: "https://joeducationconsultant.com.ng/" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Destination pages for the UK, Australia, Canada and New Zealand.",
      "Eight services including admissions, visa guidance, IELTS preparation and permanent residency.",
      "Eleven-question FAQ linking to official government sources.",
      "WhatsApp click-to-chat and a consultation enquiry path.",
    ],
    design: ["Deep navy over a dark library photograph; destinations indexed with coordinates."],
    engineering: ["Multi-page static site with skip link, responsive navigation and anchor routing."],
    hasRealVisuals: true,
  },
  {
    slug: "paringa-park-view",
    title: "Paringa Park View",
    client: "Paringa Park View, Adelaide Hills",
    kind: "Website",
    tags: ["Web"],
    industry: "Agriculture",
    tagline: "A sixth-generation dairy farm, with tours and enquiries online.",
    overview: "A dairy farm in the Adelaide Hills, farmed since 1846. The site presents the milk, the practice and farm tours, and routes enquiries from the page a visitor came from.",
    layout: "bleed",
    stack: ["Static HTML"],
    palette: { bg: "#e4eda0", fg: "#1b2410", accent: "#4c7bb0", accent2: "#a64b2a" },
    art: "horizon",
    shots: [shot("paringa-park-view", "desktop-1", "desktop", "Home page"), shot("paringa-park-view", "phone-1", "phone", "On a phone")],
    links: { live: "https://paringaviewpark.com.au/" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Farm tours, practices, milk process and partner sections.",
      "Enquiry form that pre-fills the visitor's interest from the page they came from.",
      "Photo galleries and an announcement ticker.",
    ],
    design: ["Light serif display over full-bleed paddock and sky photography; lime-yellow ticker."],
    engineering: ["Static multi-page site with contextual enquiry routing."],
    hasRealVisuals: true,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export type Capability = {
  id: string;
  name: string;
  /** Label for tight places: the home rail and the footer. */
  short: string;
  covers: string[];
  line: string;
  /** Its stop on the logo's spectrum, and the text colour that reads on it. */
  color: string;
  ink: string;
};

export const capabilities: Capability[] = [
  {
    id: "transformation",
    name: "Digital Transformation & Enterprise Systems",
    short: "Enterprise systems",
    covers: ["Digital transformation", "Business systems", "Custom software", "Systems integration"],
    line: "Re-architecting legacy operations, unifying disconnected tools, and building bespoke operational software around how a business actually runs.",
    color: "#022bc5",
    ink: "#f4f0e6",
  },
  {
    id: "ai",
    name: "Applied AI, Agents & Intelligent Automation",
    short: "Applied AI & automation",
    covers: ["AI/ML engineering", "Business automation", "Workflow agents", "RAG/data pipelines"],
    line: "Turning repetitive operations, internal knowledge bases, and decision loops into reliable automated workflows and custom AI systems.",
    color: "#44dedc",
    ink: "#14110f",
  },
  {
    id: "creative",
    name: "AI-Powered Creative & Ad Production",
    short: "Creative & ad production",
    covers: ["AI advertisements", "Motion/visual assets", "Campaign generation"],
    line: "High-velocity ad creative, visual campaigns, and automated content pipelines engineered for rapid testing and brand consistency.",
    color: "#eeeac5",
    ink: "#14110f",
  },
  {
    id: "robotics",
    name: "Robotics, Edge & Embedded Systems",
    short: "Robotics & edge",
    covers: ["Robotics", "Hardware-software integration", "On-device/edge intelligence"],
    line: "Smart hardware prototypes, sensor-driven automation, and low-latency edge deployments running outside the cloud.",
    color: "#fbe254",
    ink: "#14110f",
  },
  {
    id: "infrastructure",
    name: "Cloud, Server & Infrastructure Operations",
    short: "Cloud & infrastructure",
    covers: ["Server management & optimization", "Cloud modernization", "Linux/VPS environments", "Cost/throughput tuning"],
    line: "Hardening, tuning, and running resilient cloud and bare-metal/VPS environments for high uptime, speed, and predictable spend.",
    color: "#f9b11f",
    ink: "#14110f",
  },
  {
    id: "compute",
    name: "High-Performance & Low-Level Compute Optimization",
    short: "Compute optimization",
    covers: ["Kernel/HPC optimization", "Custom GPU/CPU dispatch", "Quantization/runtime acceleration"],
    line: "Squeezing maximum throughput and lower latency out of compute hardware when standard off-the-shelf setups hit a wall.",
    color: "#f22a1b",
    ink: "#14110f",
  },
  {
    id: "fintech",
    name: "FinTech & Transaction Architecture",
    short: "FinTech architecture",
    covers: ["FinTech development", "Payment/ledger flows", "High-integrity financial systems"],
    line: "Building dependable financial products, automated settlement/routing logic, and fault-tolerant transaction pipelines.",
    color: "#e62091",
    ink: "#14110f",
  },
  {
    id: "advisory",
    name: "Technical Advisory, Security & Architecture Audits",
    short: "Advisory & audits",
    covers: ["Fractional CTO", "Technology audits", "Cybersecurity"],
    line: "Executive-level architecture direction, code/infrastructure risk reviews, security hardening, and roadmap alignment without hiring full-time leadership yet.",
    color: "#e955c3",
    ink: "#14110f",
  },
];

export const method = [
  { n: "01", name: "Understand", line: "Listen first. Map the business, the people, and what actually has to change." },
  { n: "02", name: "Architect", line: "Decide the structure before any screen: data, boundaries, risks." },
  { n: "03", name: "Design", line: "Give the structure a face people can use without instructions." },
  { n: "04", name: "Engineer", line: "Build in layers that can be tested, replaced and reasoned about." },
  { n: "05", name: "Integrate", line: "Connect it to the systems, payments and people it has to work with." },
  { n: "06", name: "Evolve", line: "Measure, learn and keep the system moving after launch." },
];
