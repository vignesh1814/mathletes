// Site content. Everything the pages show comes from here so real club data can
// replace it without touching components.
//
// `source` marks facts taken from public pages (URL kept for checking).
// `sample: true` marks demo entries made up for the prototype. Pages label them
// "Sample" and they must be replaced before launch.

export type Sourced = { source?: string };
export type Sample = { sample?: boolean };

export const college = {
  name: "Vallurupalli Nageswara Rao Vignana Jyothi Institute of Engineering and Technology",
  short: "VNRVJIET",
  city: "Bachupally, Hyderabad",
  address: "Vignana Jyothi Nagar, Pragathi Nagar, Bachupally, Hyderabad, Telangana",
  mapsQuery: "VNR Vignana Jyothi Institute of Engineering and Technology, Bachupally, Hyderabad",
  affiliation: "Autonomous, affiliated to JNTU Hyderabad, approved by AICTE",
  campus: "21-acre campus",
  branches: [
    "Artificial Intelligence and Data Science",
    "Automobile Engineering",
    "Civil Engineering",
    "Computer Science and Business Systems",
    "Computer Science and Engineering",
    "CSE (AI and Machine Learning)",
    "CSE (Cyber Security)",
    "CSE (Data Science)",
    "CSE (Internet of Things)",
    "Electronics and Communication Engineering",
    "Electrical and Electronics Engineering",
    "Electronics and Instrumentation Engineering",
    "Information Technology",
    "Mechanical Engineering",
  ],
  source: "https://en.wikipedia.org/wiki/Vnrvjiet",
} as const;

export const club = {
  name: "Mathletes",
  tagline: "We learn MATLAB by using it.",
  summary:
    "Mathletes is the student club led by VNRVJIET's MATLAB Student Ambassador. We run hands-on sessions, help members finish MathWorks Onramps, build projects together and take part in MathWorks student competitions. Any branch, any year.",
  ambassadorRole: {
    text: "The MATLAB Student Ambassador is a paid MathWorks role for a bachelor's or master's student, about five hours a week, promoting MATLAB and Simulink on campus.",
    source: "https://cse.noticebard.com/general/matlab-ambassador-at-vnr-vignan-jyothi/amp",
  },
  // TODO(owner): real contact details
  email: null as string | null,
  instagram: null as string | null,
  linkedin: null as string | null,
};

export type Role = "core" | "member" | "alumni" | "admin";

export type Links = { linkedin?: string; github?: string; central?: string; site?: string; instagram?: string };

export const TEAMS = ["Leads", "Technical", "Events", "Content and design", "Outreach"] as const;

export type Person = Sample & {
  name: string;
  position: string;
  team: (typeof TEAMS)[number];
  branch: string;
  year: 1 | 2 | 3 | 4;
  role: Role;
  focus: string;
  /** academic year the person served in, e.g. "2026-27" */
  cohort: string;
  /** only with the member's consent; a generated portrait is shown otherwise */
  photo?: string;
  links?: Links;
};

export const faculty: (Sample & { name: string; title: string; department: string }) | null = null; // TODO(owner)

