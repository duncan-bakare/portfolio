/*
  Site content lives here so the HTML stays clean and the JavaScript can
  render sections from data (projects, modules).

  >>> Anything marked TODO needs your real details before you submit. <<<
*/

const PROFILE = {
  name: "Duncan Bakare",
  email: "duncanbakare123@gmail.com",
  phone: "089 450 6237",
  location: "Dublin, Ireland",
  github: "duncan-bakare",
  linkedin: "https://www.linkedin.com/in/duncan-bakare",
};

/*
  Modules by year (no grades shown).
  note: optional line shown above the list.
*/
const EDUCATION = [
  {
    year: "Year 1",
    period: "2023 – 2024",
    note: "Computing with Language. I moved to the cloud computing stream from Year 2.",
    modules: [
      "Software Development 1",
      "Software Development 2",
      "Computer Architecture",
      "Operating Systems Fundamentals",
      "Database Fundamentals",
      "Discrete Mathematics 1",
      "Statistics",
      "Object Oriented Systems Analysis",
      "Visual Design & User Experience",
      "Critical Skills Development",
      "German",
    ],
  },
  {
    year: "Year 2",
    period: "2024 – 2025",
    modules: [
      "Client-side Web Development",
      "Advanced Database Technologies",
      "Database Administration & Analysis",
      "IT Scripting & Automation",
      "Network Fundamentals",
      "Routing & Switching Essentials",
      "Information Security",
      "Software Quality Assurance & Testing",
      "Discrete Mathematics 2",
      "IT Service Management",
      "Management Science",
      "Year 2 Team Project (distributed file system)",
    ],
  },
  {
    year: "Year 3",
    period: "2025 – 2026",
    note: "Semester 2 was a work placement at TU Dublin (January – May 2026).",
    modules: [
      "Public Cloud Architecting",
      "Architecting on the Public Cloud",
      "Big Data Technologies",
      "Operating Systems",
      "IT System Management",
      "Advanced Routing & Switching",
      "Digital Transformation",
      "Experiential Learning",
      "Work placement: AI & Cloud Software Engineering Intern",
    ],
  },
  {
    year: "Year 4",
    period: "2026 – 2027",
    note: "Current year.",
    modules: [
      "Deep Learning and MLOps",
      "Data Visualisation",
      "Private Cloud Architecture",
      "Enterprise Performance Architecture",
      "Systems Operations and Development",
      "Final Year Cloud Project",
    ],
  },
];

