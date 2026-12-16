// All project content lives here. One entry per project.
// Text inside [brackets] is still to confirm and shows highlighted while the site is in draft mode.
// To add a picture: put the file in public/images/ and set image: "/images/your-file.jpg".

export type Metric = { value: string; label: string };

// One step of a build log: a numbered row with text and a looping video or a photo.
export type Chapter = {
  title: string;
  label?: string;         // two or three words for the row of step names
  text: string;           // the full account of the step
  short?: string;         // the few sentences shown on the page; when missing, the page shows `text`
  video?: string | null;  // muted, looping mp4 in public/videos
  poster?: string | null; // still shown before the video loads
  image?: string | null;
  hint?: string;          // what goes in the slot while it is empty
  caption?: string;
};

export type Project = {
  slug: string;
  title: string;
  group: string;          // car, course or type; used for the filter buttons
  when: string;
  role: string;
  tags: string[];
  summary: string;        // one line, shown on the card and under the title
  goal: string | null;
  did: string | null;
  result: string | null;
  metrics: Metric[];
  image: string | null;   // main picture
  cutout?: string | null;    // the thing alone on a transparent background: it floats on the project's window on the Projects page
  cardPhoto?: string | null; // an upright photo for that window; when missing, the window shows `image`
  gallery: string[];      // extra pictures
  model3d: string | null; // path to a .glb file: shows a drag-to-rotate viewer in the hero slot
  model3dDistance?: number; // camera distance multiplier for the viewer (default 1)
  model3dBoard?: { outline: string; top: string; bottom: string; thickness: number; edge?: string } | null; // textured PCB for the viewer
  brief?: string;         // optional shorter text for the page; when missing, the page shows `did`
  explainer?: string | null; // not shown at the moment
  chapters?: Chapter[];      // optional story in numbered steps, shown one at a time on the page
  stepsTitle?: string;       // heading over the steps; default "How I built it, in N steps"
  chain?: Step[];            // "How it works": the system as a row of blocks, left to right
  // Optional deeper sections. Not on the page at the moment (kept for a later technical write-up).
  decisions?: Decision[];    // the choices that shaped the design
  evidence?: Evidence;       // a table of numbers: calculated, simulated, measured
  mine?: string[];           // what Helios did himself
  team?: string[];           // what was done with or by others
  learned?: string | null;   // what he took from it and would do differently
  sheets?: Media[];          // handwritten or scanned working, for a later technical write-up
  pageMedia?: Media[];       // the small boxes on the page (.mp4 or picture), in order; when missing: the gallery
};

export type Media = { src: string; caption?: string };

export type Step = { label: string; note: string };
export type Decision = { problem: string; choice: string; why: string };
export type Evidence = { columns: string[]; rows: string[][]; note?: string };

export type Collection = {
  slug: string;
  title: string;
  groupLabel: string;
  filterByGroup: boolean;
  intro: string;
  note: string | null;
  tile: { image: string | null; hint: string };
  projects: Project[];
};

