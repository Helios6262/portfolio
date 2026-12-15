// Everything on the front page that is not a project.
// Text inside [brackets] is still to confirm.
// To add a picture: put the file in public/images/ and set the image field, e.g. "/images/portrait.jpg".

export const site = {
  name: "Helios Estevez Orozco",
  shortName: "Helios Estevez",
  draft: true, // true shows the draft bar and highlights [brackets]; set to false at launch
  description:
    "Portfolio of Helios Estevez Orozco: final-year industrial engineering student at TECNUN and Head of High Voltage at Tecnun eRacing.",

  hero: {
    image: null as string | null,
    imageHint: "Your portrait",
    intro:
      "I'm a final-year industrial engineering student at TECNUN and Head of High Voltage at Tecnun eRacing, where I lead the 9 people behind the electric powertrain of a Formula Student car. Welcome to my portfolio!",
  },

  about: {
    subtitle: "My path in engineering",
    image: null as string | null,
    imageHint: "Tall photo: you in the workshop",
    paragraphs: [
      "I'm a final-year industrial engineering student at TECNUN – Universidad de Navarra in San Sebastián, graduating in May 2027. I'm a Spanish citizen, based in Guadalajara (Mexico) and in San Sebastián during the academic year.",
      "At Tecnun eRacing I went, across three cars, from building boards and harnesses to defending a powertrain before judges and owning a new accumulator from cell selection to manufacturing. I want to grow from engineering into management and people leadership.",
    ],
    languages: "Spanish (native) · English (bilingual) · French (full professional, 10 years of French-curriculum schooling)",
  },

  experience: {
    images: [
      { image: null as string | null, hint: "Tall photo: you at a competition" },
      { image: null as string | null, hint: "Tall photo: building the accumulator" },
    ],
    entries: [
      {
        title: "Head of High Voltage",
        org: "Tecnun eRacing · Formula Student electric, car 114",
        dates: "September 2025 to present",
        text: "I founded the High Voltage department by merging the Tractive System sub-team with the accumulator mechanics area, and I lead its 9 members within a team of about 70. We design, build and test the electric powertrain for international competitions.",
        points: [
          "Directing the design, manufacture and testing of a 600 V-class, 128-cell, 80 kW powertrain: battery pack, wire harness, power distribution and power electronics, built with additive, composite and metal manufacturing.",
          "Selected the 2027 battery cell from a catalogue of 63 models, using current profiles from three competition endurance logs.",
          "Run a €70,000–75,000 department budget within a €300,000+ team budget, and secured about €25,000 of in-kind hardware and materials from partners including Tesla, Melasta, Eaton, ABB, 3M, CIDETEC, JBC and Herga.",
          "Co-led with team management the TeR26 carry-over strategy (reused cells, inverters and battery container), which freed about €40,000 to pre-fund the 2027 inverters and cells.",
          "Defended the tractive-system design in English before industry judges at Formula Student Germany and Czech Republic 2026.",
          "Onboard new members with individual starter projects (GitHub, KiCad, Creo, Ansys, SuperSlicer), and run the department on weekly meetings, a shared task board and a tracker of 20+ suppliers and sponsors.",
        ],
      },
      {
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
        title: "Production Staff Intern",
        org: "Estévez, Guadalajara (Mexico) · family-owned appliance and electrical-products manufacturer",
        dates: "February to November 2020",
        text: "I supported assembly on the factory floor while direct labour was cut by COVID-19 measures, and learned inventory management across its SKUs and product families.",
      },
      {
        title: "Quality Control & Production Intern",
        org: "SITE Plásticos S.A. de C.V. (Grupo IRM), Guadalajara (Mexico)",
        dates: "June to July 2019",
        text: "I shadowed the production and quality-control managers across blow moulding, injection moulding, thermoforming and extrusion lines, documented the root causes of defects, and compiled production data in Excel for an industry report.",
      },
      {
        title: "Volunteer and Event Co-organiser",
        org: "ATECE Gipuzkoa · Acquired Brain Injury Association",
        dates: "January to April 2024",
        text: "With a 22-person volunteer team, I co-organised the association's first charity sandcastle competition (Concurso de Castillos de Arena) at La Concha beach: 100 beach plots filled and €2,670 raised. I also accompanied residents on community walks and activities.",
        // Event photos (20 April 2024). Chosen so that no child's face is recognisable.
        media: [
          { src: "/videos/atece/co-leads.mp4", poster: "/videos/atece/co-leads.jpg", alt: "The three co-leads at the prize-giving table", sound: true },
          { src: "/images/atece/la-concha-from-above.jpg", alt: "The sandcastle competition spread across La Concha beach" },
          { src: "/images/atece/staff-at-trophy-table.jpg", alt: "Helios with fellow volunteers at the trophy table" },
          { src: "/images/atece/sandcastle.jpg", alt: "A finished sandcastle in its beach plot" },
          { src: "/images/atece/plot-from-above.jpg", alt: "A stepped pyramid built in plot 22" },
          { src: "/images/atece/sand-sculpture.jpg", alt: "A sand sculpture of a reclining figure" },
          { src: "/images/atece/solidarity-tickets.jpg", alt: "The event's numbered solidarity tickets" },
        ],
      },
      {
        title: "Member",
        org: "Tecnun Investment Club",
        dates: "6 months",
        text: "",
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
    rows: [
      { event: "FS Germany 2026", place: "44th of 80", note: "Endurance finished (27th), Efficiency 23rd. I defended the powertrain at the Design 3 station." },
      { event: "FS Czech Republic 2026", place: "29th of 52", note: "Best of four Spanish teams. Cost 17th, Design 35th; endurance not finished." },
      { event: "FS Germany 2025", place: "40th of 84", note: "Endurance 27th, Efficiency 14th; second of four Spanish teams." },
      { event: "FS Spain 2025", place: "9th of 37", note: "Cost & Manufacturing 3rd. Team result." },
      { event: "FS Austria 2025", place: "27th of 40", note: "Business Plan 4th. Team result." },
    ],
    sourceLabel: "FS World Ranking",
    sourceUrl: "https://www.formulastudent.de/teams/fse/details/tid/391",
    sourceChecked: "checked 20 Nov 2026",
  },

  // "On my shelf": click a book to pull it out. Books and titles as Helios gave them (English titles).
  // line is optional: his own one-line thought on the book, in his words. Empty lines are hidden.
  // spine is an optional shorter title for the narrow spine. year = first published.
  // cover: the real cover of an English edition, a small image served by Open Library (looked up by ISBN).
  // To swap a cover, change the ISBN; to remove one, delete the cover field and the drawn cover shows.
  shelf: [
    { title: "The Three-Body Problem trilogy", spine: "Three-Body Problem", author: "Cixin Liu", year: "2008–2010", line: "My favourite.", color: "#13222e", cover: "https://covers.openlibrary.org/b/isbn/9780765382030-M.jpg" },
    { title: "Sapiens", author: "Yuval Noah Harari", year: "2011", line: "", color: "#2f6f73", cover: "https://covers.openlibrary.org/b/isbn/9780062316097-M.jpg" },
    { title: "1984", author: "George Orwell", year: "1949", line: "", color: "#9b3b2f", cover: "https://covers.openlibrary.org/b/isbn/9780451524935-M.jpg" },
    { title: "The Unbearable Lightness of Being", spine: "Unbearable Lightness", author: "Milan Kundera", year: "1984", line: "", color: "#566772", cover: "https://covers.openlibrary.org/b/isbn/9780060932138-M.jpg" },
    { title: "Man's Search for Meaning", author: "Viktor E. Frankl", year: "1946", line: "", color: "#8a5300", cover: "https://covers.openlibrary.org/b/isbn/9780807014271-M.jpg" },
    { title: "The Goal", author: "Eliyahu M. Goldratt", year: "1984", line: "", color: "#1d4f91", cover: "https://covers.openlibrary.org/b/isbn/9780884271956-M.jpg" },
    { title: "Slaughterhouse-Five", author: "Kurt Vonnegut", year: "1969", line: "", color: "#6b4a6e", cover: "https://covers.openlibrary.org/b/isbn/9780385333849-M.jpg" },
  ] as { title: string; spine?: string; author: string; year: string | null; line: string; color: string; cover?: string }[],

  // "Away from the desk": tags on the left, photo and video tiles on the right.
  // Tiles: image = photo (or the poster of the video), video = muted looping mp4 in public/videos/away/.
  away: {
    tags: ["Sailing", "Salsa", "Running", "American football", "Rugby", "Surf", "Camping", "Wine tasting", "Bonsai"],
    tiles: [
      { caption: "Salsa with my mom", hint: "Video: salsa with your mom", image: null, video: null },
      { caption: "Sailing for 6 years, 3 with the University of Navarra Sailing Team", hint: "Photo or video: sailing", image: null, video: null },
      { caption: "Running at La Concha", hint: "Photo: running at La Concha", image: null, video: null },
      { caption: "American football, 4 years in a youth league in Guadalajara", hint: "Old video: American football", image: null, video: null },
      { caption: "Surf", hint: "Photo or video: surf", image: null, video: null },
    ] as { caption: string; hint: string; image: string | null; video: string | null }[],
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