export const team: Person[] = [
  { sample: true, cohort: "2026-27", name: "Sample Lead", position: "MATLAB Student Ambassador", team: "Leads", branch: "ECE", year: 3, role: "admin", focus: "Runs the club with MathWorks. Ask about Simulink and signal processing.", links: { linkedin: "#", central: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Co-lead", position: "Club co-lead", team: "Leads", branch: "EEE", year: 3, role: "core", focus: "Control systems, plans the workshop calendar.", links: { linkedin: "#", github: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member A", position: "Technical lead", team: "Technical", branch: "CSE (AI and ML)", year: 3, role: "core", focus: "Deep Learning Toolbox", links: { linkedin: "#", github: "#", central: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member B", position: "Workshop mentor", team: "Technical", branch: "Mechanical", year: 2, role: "core", focus: "Simscape, vehicle dynamics", links: { linkedin: "#", github: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member C", position: "Events lead", team: "Events", branch: "IT", year: 3, role: "core", focus: "Contest logistics", links: { linkedin: "#", instagram: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member D", position: "Content lead", team: "Content and design", branch: "CSE", year: 2, role: "core", focus: "Articles, figures", links: { linkedin: "#", site: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member E", position: "Outreach lead", team: "Outreach", branch: "EIE", year: 2, role: "core", focus: "Department tie-ups", links: { linkedin: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member F", position: "Member", team: "Technical", branch: "CSE (Data Science)", year: 1, role: "member", focus: "MATLAB Onramp", links: { github: "#" } },
  { sample: true, cohort: "2026-27", name: "Sample Member G", position: "Member", team: "Events", branch: "Civil", year: 2, role: "member", focus: "Mapping Toolbox" },
  { sample: true, cohort: "2025-26", name: "Sample Alum", position: "Former ambassador", team: "Leads", branch: "ECE", year: 4, role: "alumni", focus: "Now in industry", links: { linkedin: "#" } },
  { sample: true, cohort: "2025-26", name: "Sample Alum B", position: "Former technical lead", team: "Technical", branch: "EEE", year: 4, role: "alumni", focus: "Power electronics in Simulink", links: { linkedin: "#", github: "#" } },
];

export type Project = Sample & {
  slug: string;
  title: string;
  /** one sentence: what came out of it */
  result: string;
  summary: string;
  /** longer write-up paragraphs for the project page */
  body: string[];
  toolboxes: string[];
  authors: string[];
  year: number;
  featured?: boolean;
  /** path to a figure exported from MATLAB; a generated plot is shown until then */
  cover?: string;
  repo?: string;
};

export const projects: Project[] = [
  {
    sample: true,
    slug: "minidrone-line",
    featured: true,
    title: "Line-following minidrone in Simulink",
    result: "Followed the practice track in simulation at 0.4 m/s without leaving the line.",
    summary: "A Simulink model that follows a track from the downward camera of a Parrot Mambo, built for the MathWorks Minidrone Competition format.",
    body: [
      "The team started from the MathWorks parrotMinidroneCompetition template and replaced the image-processing subsystem. A colour threshold finds the line, a regionprops step gives its centroid and angle, and a small state machine handles straight runs, turns and the landing circle.",
      "Most of the time went into tuning the yaw controller in simulation before touching hardware. Logging the line angle against yaw rate showed the first controller overshooting on sharp turns; a rate limit fixed it.",
    ],
    toolboxes: ["Simulink", "Aerospace Blockset", "Image Processing Toolbox"],
    authors: ["Sample Lead", "Sample Member B"],
    year: 2026,
  },
  {
    sample: true,
    slug: "ecg-noise",
    title: "Cleaning ECG signals with adaptive filters",
    result: "Cut mains hum by 38 dB while keeping QRS peaks within 2% of the clean reference.",
    summary: "Removing 50 Hz mains hum and baseline wander from public ECG recordings, comparing an LMS filter against a notch-plus-highpass chain.",
    body: [
      "Recordings come from the public MIT-BIH arrhythmia database. Synthetic 50 Hz hum and baseline drift were added so the clean signal is known.",
      "A fixed IIR notch with a 0.5 Hz highpass works well when the mains frequency is stable. The LMS filter, fed a reference sinusoid, tracks drift in the mains frequency and wins when it wanders.",
    ],
    toolboxes: ["Signal Processing Toolbox", "DSP System Toolbox"],
    authors: ["Sample Member A"],
    year: 2026,
  },
  {
    sample: true,
    slug: "bus-load",
    title: "Predicting campus bus load",
    result: "Predicted next-week ridership per trip within 6 riders on average.",
    summary: "Regression on two semesters of ride counts by route and hour, to suggest which trips need a second bus.",
    body: [
      "Ride counts were logged by hand for two semesters on four routes. Features are hour, weekday, route, exam week and rain.",
      "A gradient-boosted tree model from the Regression Learner app beat a linear model clearly on the Monday 8 AM peaks, which are the trips that actually overflow.",
    ],
    toolboxes: ["Statistics and Machine Learning Toolbox"],
    authors: ["Sample Member C"],
    year: 2025,
  },
  {
    sample: true,
    slug: "solar-mppt",
    title: "MPPT for a rooftop solar panel",
    result: "Tracked the maximum power point within 1.5% under moving cloud cover in simulation.",
    summary: "Perturb-and-observe maximum power point tracking modelled in Simscape Electrical and checked against measured panel data.",
    body: [
      "The panel model was fitted to I-V curves measured on the department roof at three irradiance levels.",
      "Plain perturb-and-observe oscillates around the peak; a variable step size based on the power slope settles faster and loses less energy when clouds pass.",
    ],
    toolboxes: ["Simscape Electrical", "Simulink"],
    authors: ["Sample Co-lead"],
    year: 2025,
  },
];

export type ClubEvent = Sample & Sourced & {
  slug: string;
  title: string;
  date: string; // ISO
  time?: string;
  venue: string;
  kind: "Workshop" | "Talk" | "Contest" | "Social";
  summary: string;
  external?: boolean; // run by another body, listed for members
};

export const events: ClubEvent[] = [
  {
    slug: "matlab-toolboxes-2023",
    title: "Exploring MATLAB and its toolboxes for research and academics",
    date: "2023-10-17",
    time: "2:00 to 5:00 PM",
    venue: "IoT Lab, P-202, PG Block",
    kind: "Talk",
    summary:
      "Session by Ramana Anchuri, Education Technical Evangelist at MathWorks Hyderabad, organised by the IEEE VNRVJIET Student Branch and SPS chapter with the ECE department. Covered the campus-wide licence, MATLAB in teaching, and MathWorks Excellence in Innovation projects.",
    source: "https://events.vtools.ieee.org/m/381362",
  },
  {
    slug: "minidrone-india-2026",
    title: "MathWorks Minidrone Competition, India 2026",
    date: "2026-11-05",
    venue: "MathWorks India, Bangalore",
    kind: "Contest",
    summary:
      "Teams of 2 to 4 design a line-follower for a minidrone in Simulink. No entry fee and free MathWorks software. Applications closed 20 October; simulation submissions due 5 November 2026.",
    external: true,
    source: "https://uk.mathworks.com/academia/student-competitions/minidrones.html",
  },
  { sample: true, slug: "onramp-sprint", title: "Onramp sprint: MATLAB Onramp in one evening", date: "2026-12-10", time: "4:30 to 7:00 PM", venue: "Seminar hall, to be confirmed", kind: "Workshop", summary: "Bring a laptop. We work through MATLAB Onramp together and help anyone who gets stuck. You leave with the completion certificate." },
  { sample: true, slug: "simulink-basics", title: "Simulink from zero: modelling a DC motor", date: "2027-01-08", time: "4:30 to 6:30 PM", venue: "EEE lab, to be confirmed", kind: "Workshop", summary: "Build a DC motor model block by block, tune a PI speed controller, and compare the response with the textbook result." },
];

export type Resource = Sourced & {
  title: string;
  kind: "Onramp" | "Course" | "Community" | "Competition" | "Access";
  blurb: string;
  href: string;
  free: boolean;
};

export const resources: Resource[] = [
  { title: "MATLAB Onramp", kind: "Onramp", blurb: "Get started quickly with the basics of MATLAB.", href: "https://www.mathworks.com/learn/tutorials/matlab-onramp.html", free: true, source: "https://au.mathworks.com/campaigns/offers/onramp-collection.html" },
  { title: "Simulink Onramp", kind: "Onramp", blurb: "Get started quickly with the basics of Simulink.", href: "https://www.mathworks.com/learn/tutorials/simulink-onramp.html", free: true, source: "https://au.mathworks.com/campaigns/offers/onramp-collection.html" },
  { title: "Machine Learning Onramp", kind: "Onramp", blurb: "Learn the basics of practical machine learning methods for classification problems.", href: "https://www.mathworks.com/learn/tutorials/machine-learning-onramp.html", free: true, source: "https://au.mathworks.com/campaigns/offers/onramp-collection.html" },
  { title: "Deep Learning Onramp", kind: "Onramp", blurb: "Get started quickly using deep learning methods to perform image recognition.", href: "https://www.mathworks.com/learn/tutorials/deep-learning-onramp.html", free: true, source: "https://au.mathworks.com/campaigns/offers/onramp-collection.html" },
  { title: "MATLAB Online", kind: "Access", blurb: "Run MATLAB in the browser. Sign in with your college email to use the campus licence where available.", href: "https://matlab.mathworks.com", free: true },
  { title: "MATLAB Central", kind: "Community", blurb: "Answers, File Exchange and Cody coding problems from the MATLAB community.", href: "https://www.mathworks.com/matlabcentral/", free: true },
  { title: "Minidrone Competitions", kind: "Competition", blurb: "Model, simulate and fly a line-following minidrone in Simulink. Teams of 2 to 4, no fees.", href: "https://www.mathworks.com/academia/student-competitions/minidrones.html", free: true, source: "https://uk.mathworks.com/academia/student-competitions/minidrones.html" },
];

export const joinSteps = [
  { title: "Fill the form", text: "Name, branch, year and your college email. Nothing else is required." },
  { title: "Finish MATLAB Onramp", text: "It is free and self-paced. Send the certificate link with your form or bring it to the first session." },
  { title: "Come to a session", text: "Core members confirm you after your first session, and your profile goes live once you agree to show it." },
];

export type Puzzle = {
  id: string;
  week: string;
  title: string;
  prompt: string;
  code?: string;
  hint: string;
  /** sha-256 of "mathletes:" + the answer, so the answer is not sitting in the page source */
  answerHash: string;
};

export const puzzles: Puzzle[] = [
  {
    id: "magic-eig",
    week: "Week 1",
    title: "The loudest eigenvalue",
    prompt: "Build a 4-by-4 magic square and find its largest eigenvalue. Enter the number.",
    code: "A = magic(4);\nmax(eig(A))",
    hint: "Every row of a magic square sums to the same value. What does that make the vector of ones?",
    answerHash: "db26de4b12a273dca279752b67fa91f9f467ed46d77ee8003f3e109be63fb6cd",
  },
  {
    id: "prime-sum",
    week: "Week 2",
    title: "Primes under a thousand",
    prompt: "Add up every prime number below 1000. One line of MATLAB is enough.",
    code: "sum(primes(1000))",
    hint: "primes(n) returns all primes less than or equal to n.",
    answerHash: "eb428b6ecbde6963f368ca56fef83078f6bc61f235aea3a8d8be45327f58670d",
  },
  {
    id: "factorial-zeros",
    week: "Week 3",
    title: "Zeros at the end of 100!",
    prompt: "How many zeros does 100 factorial end with? factorial(100) in double precision will not tell you directly, so think, or use sym.",
    code: "s = char(factorial(sym(100)));\nnumel(s) - numel(strip(s, 'right', '0'))",
    hint: "Each trailing zero needs a factor of 10, and 5s are rarer than 2s.",
    answerHash: "fbfd7845c606351865927ebef7f3f58ecb1dda81c8bd717235395719e30059ec",
  },
];