export const collections: Collection[] = [
  {
    "slug": "engineering",
    "title": "Tecnun eRacing",
    "groupLabel": "Car",
    "filterByGroup": true,
    "intro": "Three Formula Student cars at Tecnun eRacing: building boards and harnesses on the TeR25, defending a powertrain before judges on the TeR26, and owning a new accumulator from cell selection to manufacturing on the TeR27.",
    "note": null,
    "tile": {
      "image": null,
      "hint": "Photo: car 114 or the accumulator"
    },
    "projects": [
      {
        "slug": "maintenance-plug-casing",
        "title": "Maintenance plug casing",
        "group": "TeR27",
        "when": "Nov 2026",
        "role": "Head of High Voltage",
        "tags": [
          "PTC Creo Parametric",
          "FS rules"
        ],
        "summary": "A fastener-free clamshell that cut flange stress from 43 to 10.8 MPa.",
        "goal": "Redesign the casing of the TeR27 maintenance plug.",
        "did": "Redesigned the casing as a fastener-free clamshell and audited it against rule EV5.4.5.",
        "result": "Flange stress cut from 43 to 10.8 MPa at a 150 N design load, in a 16.6 g casing.",
        "metrics": [
          {
            "value": "43 → 10.8 MPa",
            "label": "Flange stress at 150 N"
          },
          {
            "value": "16.6 g",
            "label": "Casing mass"
          },
          {
            "value": "EV5.4.5",
            "label": "Rule audited against"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "cell-selection-and-pack-architecture",
        "title": "Cell selection and pack architecture",
        "group": "TeR27",
        "when": "Jan to Sep 2026",
        "role": "Head of High Voltage",
        "tags": [
          "Cell selection",
          "Duty-cycle sizing"
        ],
        "summary": "Screened 63 cell models, then reshaped the pack around what the inverters could run.",
        "goal": "Choose the cell and the architecture of the new TeR27 accumulator.",
        "did": "Screened Melasta's 63-model 2026 catalogue using current profiles from three endurance logs, supplier-measured impedance and the legal charge ceiling (≤ 4.1667 V per cell at 144S). Found that the existing inverters could not run a 144S pack: a 440 V limit against a 533–600 V range.",
        "result": "128S1P with new DTI F-SiC inverters and Fischer motors. Final pack: 8 segments of 16 Melasta SLPB9270175HV cells (3.8 V, 14 Ah, 10C), nominal ≈ 6.8 kWh, ≈ 557 V at full charge, tab (busbar-only) cooling, AMS cell limit 60 °C.",
        "metrics": [
          {
            "value": "63",
            "label": "Cell models screened"
          },
          {
            "value": "128S1P",
            "label": "8 segments of 16 cells"
          },
          {
            "value": "≈ 6.8 kWh",
            "label": "Nominal, ≈ 557 V at full charge"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "high-current-path",
        "title": "High-current path",
        "group": "TeR27",
        "when": "Oct to Nov 2026",
        "role": "Head of High Voltage",
        "tags": [
          "Fuse and cable derating",
          "Laser welding"
        ],
        "summary": "Fuse, DC-bus connector and busbars for the new pack.",
        "goal": "Define the fuse, the DC-bus connector and the busbars of the TeR27 accumulator.",
        "did": "A 90 A Eaton EVKR25-90 fuse. An Amphenol HVSLS 600 DC-bus connector with 16 mm² cable, chosen over the TE route after TE confirmed no qualified crimp for 10 mm². Cu-ETP busbars from Talleres Herga.",
        "result": "The busbars are laser-welded to the cell tabs with CIDETEC; the mock-up trial took place on 17 Nov 2026. [Weld results to add when they land.]",
        "metrics": [
          {
            "value": "90 A",
            "label": "Eaton EVKR25-90 fuse"
          },
          {
            "value": "16 mm²",
            "label": "DC-bus cable"
          },
          {
            "value": "17 Nov 2026",
            "label": "Laser-welding mock-up trial"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "composite-container",
        "title": "Composite container",
        "group": "TeR27",
        "when": "Oct 2026 onwards",
        "role": "Head of High Voltage",
        "tags": [
          "Aramid prepreg",
          "UL94 V-0",
          "PTC Creo Parametric"
        ],
        "summary": "An aramid/epoxy container, with a laminate set from measured ply thickness.",
        "goal": "Build the accumulator container and its internal walls in composite.",
        "did": "Aramid/epoxy prepreg (Microtex AA 290 / X1-304). Measured 0.48 mm per ply and set a 6-ply laminate, above the UL94-V0 floor of 0.8 mm.",
        "result": "Internal walls moved from FR4 to aramid to cut weight. 25 m² of prepreg ordered; water-jet cutting of the walls quoted with IAM.",
        "metrics": [
          {
            "value": "0.48 mm",
            "label": "Measured per ply"
          },
          {
            "value": "6 plies",
            "label": "Above the 0.8 mm UL94-V0 floor"
          },
          {
            "value": "25 m²",
            "label": "Prepreg ordered"
          }
        ],
        "image": null,
        "cutout": "/images/cards/composite-container.webp",
        "gallery": [],
        "model3d": "/models/press-25mm.glb",
        "model3dDistance": 1.35
      },
      {
        "slug": "adhesives-and-coupon-tooling",
        "title": "Adhesives and coupon tooling",
        "group": "TeR27",
        "when": "2026–27 season",
        "role": "Head of High Voltage",
        "tags": [
          "Materials",
          "ASES"
        ],
        "summary": "16 structural adhesives compared, and tooling built to test without an autoclave.",
        "goal": "Select structural adhesives for the TeR27 accumulator and document them in the ASES.",
        "did": "Compared 16 structural adhesives on shear at ≥ 60 °C and on fire rating.",
        "result": "Built in-house tooling to laminate test coupons when no autoclave was available.",
        "metrics": [
          {
            "value": "16",
            "label": "Structural adhesives compared"
          },
          {
            "value": "≥ 60 °C",
            "label": "Shear comparison temperature"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "powertrain-design-defence",
        "title": "Powertrain design defence",
        "group": "TeR26",
        "when": "Summer 2026",
        "role": "Head of High Voltage",
        "tags": [
          "Design event",
          "BMS validation",
          "English"
        ],
        "summary": "Defended the TeR26 powertrain before judges at FS Czech and FS Germany 2026.",
        "goal": "Defend the TeR26 powertrain at the design events: a 96S1P, 5.68 kWh accumulator at 403.2 V, two EMRAX 188 motors and two EPowerLabs W90 inverters, in a 233 kg car limited to 80 kW.",
        "brief": "Defended the powertrain in English at FS Czech 2026, reworked the design report from the judges' feedback, then presented the Tractive System / Powertrain station alone at FS Germany 2026.",
        "did": "Defended the powertrain in English at FS Czech 2026, then reworked the design report from the judges' feedback. The evidence annex covered endurance current analysis, BMS bench and in-car validation, thermal CFD screening and the container manufacturing route. The custom BMS, thermal CFD and busbar sizing involved other team members.",
        "result": "Presented the Tractive System / Powertrain station alone at FS Germany 2026: a 15-minute judging with 4+ judges.",
        "metrics": [
          {
            "value": "15 min",
            "label": "Judging at FSG 2026, 4+ judges"
          },
          {
            "value": "≈ 500 ms",
            "label": "Contactors open after a 3.010 V undervoltage trip"
          },
          {
            "value": "96 cells",
            "label": "Balanced over 6 h at ≈ 205 mA per channel"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "carry-over-strategy",
        "title": "Carry-over strategy",
        "group": "TeR26",
        "when": "2025–26 season",
        "role": "Head of High Voltage",
        "tags": [
          "Budget",
          "Strategy"
        ],
        "summary": "Reusing what worked freed about €40,000 for the 2027 car. Co-led with team management.",
        "goal": "The university gives the team a fixed annual allocation.",
        "did": "Co-led with team management: the TeR26 reused the cells, inverters, TSAC container, chassis and LV system.",
        "result": "About €40,000 freed, of a ≈ €150,000 cash budget (€300,000+ counting sponsor material), to pre-fund the 2027 DTI inverters and cells.",
        "metrics": [
          {
            "value": "≈ €40,000",
            "label": "Freed for the 2027 car"
          },
          {
            "value": "≈ €150,000",
            "label": "Team cash budget"
          },
          {
            "value": "< 60 cycles",
            "label": "On the reused cells, 4 years in service"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "endurance-log-analysis",
        "title": "Endurance log analysis",
        "group": "TeR26",
        "when": "2025–26 season",
        "role": "Head of High Voltage",
        "tags": [
          "Python",
          "Data"
        ],
        "summary": "A parametrised Python script to analyse endurance logs.",
        "goal": null,
        "did": "Wrote a parametrised Python script to analyse endurance logs, using data from FS Germany, FS Spain and FS Austria 2025.",
        "result": null,
        "metrics": [
          {
            "value": "3 events",
            "label": "FSG, FS Spain and FS Austria 2025 logs"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "scrutineering-and-fault-finding",
        "title": "Scrutineering and fault-finding",
        "group": "TeR26",
        "when": "2025–26 season",
        "role": "Head of High Voltage",
        "tags": [
          "FS rules",
          "EMI",
          "TSMP"
        ],
        "summary": "Live scrutineering, a mid-season pack change and an inverter EMI fault.",
        "goal": "Take the TeR26 through scrutineering.",
        "did": "Handled live scrutineering, including a formal two-part APPS implausibility justification (T11.8/T11.9) and a current-vs-temperature rating table for every high-current-path component (0–85 °C, EV3.2.6).",
        "result": "After 24 cells were removed mid-season (96S → 72S, ≈ 400 V → ≈ 300 V), re-sized the TSMP resistors (EV4.7.6). Diagnosed a post-season inverter EMI fault (≈ 12 V spikes on LV ground, CAN loss, implausible TSAL), reworked grounding and escalated the unit to the supplier (Oct 2026).",
        "metrics": [
          {
            "value": "96S → 72S",
            "label": "Mid-season pack change"
          },
          {
            "value": "≈ 12 V",
            "label": "Spikes found on LV ground"
          },
          {
            "value": "0–85 °C",
            "label": "Rating table range"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "ter26-cells-board",
        "title": "Cells board",
        "group": "TeR26",
        "when": "2025–26 season",
        "role": "Designer, my own board",
        "tags": [
          "KiCad",
          "PCB design",
          "Cell voltage sensing",
          "Fuse protection"
        ],
        "summary": "My own PCB in the TeR26 accumulator: the high-current path between the cells, with a fused voltage line from every cell tab and temperature sensing for the BMS.",
        "goal": "Carry the current between the cells of the TeR26 accumulator and give the BMS a fused voltage reading of every cell, plus temperature readings.",
        "brief": "Designed the whole board in KiCad, from schematic to layout. Each of its 25 cell tabs has its own fused voltage line, and eight thermistors report temperature to the BMS.",
        "did": "A redesign of the BMS auxiliary board I made for the TeR25. Designed the whole board in KiCad, from schematic to layout; my name is on the silkscreen. Each of its 25 cell tabs (C0 to C24) has its own voltage line through a 1206 fuse to two 18-pin Molex voltage connectors. Eight NTC thermistors report temperature through two 6-pin Molex connectors, and jumpers can disconnect the voltage and temperature lines.",
        "result": "It ran in the TeR26 accumulator. [Photos of the boards mounted in the battery modules to add.]",
        "metrics": [
          {
            "value": "25",
            "label": "Cell tabs, each with a fused voltage line"
          },
          {
            "value": "8",
            "label": "NTC temperature sensors"
          },
          {
            "value": "296 × 76 mm",
            "label": "Board size"
          }
        ],
        "image": "/images/ter26-cells-board/cells-board-angled.png",
        "cutout": "/images/cards/ter26-cells-board.webp",
        "gallery": [
          "/images/ter26-cells-board/cells-board-signature.jpg",
          "/images/ter26-cells-board/cells-board-schematic.png"
        ],
        "pageMedia": [
          { "src": "/images/ter26-cells-board/cells-board-connector.jpg", "caption": "Connector end: jumpers, fuses and the first tabs" },
          { "src": "/images/ter26-cells-board/cells-board-signature.jpg", "caption": "My name on the silkscreen" },
          { "src": "/images/ter26-cells-board/cells-board-top.jpg", "caption": "Top view" },
          { "src": "/images/ter26-cells-board/cells-board-schematic.png", "caption": "KiCad schematic" }
        ],
        "model3d": "/models/ter26-cells-board.glb",
        "model3dBoard": {
          "outline": "/models/ter26-cells-board-outline.json",
          "top": "/models/ter26-cells-board-top.jpg",
          "bottom": "/models/ter26-cells-board-bottom.jpg",
          "thickness": 0.0016
        }
      },
      {
        "slug": "discharge-board",
        "title": "Discharge board",
        "group": "TeR26",
        "when": "2025–26 season",
        "role": "Head of High Voltage, co-designed with Miguel Oroz, then the team's electrical Technical Director",
        "tags": [
          "KiCad",
                    "Aluminium-core PCB",
          "FS rules"
        ],
        "summary": "A hard-wired safety board, no software: it drains the high voltage the moment the car shuts down, flags when it is still dangerous and makes it safe to measure. It didn't make it into the car, so we adapted it to the hand cart, where it still works today.",
        "goal": "Make the high-voltage system safe the moment the shutdown circuit opens: below 60 V within the 5 s the rules allow, a signal while it is still above 60 V, and measuring points nobody can get hurt on.",
        "brief": "Designed it with Miguel Oroz, then the team's electrical Technical Director and one of my mentors. Three hard-wired circuits on one aluminium board, each sized against the Formula Student rules for the worst case.",
        "did": "Designed it with Miguel Oroz, then the team's electrical Technical Director and one of my mentors. Three hard-wired circuits on one aluminium board: the discharge circuit, a voltage indicator and the measuring points. Each one was sized against the Formula Student rules for the worst case.",
        "result": "It didn't work for the car: the voltage indicator, which the car needs, fell short (step 2). Instead of shelving it, we adapted it to the hand cart. The hand cart has no TSAL red state, so it only needs the discharge circuit and the measuring points, and those work perfectly. It has been in there ever since: problem solving, and a little luck, turned it into a board we use every time we charge.",
        "metrics": [
          {
            "value": "0.40 s",
            "label": "To below 60 V (5 s allowed)"
          },
          {
            "value": "68 J",
            "label": "Drained per discharge"
          },
          {
            "value": "61 × 64 mm",
            "label": "Board size"
          }
        ],
        "image": "/images/discharge-board/discharge-board-angled.jpg",
        "cutout": "/images/cards/discharge-board.webp",
        "gallery": [
          "/images/discharge-board/discharge-board-signature.jpg",
          "/images/discharge-board/discharge-board-schematic.png"
        ],
        "pageMedia": [
          { "src": "/images/discharge-board/discharge-board-connector.jpg" },
          { "src": "/images/discharge-board/discharge-board-signature.jpg" },
          { "src": "/images/discharge-board/discharge-board-top.jpg" },
          { "src": "/images/discharge-board/discharge-board-schematic.png" }
        ],
        "model3d": "/models/ter26-discharge-board.glb",
        "model3dBoard": null,
        "stepsTitle": "Three circuits on one board",
        "chapters": [
          {
            "title": "Discharge: empty the capacitors",
            "label": "Discharge",
            "short": "While the shutdown circuit is on, an optocoupler holds an 800 V MOSFET off. When it opens, the high voltage turns it on and the capacitors drain through two PTCs. Worst case, the inverters' 840 µF at 403.2 V: below 60 V in 0.40 s (5 s allowed), confirmed in the team's LTspice simulation and on the bench with a 600 V source. Each PTC takes 34 J of its 35 J limit.",
            "text": "While the shutdown circuit is on, an optocoupler holds an 800 V MOSFET off. The moment it opens, the high voltage itself pulls the gate up (clamped by a 10 V Zener) and the capacitors drain through two PTC thermistors in parallel. Sized for the most demanding case, the DC link of the inverters: 840 µF at 403.2 V, 68 J. By hand, 0.40 s to fall below 60 V; the PTCs are nonlinear, so the team confirmed it with an LTspice simulation at 85 °C and tested it on the bench with a 600 V source. The rules allow 5 s. Each PTC takes 34 J per discharge, within the 35 J the datasheet allows three times in a row at 85 °C, and their resistance rises if they overheat, so they can stand the full voltage permanently.",
            "image": "/images/discharge-board/step-1-discharge.jpg"
          },
          {
            "title": "Voltage indicator: tell the car it is still live",
            "label": "Voltage indicator",
            "short": "A hard-wired current source, same idea as the accumulator's voltage indicator: it should push a steady 2.8 mA through an optocoupler anywhere from 60 V to 403 V, telling the car it is still dangerous. Perfect on paper, but its 5.1 V Zener only got microamps, far too little to hold its voltage. That is why it couldn't go in the car.",
            "text": "Same idea as the voltage indicator in the accumulator: a hard-wired current source. A 47 V Zener sets the threshold, and a transistor with a 5.1 V Zener on its base should push a steady 2.8 mA through an optocoupler from 60 V up to 403 V, giving the low-voltage side (TSAL and dash) a clean signal that the system is still above 60 V. On paper it was perfect. On the board, the 5.1 V Zener is fed through almost 1 MΩ, so it only gets microamps, far below the current it needs to hold its voltage, and the current source never regulated. That is why the board couldn't go in the car.",
            "image": "/images/discharge-board/step-2-indicator.jpg"
          },
          {
            "title": "Measuring points: safe to touch with a multimeter",
            "label": "Measuring points",
            "short": "Two multimeter points, each behind a 15 kΩ body protection resistor, as the rules require. At full voltage, even a wet body across one resistor carries under 30 mA (403.2 V / 15 kΩ = 27 mA), and the 10 W resistors survive a short. The simplest circuit on the board, and it worked first time.",
            "text": "Two measuring points for a multimeter, each behind a 15 kΩ body protection resistor, as the rules require. Even with a wet body across one resistor at full voltage, the current stays below 30 mA (403.2 V / 15 kΩ = 27 mA), and the 10 W resistors survive a short between the points (about 2.7 W each). The simplest circuit on the board, and it worked first time.",
            "image": "/images/discharge-board/step-3-measuring.jpg"
          },
          {
            "title": "Kept cold, then a second life",
            "label": "Second life",
            "short": "The PTCs heat up with every discharge but must stay cold to always be ready for the next one, so the board was built on an aluminium core that pulls the heat away. A marked 5 mm gap keeps high and low voltage apart. When it couldn't go in the car, it got a second life in the hand cart, where it still works.",
            "text": "The PTCs heat up with every discharge, and they must stay cold to always be ready for the next one, so the board was built on an aluminium core that pulls the heat away. High and low voltage are kept apart by a marked gap of at least 5 mm, crossed only by the two optocouplers. When it couldn't go in the car, we gave it a second life in the hand cart, and it's still there.",
            "image": "/images/discharge-board/step-4-board.jpg"
          }
        ],
        "learned": "One of those times when on paper the circuit is amazing, but the components cannot meet an assumption."
      },
      {
        "slug": "boards-cooling-control-and-harness",
        "title": "Boards, cooling control and harness",
        "group": "TeR25",
        "when": "Sep 2024 to Aug 2025",
        "role": "TS&LV member",
        "tags": [
          "KiCad",
          "STM32CubeIDE"
        ],
        "summary": "My first car: BMS auxiliary boards, a PID cooling controller and the wire harness.",
        "goal": null,
        "did": "Designed BMS auxiliary boards in KiCad. Wrote a PID controller for the battery pack's active cooling in STM32CubeIDE. Complete TeR25 wire harness.",
        "result": null,
        "metrics": [],
        "image": null,
        "gallery": [],
        "model3d": null
      }
    ]
  },
  {
    "slug": "leadership",
    "title": "Leading the team",
    "groupLabel": "Area",
    "filterByGroup": true,
    "intro": "Head of High Voltage since Sep 2025: 9 members within a ~70-member team, in mechanical and electrical sub-areas, with a weekly department meeting where tasks are assigned per person.",
    "note": null,
    "tile": {
      "image": null,
      "hint": "Photo: the department at work"
    },
    "projects": [
      {
        "slug": "department-operations-system",
        "title": "Department operations system",
        "group": "System",
        "when": "From Aug 2026",
        "role": "Head of High Voltage",
        "tags": [
          "Notion",
          "Claude",
          "Gmail",
          "Google Calendar",
          "Drive"
        ],
        "summary": "A system, built from a blank page, so members can see, own and close their work.",
        "goal": "Give every member a way to see, own and close their work.",
        "brief": "Designed and rolled out the system from a blank page: a Notion hub with a personal agenda for every member and 5 linked databases, built with AI agents connected to Notion, Gmail, Google Calendar and Drive.",
        "did": "Designed and rolled out the system from a blank page, built with AI agents (Claude) connected to Notion, Gmail, Google Calendar and Drive. A Notion hub holds a personal agenda for every member and 5 linked databases: Tasks, Organisations, Contacts, Conversations and Meetings. Each personal page has an Eisenhower matrix and a Gantt timeline.",
        "result": "By Oct 2026 members were creating and prioritising their own tasks.",
        "metrics": [
          {
            "value": "5",
            "label": "Linked databases"
          },
          {
            "value": "20+",
            "label": "Organisations tracked"
          },
          {
            "value": "Oct 2026",
            "label": "Members running their own tasks"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "email-workflow-and-templates",
        "title": "Email workflow and templates",
        "group": "System",
        "when": "Sep 2026",
        "role": "Head of High Voltage",
        "tags": [
          "Gmail",
          "Scheduled AI task",
          "ES/EN"
        ],
        "summary": "Every supplier thread becomes a tracked status and a next step.",
        "goal": null,
        "brief": "A labelling scheme for the shared department inbox, a weekly Friday review that turns every supplier thread into a tracked status and next step, and 5 bilingual email templates.",
        "did": "A labelling scheme (suppliers, sponsors, internal, organisers) for the shared department inbox, and a weekly Friday review, run as a scheduled AI task, that turns every supplier thread into a tracked status and next step. 5 bilingual (ES/EN) email templates, built from a year of sent mail: sponsor outreach, follow-up, closing, supplier quotes and lab-access requests.",
        "result": "Members contact companies on their own.",
        "metrics": [
          {
            "value": "5",
            "label": "Bilingual email templates"
          },
          {
            "value": "Weekly",
            "label": "Friday review of supplier threads"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "weekly-task-card",
        "title": "Weekly task card",
        "group": "System",
        "when": "Nov 2026",
        "role": "Head of High Voltage",
        "tags": [
          "PDF",
          "Phone format"
        ],
        "summary": "My handwritten meeting sheet, turned into a one-page task list per person.",
        "goal": null,
        "did": "Turns my handwritten meeting sheet into a one-page, phone-format PDF of tasks per person.",
        "result": null,
        "metrics": [],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "delegation-and-developing-people",
        "title": "Delegation and developing people",
        "group": "People",
        "when": "Since Sep 2025",
        "role": "Head of High Voltage",
        "tags": [
          "Delegation",
          "Coaching"
        ],
        "summary": "15 tasks across 5 members in one meeting, and research projects for newcomers.",
        "goal": null,
        "did": "A weekly department meeting where tasks are assigned per person. On 10 Nov 2026: 15 tasks across 5 members in one meeting, from wall optimisation and supplier follow-up to PCB DRC in KiCad, lamination and pack tooling.",
        "result": "Newcomers get research projects, such as an aramid vs Nomex-sandwich wall study for a member with no composites background (Oct 2026). Members on Erasmus keep contributing remotely.",
        "metrics": [
          {
            "value": "9",
            "label": "Members led"
          },
          {
            "value": "15 tasks",
            "label": "Across 5 members, 10 Nov 2026"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "season-kickoff",
        "title": "Season kickoff",
        "group": "People",
        "when": "Sep 2026",
        "role": "Head of High Voltage",
        "tags": [
          "Presentation",
          "Coaching"
        ],
        "summary": "Built the High Voltage block of the kickoff and coached two members to present it.",
        "goal": null,
        "did": "Built the High Voltage block of the team-wide kickoff: 6 slides, about 5 minutes, covering the objective, the Jan–Sep design timeline and the Sep–Jan manufacturing plan.",
        "result": "Coached two members to present it instead of presenting it myself.",
        "metrics": [
          {
            "value": "6 slides",
            "label": "About 5 minutes"
          },
          {
            "value": "2",
            "label": "Members coached to present"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      }
    ]
  },
  {
    "slug": "university",
    "title": "University projects",
    "groupLabel": "Course",
    "filterByGroup": false,
    "intro": "Course projects from the industrial engineering degree at TECNUN.",
    "note": "[More university projects to add with you.]",
    "tile": {
      "image": "/images/pacemaker/scope-transient-straight.jpg",
      "hint": "Photo: a course project"
    },
    "projects": [
      {
        "slug": "kinematics-and-dynamics-project",
        "title": "Kinematics and dynamics project",
        "group": "Kinematics and Dynamics of Machinery",
        "when": "[Year]",
        "role": "[Your role in the team]",
        "tags": [
          "Team of three"
        ],
        "summary": "Ranked 1st of 32 teams in Kinematics and Dynamics of Machinery.",
        "goal": null,
        "did": "[What your team built and your part in it.]",
        "result": "The project ranked 1st of 32 teams of three students each.",
        "metrics": [
          {
            "value": "1st of 32",
            "label": "Teams in the course"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "pid-control-on-a-solar-panel",
        "title": "PID control on a solar panel",
        "group": "Making and Hacking",
        "when": "[Year]",
        "role": "[Your role in the team]",
        "tags": [
          "PID control"
        ],
        "summary": "A PID controller on a solar panel, built for the Making and Hacking course.",
        "goal": null,
        "did": "[What the PID controlled, the hardware, and whether it was a team project.]",
        "result": null,
        "metrics": [],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "cnc-turned-part-with-complex-g-code",
        "title": "CNC-turned part with complex G-code",
        "group": "[Course]",
        "when": "[Year]",
        "role": "[Your role in the team]",
        "tags": [
          "CNC lathe",
          "G-code"
        ],
        "summary": "A part machined on a CNC lathe with complex G-code.",
        "goal": null,
        "did": "[What the part was and what made the G-code complex.]",
        "result": null,
        "metrics": [],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "pacemaker-project",
        "title": "Pacemaker circuit",
        "group": "Electrotechnics",
        "when": "Mar 2025",
        "role": "Individual report, then a lab build in a team of three",
        "tags": [
          "Simulink",
          "MATLAB",
          "Op-amp circuit",
          "STM32",
          "BJT switching",
          "Breadboard"
        ],
        "summary": "Designed a pacemaker pulse generator in Simulink, then built it on a breadboard with an STM32 setting the beat.",
        "goal": "Design two RC pulse generators for a pacemaker, one switched and one with an op-amp, at 60 pulses per minute and under 10 V. Then build the op-amp version for real.",
        "did": "Wrote an individual report deriving and simulating two pulse-generator circuits, then built the op-amp version on a breadboard in the lab with two classmates and a lecturer, with an STM32 generating the pulses.",
        "result": "The simulations matched theory whenever five time constants fit in each half-period. On the bench it worked: changing the supply voltage, R1, R2 and C, and the pulse timing in code gave transients of any amplitude, time constant and pulse rate (ppm).",
        "metrics": [],
        "image": "/images/pacemaker/scope-transient-straight.jpg",
        "cardPhoto": "/images/pacemaker/scope-transient-straight.jpg",
        "gallery": [
          "/images/pacemaker/breadboard-op-amp.jpg",
          "/images/pacemaker/whiteboard-switch-design.jpg",
          "/images/pacemaker/stm32-breadboard.jpg"
        ],
        "model3d": null,
        "explainer": null,
        "sheets": [
          { "src": "/images/pacemaker/hand-calculation.jpg", "caption": "My hand derivation of circuit 1: the first-order equation for the capacitor voltage and its time constant, τ = C·R1·R2 / (R1 + R2)." }
        ],
        "pageMedia": [
          { "src": "/images/pacemaker/hand-calculation.jpg", "caption": "My hand calculation" },
          { "src": "/images/pacemaker/whiteboard-switch-design.jpg", "caption": "Working out the BJT stage" },
          { "src": "/images/pacemaker/breadboard-op-amp.jpg", "caption": "The op-amp circuit" },
          { "src": "/images/pacemaker/stm32-breadboard.jpg", "caption": "STM32 and breadboard" }
        ],
        "chain": [
          { "label": "STM32", "note": "Square wave that sets the pulse rate. Pins limited to 25 mA." },
          { "label": "BJT 1", "note": "Amplifies the square wave from a bench supply, but inverts it." },
          { "label": "BJT 2", "note": "Inverts it back." },
          { "label": "Op-amp RC stage", "note": "R1, R2 and C shape each pulse into a transient." },
          { "label": "Load", "note": "A resistor standing in for the heart, read on the oscilloscope." }
        ],
        "decisions": [
          {
            "problem": "Ideal R and C values do not exist as real parts.",
            "choice": "Searched the standard E12 values with a MATLAB script by Emilio Larrea.",
            "why": "It gave a pulse of about one second under 10 V with parts we could actually buy: 2.2 kΩ, 10 kΩ and 12 µF."
          },
          {
            "problem": "An STM32 pin handles no more than 25 mA.",
            "choice": "Switched the load through two BJTs with pull-up resistors to a bench supply.",
            "why": "The first BJT amplifies the square wave but inverts it. The second inverts it back, so the circuit sees the original timing."
          },
          {
            "problem": "The circuit needs something to drive.",
            "choice": "Used a resistor as the load.",
            "why": "It stands in for the heart and lets the oscilloscope read the transient directly."
          }
        ],
        "evidence": {
          "columns": ["Design point", "R1", "R2", "C", "Check"],
          "rows": [
            ["Switched RC, simulated", "2.2 kΩ", "10 kΩ", "12 µF", "Capacitor peak 9.836 V by hand and in Simulink, under the 10 V limit"],
            ["Op-amp, simulated", "3.3 kΩ", "1.8 kΩ", "39 µF", "60 pulses per minute"],
            ["Op-amp, on the bench", "6.8 kΩ", "6.8 kΩ", "10 µF", "Transient of about 1 s on the oscilloscope"]
          ],
          "note": "Simulation and theory agreed whenever five time constants fit in each half-period. With a larger time constant the wave turned triangular, never reached steady state, and the two stopped agreeing."
        },
        "mine": [
          "The individual report: deriving the charge and discharge equations and simulating both circuits in Simulink.",
          "On the bench: the wiring, the STM32 code and the measurements."
        ],
        "team": [
          "The breadboard build and bench tests, with two classmates and a lecturer.",
          "The MATLAB search over E12 parts, written by my classmate Emilio Larrea."
        ],
        "learned": "I learned to work with transistors in real life and vary their pulses, to understand design time constants, and to check in experimental tests that they matched the ones we had calculated. I also learned to adapt: the microcontroller could not supply enough current, so the circuit did not work until we added the transistors. All of this was voluntary. The professor asked us for the circuit in Simulink, and we decided to build the real pacemaker for the love of it.",
        "chapters": [
          {
            "title": "Simulation: switched RC circuit",
            "label": "Simulate circuit 1",
            "short": "Derived the charge and discharge equations by hand, then chose real parts with a MATLAB search written by my classmate Emilio Larrea. In Simulink the capacitor peaked at 9.836 V, the same as my hand calculation.",
            "text": "Derived the charge and discharge equations, then used a MATLAB search over standard E12 parts written by my classmate Emilio Larrea to land a pulse of about one second under 10 V: R1 = 2.2 kΩ, R2 = 10 kΩ, C = 12 µF. In Simulink the capacitor peaked at 9.836 V, the same as the hand calculation.",
            "video": "/videos/pacemaker/sim-switched-rc.mp4",
            "poster": "/videos/pacemaker/sim-switched-rc.jpg",
            "caption": "JS Circuits animation of circuit 1"
          },
          {
            "title": "Simulation: op-amp version",
            "label": "Simulate circuit 2",
            "short": "Repeated the analysis for the op-amp circuit at 60 pulses per minute. A small time constant gave an almost square wave. A large one gave a triangular wave that never settled, which is exactly where simulation and theory stopped agreeing.",
            "text": "Repeated the analysis for the op-amp circuit at 60 pulses per minute (R1 = 3.3 kΩ, R2 = 1.8 kΩ, C = 39 µF), then varied R2 and C. A small time constant gave an almost square wave; a large one gave a triangular wave that never reached steady state, which is exactly where simulation and theory stopped agreeing.",
            "video": "/videos/pacemaker/sim-op-amp.mp4",
            "poster": "/videos/pacemaker/sim-op-amp.jpg",
            "caption": "JS Circuits animation of circuit 2"
          },
          {
            "title": "Bench, phase 1: the circuit without a microcontroller",
            "label": "Build it",
            "text": "Built the op-amp circuit on a breadboard in the lab and switched the pulses by hand, reading the transient on the oscilloscope, still without a pulse generator.",
            "video": "/videos/pacemaker/bench-hand-pulses.mp4",
            "poster": "/videos/pacemaker/bench-hand-pulses.jpg",
            "caption": "Pulsing the circuit by hand, phase 1"
          },
          {
            "title": "Bench, phase 2: an STM32 sets the beat",
            "label": "Add the STM32",
            "short": "Added an STM32 to generate the pulses. Its pins handle no more than 25 mA, so we switched through two BJTs: the first amplified the square wave but inverted it, the second inverted it back. A resistor stood in for the heart.",
            "text": "Added an STM32 to generate the pulses. Its pins handle no more than 25 mA, so we switched through two BJTs with pull-up resistors to a bench supply: the first amplified the square wave but inverted it, the second inverted it back. With the parts in my Arduino kit we used R1 = R2 = 6.8 kΩ and C = 10 µF for a transient of about 1 s, with a resistor standing in for the heart.",
            "video": "/videos/pacemaker/bench-stm32-first.mp4",
            "poster": "/videos/pacemaker/bench-stm32-first.jpg",
            "caption": "STM32 driving the two-BJT stage"
          },
          {
            "title": "Bench, phase 3: tuning the pulse",
            "label": "Tune the pulse",
            "text": "Changed the supply voltage, R1, R2 and C, and the pulse timing in code. The circuit produced transients of any amplitude, time constant and pulse rate.",
            "video": "/videos/pacemaker/bench-phase3-tuning.mp4",
            "poster": "/videos/pacemaker/bench-phase3-tuning.jpg",
            "caption": "Changing the pulse rate from code"
          }
        ]
      }
    ]
  },
  {
    "slug": "personal",
    "title": "Personal projects",
    "groupLabel": "Type",
    "filterByGroup": false,
    "intro": "Things I take apart and build in my own time.",
    "note": null,
    "tile": {
      "image": null,
      "hint": "Photo: the Millennium Falcon"
    },
    "projects": [
      {
        "slug": "lego-millennium-falcon",
        "title": "LEGO Millennium Falcon",
        "group": "Build",
        "when": "[Year]",
        "role": "Personal project",
        "tags": [
          "LEGO"
        ],
        "summary": "Built while I was recovering from a broken back. Yes, the huge one.",
        "goal": null,
        "did": "I built the LEGO Millennium Falcon when I broke my back. [Which set, and how long it took.]",
        "result": null,
        "metrics": [],
        "image": null,
        "gallery": [],
        "model3d": null
      },
      {
        "slug": "fridge-transformer-teardown",
        "title": "Fridge transformer teardown",
        "group": "Teardown",
        "when": "[Year]",
        "role": "Personal project",
        "tags": [
          "Electrical"
        ],
        "summary": "I took apart the transformer of a fridge.",
        "goal": null,
        "did": "[Why you opened it and what you did with it.]",
        "result": null,
        "metrics": [],
        "image": null,
        "gallery": [],
        "model3d": null
      }
    ]
  }
];

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}
