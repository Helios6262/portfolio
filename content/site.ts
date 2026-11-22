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
    languages: "Spanish (native) · English (bilingual) · French (full professional)",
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
        text: "I lead 9 members within a ~70-member team and own the electric powertrain: a new 128S1P accumulator from cell selection to manufacturing, and relations with 20+ suppliers, sponsors and research centres.",
      },
      {
        title: "Tractive System & Low Voltage member",
        org: "Tecnun eRacing",
        dates: "September 2024 to August 2025",
        text: "On the TeR25: BMS auxiliary boards designed in KiCad, a PID controller for the battery pack's active cooling, and the complete wire harness.",
      },
      {
        title: "Intern",
        org: "ABB, Heidelberg (Germany)",
        dates: "2024, one month",
        text: "I performed cold and hot adjustment tests (Kaltjustage, Warmjustage) on miniature circuit breakers at a plant producing nearly 200,000 units a day, and analysed slow-motion short-circuit footage frame by frame.",
      },
      {
        title: "Production Staff Intern",
        org: "Estévez · family-owned appliance and electrical-products manufacturer",
        dates: "February to November 2020",
        text: "I supported assembly on the factory floor while direct labour was cut by COVID-19 measures, and learned inventory management across its SKUs and product families.",
      },
      {
        title: "Intern",
        org: "SITE Plásticos S.A. de C.V. (Grupo IRM)",
        dates: "June to July 2019",
        text: "Industrial internship at a plastics company of Grupo IRM.",
      },
      {
        title: "Volunteer and Event Co-organiser",
        org: "ATECE Gipuzkoa",
        dates: "January to April 2024",
        text: "Part of a 22-person volunteer team behind the I Concurso de Castillos de Arena at La Concha beach, San Sebastián, on 20 April 2024.",
      },
    ],
  },

  education: {
    image: null as string | null,
    imageHint: "Wide photo: the team at a competition, or campus",
    entries: [
      {
        title: "TECNUN – Universidad de Navarra",
        lines: ["B.Eng. Industrial Technologies Engineering", "Expected May 2027"],
        text: "Team project ranked 1st of 32 teams in Kinematics and Dynamics of Machinery.",
      },
      {
        title: "St. Michaels University School",
        lines: ["Victoria, Canada · Grades 11 and 12"],
        text: "Outstanding Contribution awards in AP Physics 1, Chemistry 11 and Life Science 11.",
      },
      {
        title: "French school, Guadalajara [exact name to confirm]",
        lines: ["Grades 1 to 10 · 2011 to 2021"],
        text: "Selective Section Européenne track.",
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

  outside: [
    { image: null as string | null, hint: "Tall photo: sailing", caption: "University of Navarra Sailing Team, 3 years" },
    { image: null as string | null, hint: "Tall photo: football, rugby or a hike", caption: "American football (4 years), rugby, long hikes" },
    { image: null as string | null, hint: "Tall photo: a bonsai, or a glass", caption: "Wine tasting (apprentice) and bonsai care" },
  ],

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
