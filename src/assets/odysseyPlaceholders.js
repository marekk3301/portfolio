/*
  Placeholder content for Odyssey of the Mind project pages.

  Every field below is optional in odyssey.json: a project that leaves one out
  shows the placeholder instead. To fill a page in, copy the field into that
  project's entry in odyssey.json and replace the text.

  Files live in public/assets/odyssey/<season end year>/, e.g. 2015/16 -> public/assets/odyssey/2016/.
  Every path in odyssey.json (src, model, drawing) is relative to public/assets/odyssey.

  Figures are { "caption": "...", "src": "2016/team.jpg", "ar": "4/3" }.
  Without "src" a dashed placeholder box is shown.
  "ar" is the box's aspect ratio (only used for placeholders, real images keep their own).

  Fields in odyssey.json:
    id, role ("member" | "coach"), season, title, problem, category, division,
    worldFinals (true | false), accent (colour for the hologram and timeline),
    lede, cost_limit, score, placement, team, coaches, keyPhoto,
    vehicles     list of the season's vehicles (usually 1, up to 3); the Technical tab switches between them.
                 Each vehicle (every field optional, missing ones use VEHICLE_PLACEHOLDER below):
                   name       the vehicle's own name
                   model      path to an .stl file, e.g. "2016/pojazd.stl" (missing = placeholder vehicle)
                   modelUp    which axis of the .stl points up: "z" (default, most CAD exports), "y" or "x"
                   spec       [["Label", "value"], ...] rows next to the 3D view
                   specNote   small note under the spec rows
                   drawing    { "src": "2016/drawing.pdf", "caption": "..." } (.png, .jpg, .svg or .pdf)
    buildLog     shared by all vehicles,
    video        YouTube embed URL,
    performanceSpec, script, scriptNotes, rehearsalPhoto, costumes,
    trip         World Finals: location, dates, placement, distance, days
*/

// Defaults for each entry in a project's "vehicles" list
export const VEHICLE_PLACEHOLDER = {
    model: null,
    modelUp: "z",
    spec: [
        ["Dimensions", "2200 × 1320 mm"],
        ["Distance to travel", "— m"],
        ["Drive", "—"],
        ["Power", "—"],
        ["Frame", "—"],
        ["CAD", "—"],
    ],
    specNote: null,
    drawing: { src: "drawing-placeholder.png" },
};

