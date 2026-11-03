/**
 * Content model. Everything here is either (a) observed on the live product / store listing,
 * (b) stated by the studio in chat, or (c) explicitly marked "pending".
 * Do not add metrics, client quotes or dates that were not supplied.
 */

export type ArtKind = "horizon" | "graticule" | "facade" | "wave" | "route" | "contour";

export type Project = {
  slug: string;
  title: string;
  client: string;
  kind: "Website" | "Website + CMS" | "Mobile app";
  tags: string[];
  tagline: string;
  /** Approximate, taken from first-screen renders / store art. Replace with brand tokens when supplied. */
  palette: { bg: string; fg: string; accent: string; accent2: string };
  art: ArtKind;
  links: { live?: string; play?: string };
  credit: { label: string; confirmed: boolean };
  observed: string[];
  design: string[];
  engineering: string[];
  /** Real captures pending. Plates render abstract placeholder artwork until these exist. */
  hasRealVisuals: boolean;
};

export const projects: Project[] = [
  {
    slug: "tbc-online",
    title: "TBC online",
    client: "The Beacon Centre",
    kind: "Mobile app",
    tags: ["Mobile", "FinTech", "Backend"],
    tagline: "A church in your pocket: sermons, live service, devotional, groups and giving.",
    palette: { bg: "#0b2b27", fg: "#e6f2ee", accent: "#2fbfa8", accent2: "#f2674f" },
    art: "wave",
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
    tagline: "A geospatial company site, and the CMS the client runs it with.",
    palette: { bg: "#0a1630", fg: "#e9eef8", accent: "#4a86c0", accent2: "#e8a44a" },
    art: "graticule",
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
    hasRealVisuals: false,
  },
  {
    slug: "hebron-hotels",
    title: "Hebron Hotels & Suites",
    client: "Hebron Hotels & Suites, Owerri",
    kind: "Website",
    tags: ["Web", "Next.js"],
    tagline: "A Next.js hotel site: seven room types, a booking bar and a filtered gallery.",
    palette: { bg: "#0e0b09", fg: "#f3ece1", accent: "#e8a24a", accent2: "#b4562c" },
    art: "facade",
    links: { live: "https://hebronhotels.com.ng/" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Seven room categories from Standard to Presidential Suite, each with size, occupancy and features.",
      "Booking bar with check-in, check-out and guests; enquire or book.",
      "Gallery filtered by Rooms, Facilities, Dining, Events and Exterior.",
      "Events, membership and package sections.",
    ],
    design: [
      "Near-black base, warm amber exterior photography, italic accent words in the headlines.",
    ],
    engineering: ["Built on Next.js with optimised images; click-to-call and enquiry paths."],
    hasRealVisuals: false,
  },
  {
    slug: "wayfarian",
    title: "Wayfarian",
    client: "wayfarianteam",
    kind: "Mobile app",
    tags: ["Mobile"],
    tagline: "A travel diary that maps where you have been.",
    palette: { bg: "#12213f", fg: "#f2ede2", accent: "#f3a21b", accent2: "#5ea0d6" },
    art: "route",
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
    tagline: "Study-abroad guidance for four countries, organised into one clear site.",
    palette: { bg: "#0b1f4a", fg: "#eaf0ff", accent: "#2f6bff", accent2: "#f0b34a" },
    art: "contour",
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
    hasRealVisuals: false,
  },
  {
    slug: "paringa-park-view",
    title: "Paringa Park View",
    client: "Paringa Park View, Adelaide Hills",
    kind: "Website",
    tags: ["Web"],
    tagline: "A sixth-generation dairy farm, with tours and enquiries online.",
    palette: { bg: "#e4eda0", fg: "#1b2410", accent: "#4c7bb0", accent2: "#a64b2a" },
    art: "horizon",
    links: { live: "https://paringaviewpark.com.au/" },
    credit: { label: "Role to be confirmed", confirmed: false },
    observed: [
      "Farm tours, practices, milk process and partner sections.",
      "Enquiry form that pre-fills the visitor's interest from the page they came from.",
      "Photo galleries and an announcement ticker.",
    ],
    design: ["Light serif display over full-bleed paddock and sky photography; lime-yellow ticker."],
    engineering: ["Static multi-page site with contextual enquiry routing."],
    hasRealVisuals: false,
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export type Capability = {
  id: string;
  name: string;
  line: string;
  /** indexes into capabilities[] that this discipline depends on or feeds */
  links: number[];
  seenIn: string[];
};

export const capabilities: Capability[] = [
  {
    id: "partnership",
    name: "End-to-end technology partnerships",
    line: "One team from first conversation to live system, accountable for the whole chain.",
    links: [1, 2, 3, 4, 5, 6, 7],
    seenIn: ["hebron-hotels"],
  },
  {
    id: "fintech",
    name: "FinTech development",
    line: "Payments, ledgers and money movement built to be verified, not assumed.",
    links: [2, 4, 5, 7],
    seenIn: ["tbc-online"],
  },
  {
    id: "backend",
    name: "Backend engineering",
    line: "The services, data and APIs that every interface quietly depends on.",
    links: [1, 3, 4, 7],
    seenIn: ["tbc-online", "airfree-geospatial"],
  },
  {
    id: "business",
    name: "Business systems",
    line: "Internal tools and workflows that replace spreadsheets and hand-offs.",
    links: [2, 4, 6],
    seenIn: ["airfree-geospatial"],
  },
  {
    id: "integration",
    name: "Systems integration",
    line: "Making the software you already run talk to each other, and to what comes next.",
    links: [1, 2, 3, 7],
    seenIn: [],
  },
  {
    id: "security",
    name: "Technology audits & cybersecurity",
    line: "An honest read of what you run, where it is exposed, and what to fix first.",
    links: [1, 2, 6, 7],
    seenIn: [],
  },
  {
    id: "cto",
    name: "Fractional CTO",
    line: "Senior technical leadership without a full-time hire.",
    links: [0, 3, 5, 7],
    seenIn: [],
  },
  {
    id: "cloud",
    name: "Cloud modernization",
    line: "Moving ageing infrastructure to something you can scale, observe and afford.",
    links: [1, 2, 4, 5, 6],
    seenIn: [],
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
