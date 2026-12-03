// All page copy lives here. Values in [square brackets] are placeholders
// carried over from the design and still need real details.

export const site = {
  bookingUrl: "[YOUR BOOKING LINK]",
  email: "[hello@gluonforce.com]",
  legal: "[Registered company details]",
};

export const nav = [
  { label: "Services", href: "#services" },
  { label: "How it works", href: "#process" },
  { label: "Sri Lanka", href: "#srilanka" },
];

// The eight nodes orbiting the hero atom
export const nodes = [
  { title: "AI Engineering", body: "Custom LLM apps, agents and integrations, built into your product." },
  { title: "AI Automation", body: "Repetitive workflows mapped, automated and monitored end to end." },
  { title: "Embedded Talent", body: "Vetted Sri Lankan professionals who join your team and tools." },
  { title: "Data & ML", body: "Pipelines, analytics and models that turn data into decisions." },
  { title: "Full-stack Development", body: "Web and mobile products shipped by dedicated developers." },
  { title: "QA & Testing", body: "Manual and automated testing that keeps every release safe." },
  { title: "Product Design", body: "UX and UI designers who make complex tools feel simple." },
  { title: "DevOps & Cloud", body: "Infrastructure and CI/CD kept fast, secure and cost-aware." },
];

export const roles = [
  "ML engineers",
  "Full-stack developers",
  "Data engineers",
  "AI automation",
  "QA & test",
  "Product designers",
  "DevOps Engineers"
];

export const services = [
  {
    color: "var(--accent)",
    title: "AI workflows",
    body: "We map how work really moves through your business, then build agents and automations that take the repetitive parts off your team’s plate.",
    points: [
      "Process audit and automation map",
      "LLM agents wired into your existing stack",
      "Monitoring, evaluation and ongoing tuning",
    ],
  },
  {
    color: "var(--sky)",
    title: "Embedded Sri Lankan talent",
    body: "Vetted engineers, analysts and operators who join your tools, your stand-ups and your culture — as part of your team, not a ticket queue.",
    points: [
      "Developers, data and ML engineers",
      "Design, QA and operations specialists",
      "Hiring, payroll and compliance handled",
    ],
  },
  {
    color: "var(--accent-mid)",
    title: "Hybrid AI pods",
    body: "A small dedicated team that runs your AI workflows end to end — people in the loop where it matters, automation everywhere else.",
    points: [
      "One team that builds and operates",
      "Human review on high-stakes steps",
      "Scales up or down month to month",
    ],
  },
];

export const steps = [
  { n: "01", title: "Discovery call", body: "We learn your goals, stack and team, and where the friction is." },
  { n: "02", title: "Shortlist or blueprint", body: "Matched candidates or an automation plan in [X] days." },
  { n: "03", title: "Bind & onboard", body: "Your new people and workflows plug into the tools you already use." },
  { n: "04", title: "Scale with confidence", body: "Regular reviews keep quality up as the team and workload grow." },
];

// Where our teams sit, and the client countries the globe's lines run to
// (each line lands on a major city: Colombo, London, Los Angeles, Kuala Lumpur)
export const home = { country: "Sri Lanka", flag: "lk", lat: 6.93, lon: 79.86 } as const;

export const clients = [
  { country: "United Kingdom", flag: "gb", lat: 51.51, lon: -0.13 },
  { country: "United States", flag: "us", lat: 34.05, lon: -118.24 },
  { country: "Malaysia", flag: "my", lat: 3.14, lon: 101.69 },
] as const;

export const whyLanka = [
  { title: "Deep talent", body: "English-first engineers, analysts and designers from strong computing universities." },
  { title: "Time on your side", body: "At +5:30 we share the day with the UK and Malaysia, and work through the US night." },
  { title: "Senior people, sharper output", body: "Lower overheads put experienced hands on your work, so every hour goes further." },
];

// The contact panel: a few tappable questions instead of a blank form.
// The second question depends on the first answer.
export const brief = {
  need: {
    question: "What can we help you with?",
    options: ["AI workflows", "Embedded talent", "A hybrid AI pod", "Not sure yet"],
  },
  detail: {
    "AI workflows": {
      question: "Which work do you want off your team’s plate?",
      multi: true,
      options: ["Customer support", "Sales & leads", "Finance & admin", "Reporting & data", "Operations", "Something else"],
    },
    "Embedded talent": {
      question: "Which roles do you need?",
      multi: true,
      options: roles,
    },
    "A hybrid AI pod": {
      question: "What should the pod run for you?",
      multi: true,
      options: ["Support & operations", "Data & reporting", "Content & research", "Back-office admin", "Something else"],
    },
    "Not sure yet": {
      question: "What’s slowing your team down?",
      multi: false,
      options: ["Too much manual work", "Can’t hire fast enough", "Costs keep climbing", "Just exploring"],
    },
  } as Record<string, { question: string; multi: boolean; options: string[] }>,
  when: {
    question: "When would you like to start?",
    options: ["As soon as possible", "In 1–3 months", "Later this year", "Just exploring"],
  },
  reply: [
    { id: "whatsapp", label: "WhatsApp", hint: "Send this brief straight to our WhatsApp" },
    { id: "email", label: "Email", hint: "We’ll reply to your inbox" },
    { id: "call", label: "Book a call", hint: "Pick a 30-minute slot" },
  ],
} as const;
