// Everything on the front page that is not a project.
// Text inside [brackets] is still to confirm.
// To add a picture: put the file in public/images/ and set the image field, e.g. "/images/portrait.jpg".

export type AwayItem = { kind: "photo" | "clip"; src: string; poster?: string; caption?: string; sound?: boolean };
export type AwayGroup = { id: string; title: string; caption: string; tags: string[]; wanted: string[]; items: AwayItem[] };

export type PlaceNode = { name: string; line: string; lat: number; lon: number; photo?: string };
export type Sponsor = { name: string; line: string; where: string; lat: number; lon: number };
export type PlaceHub = { id: string; name: string; country: string; lat: number; lon: number; tz: string; line: string; nodes: PlaceNode[]; route?: false; heart?: boolean; side?: "left" | "right" };

export const site = {
  name: "Helios Estevez Orozco",
  shortName: "Helios Estevez",
  draft: true, // true highlights [brackets]; set to false at launch
  draftBar: false, // the "DRAFT" strip above the menu (off: it made the first screen look unfinished)
  description:
    "Portfolio of Helios Estevez Orozco: final-year industrial engineering student at TECNUN and Head of High Voltage at Tecnun eRacing.",

  // The slideshow at the top of the front page, in this order. Each entry names a project that has a 3D model.
  // ms: how long the slide stays. moving: the model opens and closes on its own. distance: camera distance in the slot.
  // To add the accumulator or the battery packs: give their project a model3d (a .glb in public/models/) and add a line here.
  showcase: [
    { project: "ter26-cells-board", kicker: "Designed by me · TeR26", title: "Cells board", distance: 0.78, moving: false, ms: 8000 },
    { project: "composite-container", kicker: "Designed by me · TeR27", title: "25 mm press tooling", distance: 0.8, moving: true, ms: 10000 },
    { project: "discharge-board", kicker: "With Miguel Oroz · TeR26", title: "Discharge board", distance: 1.2, moving: false, ms: 8000 },
  ] as { project: string; kicker: string; title: string; distance?: number; moving?: boolean; ms: number }[],

  // The site's sections, in menu order. Each one is a page (app/<id>/page.tsx) and a numbered block on the front page.
  // say: the large line under the page title; **words** are emphasised. Leave it empty to show no line.
  // The Projects line is written by its page, from the number of projects.
  sections: [
    { id: "projects", n: "01", title: "Projects", href: "/projects/", say: "" },
    { id: "experience", n: "02", title: "Experience", href: "/experience/", say: "**Head of High Voltage** at Tecnun eRacing, with internships at ABB, Estévez and SITE Plásticos." },
    { id: "about", n: "03", title: "About", href: "/about/", say: "I want to grow from engineering into **management and people leadership**." },
  ] as { id: "projects" | "experience" | "about"; n: string; title: string; href: string; say: string }[],

  hero: {
    // Your portrait, beside your name on the first screen. Upright (4:5), face and shoulders, plain background.
    // Put the file in public/images/ and set it here, e.g. "/images/portrait.jpg". Until then the slot shows its hint.
    image: null as string | null,
    imageHint: "Your portrait · upright 4:5",
    intro:
      "I'm a final-year industrial engineering student at TECNUN and **Head of High Voltage** at Tecnun eRacing, where I lead the **9 people behind the electric powertrain** of a Formula Student car. Welcome to my portfolio!",
  },

  about: {
    subtitle: "My path in engineering",
    image: null as string | null,
    imageHint: "Tall photo: you in the workshop",
    paragraphs: [
      "I'm a final-year industrial engineering student at TECNUN – Universidad de Navarra in San Sebastián, graduating in May 2027. I'm a Spanish citizen, based in Guadalajara (Mexico) and in San Sebastián during the academic year.",
      "At Tecnun eRacing I went, across three cars, from building boards and harnesses to defending a powertrain before judges and **owning a new accumulator** from cell selection to manufacturing.",
    ],
    // Three quick facts for the About block on the front page (the same facts as the text above and Education).
    facts: [
      { k: "Degree", v: "Industrial Technologies Engineering, TECNUN · May 2027" },
      { k: "Based in", v: "Guadalajara (Mexico) and San Sebastián" },
    ],
    // One entry per language. note is optional and shows small under the level.
    languages: [
      { name: "Spanish", level: "Native" },
      { name: "English", level: "Bilingual" },
      { name: "French", level: "Full professional", note: "10 years of French-curriculum schooling" },
    ] as { name: string; level: string; note?: string }[],
  },

  experience: {
    images: [
      { image: null as string | null, hint: "Tall photo: you at a competition" },
      { image: null as string | null, hint: "Tall photo: building the accumulator" },
    ],
    entries: [
      {
        id: "head-of-high-voltage", group: "Tecnun eRacing",
        title: "Head of High Voltage",
        org: "Tecnun eRacing · Formula Student electric, car 114",
        dates: "September 2025 to present",
        text: "I **founded the High Voltage department** by merging the Tractive System sub-team with the accumulator mechanics area, and I lead its 9 members within a team of about 70. We design, build and test the electric powertrain for international competitions.",
        points: [
          "Directing the design, manufacture and testing of a **600 V-class, 128-cell, 80 kW powertrain**: battery pack, wire harness, power distribution and power electronics, built with additive, composite and metal manufacturing.",
          "Selected the 2027 battery cell from a catalogue of **63 models**, using current profiles from three competition endurance logs.",
          "Run a €70,000–75,000 department budget within a €300,000+ team budget, and **secured about €25,000** of in-kind hardware and materials from partners including Tesla, Melasta, Eaton, ABB, 3M, CIDETEC, JBC and Herga.",
          "Co-led with team management the TeR26 carry-over strategy (reused cells, inverters and battery container), which **freed about €40,000** to pre-fund the 2027 inverters and cells.",
          "**Defended the tractive-system design** in English before industry judges at Formula Student Germany and Czech Republic 2026.",
          "Onboard new members with individual starter projects (GitHub, KiCad, Creo, Ansys, SuperSlicer), and run the department on weekly meetings, a shared task board and a tracker of 20+ suppliers and sponsors.",
        ],
      },
      {
        id: "tractive-system", group: "Tecnun eRacing",
        title: "Tractive System & Low Voltage member",
        org: "Tecnun eRacing",
        dates: "September 2024 to August 2025",
        text: "My first season, on the TeR25: the car that finished Endurance at Formula Student Germany and Austria and placed 9th of 37 at Formula Student Spain 2025.",
        points: [
          "Designed and produced the BMS auxiliary measurement boards in KiCad, each reading 24 cell voltages and 8 temperatures.",
          "Implemented a PID controller for the battery pack's active cooling in STM32CubeIDE.",
          "Designed, sourced and assembled the car's complete wire harness.",
        ],
      },
      {
        id: "abb", group: "Internships",
        title: "Manufacturing & Quality Control Intern",
        org: "ABB STOTZ-KONTAKT, Heidelberg (Germany)",
        dates: "August 2024",
        text: "At ABB's lead plant for miniature circuit breakers, which produces nearly 200,000 units a day.",
        points: [
          "Performed quality-control tests on the production lines: cold adjustment (Kaltjustage), hot adjustment (Warmjustage) and post-production inspection.",
          "Analysed production data with pivot charts, and slow-motion footage of short-circuit tests frame by frame.",
        ],
      },
      {
        id: "estevez", group: "Internships",
        title: "Production Staff Intern",
        org: "Estévez, Guadalajara (Mexico) · family-owned appliance and electrical-products manufacturer",
        dates: "February to November 2020",
        text: "I supported assembly on the factory floor while direct labour was cut by COVID-19 measures, and learned inventory management across its SKUs and product families.",
      },
      {
        id: "site-plasticos", group: "Internships",
        title: "Quality Control & Production Intern",
        org: "SITE Plásticos S.A. de C.V. (Grupo IRM), Guadalajara (Mexico)",
        dates: "June to July 2019",
        text: "I shadowed the production and quality-control managers across blow moulding, injection moulding, thermoforming and extrusion lines, documented the root causes of defects, and compiled production data in Excel for an industry report.",
      },
      {
        id: "investment-club", group: "Clubs",
        title: "Member",
        org: "Tecnun Investment Club",
        dates: "6 months",
        text: "",
      },
    ],
  },

  // Service: volunteering, shown on the About page. One card per cause.
  // say = the large line; text = a short second line; numbers = up to three figures;
  // media = the pictures beside it (a clip with sound: true plays with controls).
  service: {
    title: "Service",
    items: [
      {
        id: "atece",
        name: "ATECE Gipuzkoa",
        org: "Acquired Brain Injury Association",
        role: "Volunteer and Event Co-organiser",
        dates: "January to April 2024",
        say: "With a 22-person volunteer team, I co-organised the association's **first charity sandcastle competition** at La Concha beach.",
        text: "Concurso de Castillos de Arena, 20 April 2024. I also accompanied residents on community walks and activities.",
        numbers: [
          { value: "100", label: "beach plots filled" },
          { value: "€2,670", label: "raised" },
          { value: "22", label: "volunteers" },
        ],
        // Event photos (20 April 2024). Chosen so that no child's face is recognisable.
        media: [
          { src: "/videos/atece/co-leads.mp4", poster: "/videos/atece/co-leads.jpg", alt: "The three co-leads at the prize-giving table", sound: true },
          { src: "/images/atece/la-concha-from-above.jpg", alt: "The sandcastle competition spread across La Concha beach" },
          { src: "/images/atece/staff-at-trophy-table.jpg", alt: "Helios with fellow volunteers at the trophy table" },
          { src: "/images/atece/sandcastle.jpg", alt: "A finished sandcastle in its beach plot" },
          { src: "/images/atece/plot-from-above.jpg", alt: "A stepped pyramid built in plot 22" },
          { src: "/images/atece/sand-sculpture.jpg", alt: "A sand sculpture of a reclining figure" },
          { src: "/images/atece/solidarity-tickets.jpg", alt: "The event's numbered solidarity tickets" },
        ] as { src: string; poster?: string; alt: string; sound?: boolean }[],
      },
    ],
  },

  education: {
    image: null as string | null,
    imageHint: "Wide photo: the team at a competition, or campus",
    entries: [
      {
        title: "TECNUN – Universidad de Navarra",
        lines: ["Bachelor's in Industrial Technologies Engineering", "4 years, 240 ECTS, EUR-ACE accredited", "San Sebastián · expected May 2027"],
        text: "My team's course project ranked 1st of 32 in Kinematics and Dynamics of Machinery. Selected courses: Data Analysis (8.4), Making and Hacking (8.2), Electronic Technology (8.1), Measurement and Instrumentation Systems (7.7), Heat Transfer (7.5), Strength of Materials (7.5), on a 0–10 scale.",
      },
      {
        title: "St. Michaels University School",
        lines: ["High School Diploma", "Victoria, BC, Canada · September 2021 to July 2023"],
        text: "Outstanding Contribution awards in AP Physics 1, Chemistry 11 and Life Science 11. Outdoor Council member in Grades 11 and 12.",
      },
      {
        title: "Lycée Français de Guadalajara",
        lines: ["Colegio Franco Mexicano de Guadalajara", "Guadalajara, Mexico · Grades 1 to 10 · 2011 to 2021"],
        text: "French-curriculum schooling in French and Spanish, in the selective Section Européenne.",
      },
    ],
  },

  // Set show to false to hide this section (Colin's site has no equivalent).
  results: {
    show: true,
    summary: "5 international Formula Student competitions in 2 seasons.",
    // A different focus (Helios, 16 Dec): lead with the achievement, keep the overall rank as a small line.
    // big = the headline (a place or a short phrase), what = what it was for, line = overall rank ("29th of 52"), tags = short extra wins shown above the rank (endurance from the FS World Ranking page), entry = how hard it was to get in.
    rows: [
      { event: "FS Czech Republic", year: "2026", feature: true, big: "Best Spanish team", what: "1st of the 4 Spanish teams", line: "29th of 52", entry: "112 more teams were left on the waitlist" },
      { event: "FS Germany", year: "2026", big: "80/239", what: "One of 80 places", entry: "239 electric teams sat the entry quiz", tags: ["Endurance finished"], line: "44th of 80" },
      { event: "FS Spain", year: "2025", big: "3rd", what: "Cost & Manufacturing", line: "9th of 37" },
      { event: "FS Austria", year: "2025", big: "4th", what: "Business Plan", tags: ["Endurance finished"], line: "27th of 40" },
      { event: "FS Germany", year: "2025", big: "14th", what: "Efficiency", tags: ["★ 2nd of 4 Spanish teams", "Endurance finished"], line: "40th of 84" },
    ],
    sourceLabel: "FS World Ranking",
    sourceUrl: "https://www.formulastudent.de/teams/fse/details/tid/391",
    sourceChecked: "checked 20 Nov 2026",
    // Entry figures: FSG26 registration quiz results (formulastudent.de) and FS Czech registered teams 2026 (fsczech.cz), checked 16 Dec 2026.
    entryNote: "Entry figures: formulastudent.de and fsczech.cz, checked 16 Dec 2026.",
  },

  // "On my shelf": click a book to pull it out. Books and titles as Helios gave them (English titles).
  // line is optional: his own one-line thought on the book, in his words. Empty lines are hidden.
  // spine is an optional shorter title for the narrow spine. year = first published.
  // cover (optional): an image URL for the real cover. Helios preferred the drawn covers (2026-12-15), so none are set.
  shelf: [
    { title: "The Three-Body Problem trilogy", spine: "Three-Body Problem", author: "Cixin Liu", year: "2008–2010", line: "My favourite.", color: "#13222e" },
    { title: "Sapiens", author: "Yuval Noah Harari", year: "2011", line: "", color: "#2f6f73" },
    { title: "1984", author: "George Orwell", year: "1949", line: "", color: "#9b3b2f" },
    { title: "The Unbearable Lightness of Being", spine: "Unbearable Lightness", author: "Milan Kundera", year: "1984", line: "", color: "#566772" },
    { title: "Man's Search for Meaning", author: "Viktor E. Frankl", year: "1946", line: "", color: "#8a5300" },
    { title: "The Goal", author: "Eliyahu M. Goldratt", year: "1984", line: "", color: "#1d4f91" },
    { title: "Slaughterhouse-Five", author: "Kurt Vonnegut", year: "1969", line: "", color: "#6b4a6e" },
  ] as { title: string; spine?: string; author: string; year: string | null; line: string; color: string; cover?: string }[],

  // "Away from the desk": tags on the left, photo and video tiles on the right.
  // The map on the front page. Hubs are joined by the route in this order; each hub opens into its own points.
  // Every point sits where it really is (lat/lon); tz is the local time shown on the map.
  // Facts from the context brief and Helios's own messages; [brackets] = still to confirm.
  places: {
    title: "Where I've lived and worked",
    items: [
      { id: "gdl", name: "Guadalajara", country: "Mexico", lat: 20.6767, lon: -103.3475, tz: "America/Mexico_City", line: "Where I grew up",
        nodes: [
          { name: "Lycée Français", lat: 20.7099, lon: -103.452, line: "Grades 1–10, Section Européenne" },
          { name: "SITE Plásticos", lat: 20.6616, lon: -103.3337, line: "Internship, 2019. Where I decided to be an engineer" },
          { name: "Estévez", lat: 20.6671, lon: -103.3744, line: "Production intern, 2020" },
        ] },
      { id: "vic", name: "Victoria", country: "Canada", lat: 48.4284, lon: -123.3656, tz: "America/Vancouver", line: "St. Michaels University School",
        nodes: [
          { name: "SMUS", lat: 48.452, lon: -123.3284, line: "Grades 11–12. Engineering Club head, Sailing Team, Rugby, Outdoor Council" },
          { name: "Oak Bay Marina", lat: 48.4246, lon: -123.3022, line: "Senior Sailing Team. SMUS won: Vancouver Island Sailing League, High School Champions", photo: "/images/away/sailing-regatta-trophy.jpg" },
          { name: "Tofino", line: "Surf trip, 1 week, Outdoor Council", lat: 49.15, lon: -125.91 },
          { name: "Mount Elma", lat: 49.73, lon: -125.3, line: "Snow hike, 1 week, Outdoor Council" },
          { name: "Whistler", lat: 50.1163, lon: -122.9574, line: "Skiing with school and friends, about 10 weekends: my longest ski season" },
        ] },
      { id: "ss", name: "San Sebastián", country: "Spain", lat: 43.3183, lon: -1.9812, tz: "Europe/Madrid", line: "University and the race team", side: "right",
        nodes: [
          { name: "Tecnun", lat: 43.3047, lon: -2.0099, line: "Industrial Technologies Engineering, graduating May 2027" },
          { name: "Tecnun eRacing", lat: 43.3062, lon: -2.0128, line: "Head of High Voltage" },
          { name: "La Concha", lat: 43.3176, lon: -1.987, line: "Sand-castle contest for ATECE, co-organiser, 2024" },
        ] },
      { id: "bierzo", name: "Valtuille de Abajo", country: "Spain", lat: 42.5942, lon: -6.7641, tz: "Europe/Madrid", line: "Every summer. The place that has my heart", route: false, heart: true, side: "left",
        nodes: [
          { name: "Bodega Estévez", lat: 42.597, lon: -6.7653, line: "[one line about the bodega]" },
        ] },
      { id: "de", name: "Heidelberg · Hockenheim", country: "Germany", lat: 49.4094, lon: 8.6937, tz: "Europe/Berlin", line: "Internship and Formula Student Germany",
        nodes: [
          { name: "ABB Stotz-Kontakt", line: "Intern, Heidelberg, 2024", lat: 49.4022, lon: 8.6408 },
          { name: "Hockenheimring", line: "Formula Student Germany, 2025 and 2026", lat: 49.3278, lon: 8.5655 },
        ] },
      { id: "most", name: "Most", country: "Czech Republic", lat: 50.5033, lon: 13.6361, tz: "Europe/Prague", line: "Formula Student Czech Republic", side: "right",
        nodes: [
          { name: "Autodrom Most", line: "Formula Student Czech Republic, 2026", lat: 50.5194, lon: 13.6084 },
        ] },
    ] as PlaceHub[],
  },

  // The "Sponsors" layer of the map: hidden until the visitor presses "Sponsors".
  // Plain names only, no logos. Pins sit at the company's site (city level); [brackets] = still to confirm with Helios.
  sponsors: {
    title: "Sponsors I secured",
    kicker: "Sponsor of Tecnun eRacing",
    // Sum of the deals with a known value: Batemo €45,000 + CIDETEC €15,000 + Eaton ≈ €2,000 + ABB €2,000 + Estévez €2,000
    // + Melasta ≈ US$2,215 (≈ €1,900). Herga, Tesla, 3M and JBC are not counted (no figure yet).
    total: "≈ €68,000 in total",
    items: [
      { name: "Melasta", where: "Shenzhen, China", lat: 22.5431, lon: 114.0579, line: "Accumulator cells: a 20 % sponsorship discount (US$2,014.50 off the US$10,072.50 order) plus 3 free spare cells (about US$200), and a 20C / 3 s peak confirmed in writing" },
      { name: "Eaton", where: "[Dublin, Ireland]", lat: 53.3498, lon: -6.2603, line: "4 main HV fuses free, shipping included: 2 EVKR25-90 and 2 EVKR25-100, sized with Eaton's engineers for our 557 V pack (about €500 each, ≈ €2,000)" },
      { name: "CIDETEC", where: "Donostia / San Sebastián, Spain", lat: 43.2745, lon: -2.0365, line: "A €15,000 package: 16 hours of specialist advice on pack sizing, E/E and BMS, thermal and mechanical design (€3,000), and 10 days of vibration, shock and electro-thermal testing, still to come (€12,000). Plus a laser-welding trial on our mock-up pack, November 2026" },
      { name: "Herga", where: "[Gipuzkoa, Spain]", lat: 43.2, lon: -2.2, line: "Cu-ETP copper busbars for the accumulator" },
      { name: "Batemo", where: "Karlsruhe, Germany", lat: 49.0069, lon: 8.4037, line: "A €45,000 simulation bundle at no cost: a one-year cell model of the Molicel P50B, the Batemo runtime with three add-ons, and the cell's full test data. Agreement signed June 2026" },
      { name: "ABB", where: "[Zürich, Switzerland]", lat: 47.4116, lon: 8.5446, line: "€2,000 sponsorship" },
      { name: "Tesla", where: "United States", lat: 30.2672, lon: -97.7431, line: "A Texas Instruments BMS development kit (BQ796xx battery-monitor ICs) for the 2026 season, through Tesla's Formula Student sponsorship" },
      { name: "3M", where: "Madrid, Spain (3M España)", lat: 40.4505, lon: -3.6466, line: "[what 3M gave the team]" },
      { name: "JBC", where: "Sant Esteve Sesrovires, Spain", lat: 41.4936, lon: 1.8722, line: "[what JBC gave the team]" },
      { name: "Estévez", where: "Guadalajara, Mexico", lat: 20.6671, lon: -103.3744, line: "€2,000 sponsorship" },
    ] as Sponsor[],
  },

  // "Away from the desk": the strip on the front page, and the /away/ page you step into from it.
  // Each group is one hobby. Put files in public/images/away/ and public/videos/away/ and list them in `items`:
  //   { kind: "photo", src: "/images/away/x.jpg", caption: "..." }
  //   { kind: "clip",  src: "/videos/away/x.mp4", poster: "/videos/away/x.jpg", caption: "...", sound: true }
  // The first item is the group's cover on the front page. Empty groups show hatched boxes saying what goes there.
  away: {
    tags: ["Sailing", "Salsa", "Running", "American football", "Rugby", "Surf", "Camping", "Wine tasting", "Bonsai"],
    groups: [
      { id: "salsa", title: "Salsa", caption: "Salsa with my mom", tags: ["With my mom"],
        wanted: ["Video: dancing salsa with your mom", "Photo: the two of you dancing", "Clip: a turn or a move you are proud of"], items: [] },
      { id: "sailing", title: "Sailing", caption: "Sailing for 6 years, 3 with the University of Navarra Sailing Team", tags: ["6 years", "University of Navarra team"],
        wanted: ["Photo or video: on the boat", "Photo: the team", "Clip: a regatta start or a tack"], items: [
          { kind: "photo", src: "/images/away/sailing-regatta-trophy.jpg", caption: "Vancouver Island Sailing League, High School Champions" },
          { kind: "photo", src: "/images/away/sailing-regatta-team.jpg", caption: "With my teammate after the win" },
          { kind: "photo", src: "/images/away/sailing-regatta-team-2.jpg", caption: "SMUS Senior Sailing Team" },
        ] },
      { id: "running", title: "Running", caption: "Running at La Concha", tags: ["La Concha"],
        wanted: ["Photo: running at La Concha", "Photo: a race bib or finish line", "Clip: the bay at sunrise"], items: [] },
      { id: "football", title: "American football", caption: "American football, 4 years in a youth league in Guadalajara", tags: ["4 years", "Youth league, Guadalajara"],
        wanted: ["Old video: a play", "Photo: in uniform", "Photo: the team"], items: [] },
      { id: "surf", title: "Surf", caption: "Surf", tags: ["Now and then"],
        wanted: ["Photo or video: in the water", "Photo: with the board"], items: [] },
    ] as AwayGroup[],
  },

  contact: {
    text: "Reach out about any opportunities or just to connect!",
    phone: "[phone, if you want it public]",
    email: "[your public email]",
    links: [] as { label: string; url: string }[], // e.g. { label: "LinkedIn", url: "https://www.linkedin.com/in/..." }
    linksPlaceholder: "[LinkedIn and other links]",
    cvUrl: null as string | null, // put the PDF in public/ and set e.g. "/cv.pdf"
    formEndpoint: null as string | null, // a form service URL; while null the form only shows a notice
  },
};