/*
  Projects. category values drive the filter buttons:
  cloud | ai | data | web | team
*/
const PROJECTS = [
  {
    id: "newslens",
    title: "NewsLens",
    context: "Personal project",
    period: "2026",
    status: "Live",
    categories: ["ai", "web", "cloud"],
    featured: true,
    // Optional screenshot: drop a file in assets/img/projects/ and set image (and imageAlt)
    image: "",
    imageAlt: "",
    chart: {
      label: "Analyse request time, measured in Chrome DevTools",
      unit: "s",
      bars: [
        { name: "First request", value: 6.7 },
        { name: "Cached repeat", value: 0.7 },
      ],
      headline: "About 9x faster",
    },
    summary:
      "A news bias and credibility analyser. Paste an article and it returns a bias rating, tone reading and a neutral summary.",
    metric: "Cached results return in about 0.7s, compared with about 6.7s uncached.",
    details: [
      "Built solo over about three months, from planning and architecture through to deployment.",
      "FastAPI backend calls the Claude Haiku API with custom prompts for bias classification, tone detection and neutral summarisation.",
      "Next.js and TypeScript frontend with animated components, including a bias spectrum needle and a tone meter.",
      "Supabase PostgreSQL caches previous analyses, which cut repeat API costs and response times.",
      "Frontend deployed on Vercel and backend on Railway.",
      "An API key accidentally committed to the README was caught by GitHub secret scanning. I rewrote the commit, force-pushed and rotated the key.",
    ],
    stack: ["Python", "FastAPI", "Claude API", "Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Vercel", "Railway"],
    links: { live: "https://newslens-tawny.vercel.app" },
  },
  {
    id: "fyp",
    title: "Policy enforcers vs automated sweepers",
    context: "Final year project, Year 4",
    period: "2026 – 2027",
    status: "In progress",
    categories: ["cloud"],
    image: "assets/img/projects/fyp-architecture.svg",
    imageAlt: "Diagram: a Terraform plan passes through an OPA policy gate before reaching AWS, and a scheduled sweeper removes expired resources afterwards.",
    summary:
      "Compares two ways of keeping short-lived cloud environments under control: blocking non-compliant deployments up front, or cleaning up expired resources afterwards.",
    metric: "Measured on deployment latency, policy block accuracy, cost difference and orphaned resources prevented.",
    details: [
      "Resources are provisioned through standard infrastructure-as-code modules with required tags: Owner, ExpirationTimestamp and CostCenter.",
      "Pre-deployment: an OPA policy written in Rego checks the Terraform plan output and blocks deployments that break the rules.",
      "Post-deployment: scheduled workers read CloudWatch metrics and tag expiry times, then tear resources down with OpenTofu or provider APIs.",
      "Multi-tenant isolation using scoped IAM roles.",
      "Supervised by Dr Shivani Jaswal. Semester 1 is the research phase, with weekly progress reports.",
    ],
    stack: ["AWS", "Terraform", "OpenTofu", "OPA / Rego", "CloudWatch", "IAM"],
    links: {},
  },
  {
    id: "river",
    title: "River level forecasting",
    context: "Personal project",
    period: "2026",
    status: "In progress",
    categories: ["cloud", "ai", "data"],
    summary:
      "An MLOps pipeline that collects public OPW river gauge readings and forecasts water levels on the River Dodder.",
    metric: "Built on a low-cost serverless setup using S3 and Lambda.",
    details: [
      "Scheduled ingestion of river gauge data for the Dodder, with the Suir planned as a second catchment.",
      "Forecasting model trained on historical levels, with a dashboard to show predictions against actual readings.",
      "Chose a serverless AWS setup (S3 and Lambda) over always-on hosting to keep running costs close to zero.",
    ],
    stack: ["Python", "AWS Lambda", "Amazon S3", "Machine learning"],
    links: {},
  },
  {
    id: "applegreen",
    title: "Applegreen business challenge",
    context: "Work placement, team of 4",
    period: "2026",
    status: "Placed 5th",
    categories: ["cloud", "team"],
    summary:
      "A team proposal for monitoring Applegreen's petrol station systems, presented to Applegreen as part of my placement.",
    metric: "Finished 5th of roughly 12 to 15 teams. I presented our proposal to Applegreen.",
    details: [
      "I led the tool selection and tech stack section, and drew the data flow diagram.",
      "Recommended Datadog over Prometheus because it needs less ongoing maintenance for a business without a large operations team.",
      "Our team argued for a lightweight agent on each site server, reporting back to a central dashboard.",
    ],
    stack: ["Datadog", "System design", "Presenting"],
    links: {},
  },
  {
    id: "hackathon",
    title: "Emergency department sample status",
    context: "TU Dublin, AWS and Tallaght Hospital hackathon",
    period: "October 2025",
    status: "Completed",
    categories: ["cloud", "team", "web"],
    summary:
      "A dashboard that lets emergency department doctors and nurses see the status of bloodwork samples without phoning the lab.",
    metric: "Built in about 24 hours by a team of 4. Hospital feedback was very positive.",
    details: [
      "I proposed the AWS architecture our team built on.",
      "I argued for periodic refresh rather than a continuous stream. It was simpler to build in the time and easier to restore to an earlier state, at some cost to data freshness.",
      "We settled the disagreement by checking each option against the time we had and what the hospital needed.",
      "Presented the finished dashboard to the judges, including the hospital's former CEO.",
    ],
    stack: ["AWS", "Dashboard design", "Teamwork"],
    links: {},
  },
  {
    id: "cnn",
    title: "Baseball player action classifier",
    context: "Deep Learning and MLOps, Year 4",
    period: "2026",
    status: "Completed",
    categories: ["ai"],
    summary:
      "A convolutional neural network that classifies baseball images by player role: pitcher, batter, catcher or fielder.",
    metric: "Trained on a dataset I collected and labelled myself, as pre-labelled datasets were not allowed.",
    details: [
      "Collected and labelled my own image dataset.",
      "Built and tuned a CNN in Keras and TensorFlow, comparing architectures and training runs.",
      "Documented the full workflow in a Jupyter notebook.",
    ],
    stack: ["Python", "TensorFlow", "Keras", "Jupyter"],
    links: {},
  },
  {
    id: "statcast",
    title: "Blue Jays vs Yankees Statcast dashboard",
    context: "Data Visualisation, Year 4",
    period: "2026",
    status: "Completed",
    categories: ["data"],
    image: "assets/img/projects/statcast-dashboard.jpg",
    imageAlt: "Tableau dashboard comparing Yankees and Blue Jays pitching: strike-zone heatmaps, pitch mix bars, weekly whiff rate and a hard-contact ranking.",
    summary:
      "An interactive Tableau dashboard comparing a full season of Statcast pitch and batting data for two MLB teams.",
    metric: "Built from full-season data pulled from Baseball Savant.",
    details: [
      "Picked a dataset other students were unlikely to use, instead of weather or transport data.",
      "Cleaned and shaped full-season Statcast data before building the dashboard.",
      "Designed interactive filters so a viewer can compare teams, players and pitch types.",
    ],
    stack: ["Tableau", "Data cleaning", "Dashboard design"],
    links: {},
  },
  {
    id: "dfs",
    title: "Distributed file system",
    context: "Year 2 team project",
    period: "2024 – 2025",
    status: "Completed",
    categories: ["team"],
    summary:
      "A distributed file system that keeps files in sync across several nodes using MQTT publish/subscribe messaging.",
    metric: "",
    details: [
      "Nodes publish and subscribe to MQTT topics to transfer and synchronise files.",
      "Worked through the trade-offs between consistency and availability when nodes drop out.",
      "Team workflow on Git with feature branches, code reviews and merge conflict resolution.",
    ],
    stack: ["Java", "MQTT", "Git"],
    links: {},
  },
];
