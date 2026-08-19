import type { JobDescription } from "@/lib/types";

export const JOB_DESCRIPTIONS: JobDescription[] = [
  {
    id: "senior-backend",
    title: "Senior Backend Engineer",
    text: `We're hiring a Senior Backend Engineer (5+ years) to own core services.
Required: TypeScript, Node.js, Postgres, system design, microservices, Docker, Kubernetes, AWS.
Nice to have: Kafka, Redis, GraphQL, Terraform, CI/CD.
You'll design APIs, review PRs, and mentor mid-level engineers.`,
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    text: `We need a Data Analyst (2+ years) to support product decisions.
Required: SQL, Excel, Tableau, statistics, A/B testing.
Nice to have: Python, Power BI, Looker.
You'll build dashboards and partner with product on experiment design.`,
  },
  {
    id: "product-marketing-manager",
    title: "Product Marketing Manager",
    text: `Looking for a Senior Product Marketing Manager (4+ years).
Required: campaign management, content strategy, stakeholder management, SEO.
Nice to have: HubSpot, Salesforce, copywriting.
You'll lead go-to-market for two product lines and report to the VP of Marketing.`,
  },
];

export function getJD(id: string): JobDescription {
  return JOB_DESCRIPTIONS.find((jd) => jd.id === id) ?? JOB_DESCRIPTIONS[0];
}
