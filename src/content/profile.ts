// Single source of truth for everything on the site.
// Dates were converted from the Solar Hijri calendar on the original résumé.
// Each Persian month maps to the Gregorian month it begins in, which keeps the
// durations identical to the résumé's.

export const profile = {
  name: { first: "Danyal", last: "Moghadam Doust", fa: "دانیال مقدم دوست" },
  role: "Power electrical engineer",
  focus: "Power systems × machine learning",
  location: "Ahvaz, Khuzestan, Iran",
  email: "moghadam_danyal@elec.iust.ac.ir",
  // Fill these in and the links appear in the header and contact section.
  links: {
    linkedin: "",
    github: "https://github.com/Danyalmoghadam",
    scholar: "",
  },
  languages: ["Persian (native)", "English (advanced)", "Arabic (advanced)"],
};

// The résumé's "as of" month; ongoing tenures are measured from here until the browser takes over.
export const resumeAsOf = "2026-05";

export type Track = "industry" | "academia" | "education";

export type Stop = {
  role: string;
  org: string;
  place: string;
  start: string; // YYYY-MM
  end?: string; // YYYY-MM, omitted while ongoing
  track: Track;
  note?: string;
};

export const journey: Stop[] = [
  {
    role: "AI instructor",
    org: "National Iranian Drilling Company",
    place: "Ahvaz",
    start: "2026-04",
    track: "industry",
    note: "Teaching applied AI at Iran's national drilling company.",
  },
  {
    role: "Power electrical engineer",
    org: "Tasha Machine Manufacturing",
    place: "Ahvaz",
    start: "2025-11",
    track: "industry",
  },
  {
    role: "Power electrical engineer",
    org: "Arman Sakht & Energy Karun",
    place: "Ahvaz",
    start: "2024-11",
    end: "2025-08",
    track: "industry",
  },
  {
    role: "Electrical power engineer",
    org: "Mersa Energy Communication Development",
    place: "Tehran",
    start: "2023-12",
    end: "2024-09",
    track: "industry",
  },
  {
    role: "MSc, Electrical power engineering",
    org: "Iran University of Science and Technology",
    place: "Tehran",
    start: "2022-09",
    end: "2024-09",
    track: "education",
    note: "GPA 18.28 / 20.",
  },
  {
    role: "Teaching assistant",
    org: "Iran University of Science and Technology",
    place: "Tehran",
    start: "2023-09",
    end: "2023-12",
    track: "academia",
  },
  {
    role: "Electrical engineer, R&D intern",
    org: "MAPNA Group · MEMNCO",
    place: "Tehran",
    start: "2023-04",
    end: "2023-09",
    track: "industry",
    note: "University-sponsored placement. Researched and wrote design reports for distribution and sub-transmission substations.",
  },
  {
    role: "BSc, Electrical power engineering",
    org: "Shahid Chamran University of Ahvaz",
    place: "Ahvaz",
    start: "2017-09",
    end: "2021-09",
    track: "education",
    note: "GPA 16.8 / 20.",
  },
  {
    role: "Teaching assistant",
    org: "Shahid Chamran University of Ahvaz",
    place: "Ahvaz",
    start: "2020-09",
    end: "2020-12",
    track: "academia",
  },
  {
    role: "Electrical technician, intern",
    org: "Maroun Oil & Gas Production Company",
    place: "Ahvaz",
    start: "2020-05",
    end: "2020-08",
    track: "industry",
    note: "Internship.",
  },
];

export type Paper = { year: number; title: string; venue?: string };

export const publications: Paper[] = [
  {
    year: 2026,
    title:
      "Forecasting EV Charging Load with a Temporal Fusion Transformer: A Multi-Horizon and Interpretable Approach with Environmental Features",
  },
  {
    year: 2025,
    title:
      "Joint Optimization of Charging Station Selection and Dynamic Charging Price: A Predictive Deep Reinforcement Learning Approach",
  },
  {
    year: 2024,
    title:
      "Parametric Analysis of a Sawdust-Powered Biomass CHP System: Effects on Sustainability and Performance",
    venue: "International Journal of Energy for a Clean Environment · Begell House",
  },
];