const PLACEHOLDERS = {
    lede: "One or two sentences on the problem and your team's answer to it. What did the vehicle have to do, and what story did the performance tell?",
    cost_limit: "— $", 
    score: "—",
    placement: "—",
    team: ["Member A", "Member B", "Member C", "Member D", "Member E", "Member F", "Member G"],
    coaches: ["Coach 1", "Coach 2"],
    keyPhoto: { caption: "", ar: "4/3" },

    vehicles: [{}],   // one placeholder vehicle


    buildLog: [
        {
            month: "Sep", week: "Week 01", title: "Reading the problem",
            text: "What the long-term problem asked for, the limits in the rulebook (size, budget, materials) and how the team interpreted them. Include the first sketches and the ideas you threw away.",
            figures: [{ caption: "Whiteboard session" }, { caption: "First concept sketch" }],
        },
        {
            month: "Nov", week: "Week 09", title: "First prototype",
            text: "The first version that actually moved. What it was made of, what broke, and what you learned from it. A short note on the CAD work: what you modelled before cutting anything.",
            figures: [{ caption: "Chassis on the bench" }, { caption: "CAD screenshot" }, { caption: "Drive test" }],
        },
        {
            month: "Jan", week: "Week 18", title: "Testing and redesign",
            text: "Runs on the real course, measurements, and the changes they forced. Good place for a before/after pair and a table of test results.",
            figures: [{ caption: "Before" }, { caption: "After" } ],
        },
        {
            month: "Mar", week: "Week 26", title: "Competition build",
            text: "The final vehicle as it went to the competition: weight, finish, how it was transported and set up within the time limit.",
            figures: [{ caption: "Final vehicle" }, { caption: "Packed for transport" }],
        },
    ],

    video: null,
    performanceSpec: [
        ["Time limit", "8:00"],
        ["Incl.", "Setup"],
        ["Cast", "—"],
        ["Venue", "—"],
        ["Style score", "—"],
    ],

    // type: "scene" (heading, optional num), "action", "character", "paren", "line"
    script: [
        { type: "scene", text: "1. [Location] — [Time of day]", num: "1." },
        { type: "action", text: "Lights up. The vehicle sits centre stage under a sheet. [Stage direction describing who is where.]" },
        { type: "character", text: "Narrator" },
        { type: "line", text: "[Opening line that sets up the problem the team has to solve.]" },
        { type: "character", text: "Character A" },
        { type: "paren", text: "(stepping forward)" },
        { type: "line", text: "[Line of dialogue.]" },
        { type: "character", text: "Character B" },
        { type: "line", text: "[Reply. This is where the vehicle's first task is introduced.]" },
        { type: "action", text: "The sheet is pulled away. The vehicle drives to the first mark. [Note any cue the team used for timing.]" },
        { type: "scene", text: "2. [Location]", num: "2." },
        { type: "action", text: "[Scene change. How the set was rearranged and by whom.]" },
        { type: "character", text: "Narrator" },
        { type: "line", text: "[Line of dialogue.]" },
    ],
    scriptNotes: [
        "Use this column for the story behind the script: where the idea came from, how the plot tied into the problem's required elements, and what changed between rehearsals and the final run.",
    ],
    rehearsalPhoto: { caption: "Rehearsal", ar: "16/9" },

    costumes: [
        { caption: "Sketch · character A" }, { caption: "Build · character A" },
        { caption: "Sketch · character B" }, { caption: "Build · character B" },
        { caption: "Backdrop design" }, { caption: "Backdrop painted" },
        { caption: "Prop" }, { caption: "Full cast on stage" },
    ],

    trip: {
        location: "City, State",
        dates: "May —",
        placement: "— / —",
        distance: "— km",
        days: [
            {
                label: "Day 00", title: "Travel",
                text: "Packing the vehicle and set for the flight, getting through the airport with oversized cases, arrival.",
                figures: [{ caption: "Cases at the airport" }, { caption: "First look at campus" }, { caption: "Team on arrival" }],
            },
            {
                label: "Day 01", title: "Opening ceremony",
                text: "Pin trading, meeting teams from other countries, the parade.",
                figures: [{ caption: "Opening ceremony" }, { caption: "Pin trading" }, { caption: "Our delegation" }],
            },
            {
                label: "Day 02", title: "Competition", highlight: true,
                text: "Setup, the eight minutes on stage, the spontaneous problem. What went right and what didn't.",
                figures: [{ caption: "On stage" }, { caption: "Spontaneous room" }, { caption: "After the run" }],
            },
            {
                label: "Day 03", title: "Results",
                text: "Awards, final placement, and the trip home.",
                figures: [{ caption: "Awards" }, { caption: "Scoreboard" }, { caption: "Last day" }],
            },
        ],
    },
};

// Project entry with every missing field filled from the placeholders
export const withPlaceholders = (project) => {
    const vehicles = project.vehicles && project.vehicles.length > 0 ? project.vehicles : PLACEHOLDERS.vehicles;
    return {
        ...PLACEHOLDERS,
        ...project,
        vehicles: vehicles.map((vehicle, i) => ({
            ...VEHICLE_PLACEHOLDER,
            name: `Vehicle ${String(i + 1).padStart(2, "0")}`,
            ...vehicle,
        })),
        trip: { ...PLACEHOLDERS.trip, ...(project.trip || {}) },
    };
};

export default PLACEHOLDERS;
