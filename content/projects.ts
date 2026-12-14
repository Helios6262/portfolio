// All project content lives here. One entry per project.
// Text inside [brackets] is still to confirm and shows highlighted while the site is in draft mode.
// To add a picture: put the file in public/images/ and set image: "/images/your-file.jpg".

export type Metric = { value: string; label: string };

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
  gallery: string[];      // extra pictures
  model3d: string | null; // path to a .glb file, for later
};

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
        "gallery": [],
        "model3d": null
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
      "image": null,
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
        "group": "[Course]",
        "when": "[Mar 2025]",
        "role": "Voluntary assignment, then a lab build in a team of three",
        "tags": [
          "Op-amp circuit",
          "STM32",
          "BJT switching",
          "Breadboard",
          "MATLAB"
        ],
        "summary": "Took a voluntary pacemaker-circuit assignment off paper and onto a breadboard, with the pulses timed by an STM32.",
        "goal": "Build the op-amp pacemaker circuit from the voluntary assignment on a breadboard and control its pulses with an STM32.",
        "did": "Built it in the lab over a few hours with two classmates and a lecturer. The STM32 pins handle no more than 25 mA, so we drove the output through two BJTs with pull-up resistors to a bench supply: the first amplified the square wave but inverted it, the second inverted it back, giving the microcontroller's square wave at the supply's amplitude. Working with the parts in my Arduino kit, we set R1 = R2 = 6.8 kΩ and C = 10 µF, values from a teammate's MATLAB script for a transient of about 1 s, and replaced the voltmeter at Vo with a resistor standing in for the heart.",
        "result": "It worked. By changing the supply voltage, R1, R2 and C, and the pulse timing in the microcontroller code, we could produce transients of any amplitude, time constant and pulse rate (ppm).",
        "metrics": [
          {
            "value": "25 mA",
            "label": "STM32 pin limit, protected by a two-BJT stage"
          },
          {
            "value": "10 µF",
            "label": "C, with R1 = R2 = 6.8 kΩ"
          },
          {
            "value": "≈ 1 s",
            "label": "Designed transient"
          }
        ],
        "image": null,
        "gallery": [],
        "model3d": null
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