export type Project = { year?: number; title: string; tags: string[] };

export const projects: Project[] = [
  { year: 2026, title: "LLM-based chatbot for data analysis", tags: ["LLM", "Analytics"] },
  { year: 2026, title: "Hybrid RAG pipeline over a Persian FAQ knowledge base", tags: ["RAG", "FAISS"] },
  { year: 2025, title: "EV charging price optimisation with deep reinforcement learning", tags: ["Deep RL", "EV"] },
  { year: 2024, title: "EV charging load forecasting on the power grid with deep learning", tags: ["Deep learning", "Forecasting"] },
  { year: 2024, title: "Short-circuit fault resistance estimation in solar cells", tags: ["Machine learning", "PV"] },
  { year: 2023, title: "Electric load forecasting with XGBoost", tags: ["XGBoost", "Forecasting"] },
  { year: 2023, title: "Survey of machine-learning methods for electric load forecasting", tags: ["Review", "Forecasting"] },
  { year: 2021, title: "Inter-turn short-circuit faults and induction-motor control techniques", tags: ["Drives", "Fault analysis"] },
  { title: "Smart assistant design", tags: ["AI assistant"] },
];

export const recognition = [
  { year: 2024, title: "Member, Iran's National Elites Foundation" },
];

export const training = [
  { year: 2022, title: "HSE certificate", org: "Iran University of Science and Technology" },
  { year: 2021, title: "Python programming, 3 months", org: "IEEE Student Branch, Tarbiat Modares University" },
];

// Levels are the ones stated on the résumé; items without one are omitted from rating.
export const toolkit: { group: string; items: { name: string; level?: "Advanced" | "Intermediate" | "Proficient" }[] }[] = [
  {
    group: "Power systems",
    items: [
      { name: "ETAP", level: "Advanced" },
      { name: "DIgSILENT PowerFactory", level: "Intermediate" },
      { name: "MATLAB", level: "Advanced" },
      { name: "AutoCAD", level: "Advanced" },
      { name: "DIALux lighting design", level: "Proficient" },
    ],
  },
  {
    group: "Machine learning",
    items: [
      { name: "Python", level: "Advanced" },
      { name: "Machine & deep learning", level: "Proficient" },
      { name: "Deep reinforcement learning" },
      { name: "Transformers & LLM applications" },
      { name: "RAG · FAISS · Hugging Face" },
    ],
  },
  {
    group: "Delivery",
    items: [
      { name: "Microsoft Project", level: "Advanced" },
      { name: "Microsoft Visio", level: "Advanced" },
      { name: "Excel · Word · PowerPoint", level: "Advanced" },
    ],
  },
];

// Portfolio slots. Add an href to a slot and it turns into a live link.
export type CaseStudy = { title: string; summary: string; tags: string[]; href?: string; kind?: string };

export const caseStudies: CaseStudy[] = [
  {
    title: "Hybrid RAG over a Persian FAQ",
    summary:
      "Retrieval-augmented generation built from scratch in Python: FAISS vector search blended with TF-IDF keywords over 134 Persian Q&A pairs, answered through the Hugging Face Inference API.",
    tags: ["Python", "RAG", "FAISS"],
    href: "https://github.com/Danyalmoghadam/RAG-first-project",
    kind: "Open source · GitHub",
  },
  {
    title: "EV charging load forecasting",
    summary: "Temporal Fusion Transformer forecasts with weather features, from data pipeline to interpretable horizons.",
    tags: ["Deep learning", "Grid"],
  },
  {
    title: "Dynamic charging price agent",
    summary: "A deep-RL agent that steers drivers to stations and sets prices jointly.",
    tags: ["Deep RL", "Pricing"],
  },
  {
    title: "Substation design work",
    summary: "Selected distribution and sub-transmission design studies.",
    tags: ["ETAP", "Substations"],
  },
];
