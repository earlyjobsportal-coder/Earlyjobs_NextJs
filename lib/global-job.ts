import { cache } from "react";
import { globalJobHref } from "@/lib/job-path";
import { portalApiUrl } from "@/lib/portal-api";

const JOBS_ENDPOINT = portalApiUrl("/public/jobs");

type Salary = { min?: number; max?: number; currency?: string; period?: string };
type Location = { label?: string; city?: string; region?: string; countryCode?: string };
type CompanyLocation = { city?: string; region?: string; countryCode?: string };
type Requirement = { order?: number; tier?: string; category?: string; text?: string };
type InterviewStep = { order?: number; title?: string; durationMinutes?: number; description?: string };
type Company = {
  name?: string;
  websiteUrl?: string;
  logoUrl?: string;
  description?: string;
  foundedYear?: number;
  employeeCount?: number;
  workPolicy?: string;
  teamDescription?: string;
  techStack?: string[];
  officeLocations?: CompanyLocation[];
  companyLocations?: CompanyLocation[];
  funding?: {
    latestStage?: string;
    investors?: string[];
    totalRaised?: number;
    currency?: string;
    summary?: string;
  };
};

type GlobalJobRecord = {
  _id?: string;
  isGlobalJob?: boolean;
  title?: string;
  employmentType?: string;
  workMode?: string;
  workPolicy?: string;
  locations?: Location[];
  descriptionMarkdown?: string;
  experienceYears?: { typicalMin?: number; typicalMax?: number };
  techStack?: string[];
  baseSalary?: Salary;
  equity?: { minPercent?: number; maxPercent?: number };
  compensationNotes?: string;
  visaPolicy?: string;
  reportsTo?: { name?: string };
  requirements?: Requirement[];
  interviewProcess?: InterviewStep[];
  companyId?: Company | string;
};

export type GlobalJobSection = { title: string; items: string[] };

export type GlobalJobFact = { label: string; value: string; href?: string };

export type GlobalJobDetail = {
  id: string;
  path: string;
  title: string;
  company: string;
  logoUrl?: string;
  meta: string;
  description: string;
  sections: GlobalJobSection[];
  salary?: string;
  salaryNote?: string;
  equity?: string;
  visa?: string;
  workPolicy?: string;
  employment?: string;
  location?: string;
  locationNote?: string;
  techStack: string[];
  companyDescription?: string;
  facts: GlobalJobFact[];
  team?: string;
  interview: { title: string; detail?: string }[];
};

function clean(value: unknown) {
  return String(value ?? "")
    .replace(/\u200b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function companyOf(job: GlobalJobRecord): Company | undefined {
  return job.companyId && typeof job.companyId === "object" ? job.companyId : undefined;
}

function employmentLabel(value?: string) {
  const labels: Record<string, string> = {
    FULL_TIME: "Full-time",
    PART_TIME: "Part-time",
    INTERNSHIP: "Internship",
    CONTRACT: "Contract",
    TEMPORARY: "Temporary",
  };
  return labels[value || ""] || "";
}

function modeLabel(value?: string) {
  const labels: Record<string, string> = { ON_SITE: "On-site", REMOTE: "Remote", HYBRID: "Hybrid" };
  return labels[value || ""] || "";
}

function yearsLabel(min?: number, max?: number) {
  const hasMin = Number.isFinite(min);
  const hasMax = Number.isFinite(max);
  if (hasMin && hasMax && min !== max) return `${min}–${max} years`;
  if (hasMin && min) return `${min}+ years`;
  if (hasMax && max) return `${max} years`;
  return "";
}

function money(amount: number, currency?: string) {
  const code = (currency || "USD").toUpperCase();
  const symbol = code === "USD" ? "$" : code === "EUR" ? "€" : code === "GBP" ? "£" : code === "INR" ? "₹" : `${code} `;
  if (amount >= 1000 && code !== "INR") {
    const thousands = amount / 1000;
    const digits = Number.isInteger(thousands) ? String(thousands) : thousands.toFixed(1).replace(/\.0$/, "");
    return `${symbol}${digits}K`;
  }
  return `${symbol}${amount.toLocaleString("en-US")}`;
}

function salaryLabel(salary?: Salary) {
  if (!salary || (salary.min == null && salary.max == null)) return "";
  const low = Number.isFinite(salary.min) ? Number(salary.min) : Number(salary.max);
  const high = Number.isFinite(salary.max) ? Number(salary.max) : low;
  const range = low === high ? money(low, salary.currency) : `${money(low, salary.currency)} – ${money(high, salary.currency)}`;
  const period = (salary.period || "").toUpperCase();
  if (period === "YEAR") return `${range} base salary`;
  if (period === "MONTH") return `${range} /mo`;
  if (period === "DAY") return `${range} /day`;
  if (period === "HOUR") return `${range} /hr`;
  return range;
}

function equityLabel(equity?: { minPercent?: number; maxPercent?: number }) {
  const min = equity?.minPercent;
  const max = equity?.maxPercent;
  if (!Number.isFinite(min) && !Number.isFinite(max)) return "";
  if (Number.isFinite(min) && Number.isFinite(max) && min !== max) return `${min}–${max}% equity`;
  const value = Number.isFinite(min) ? min : max;
  return `${value}% equity`;
}

function placeLabel(place?: { city?: string; region?: string; countryCode?: string; label?: string }) {
  const city = clean(place?.city);
  const region = clean(place?.region);
  const country = clean(place?.countryCode);
  const label = clean(place?.label);
  const parts = [city, region, country].filter((part, index, all) => part && all.indexOf(part) === index);
  if (parts.length) return parts.join(", ");
  return label;
}

function raisedLabel(funding?: Company["funding"]) {
  if (!funding) return "";
  if (clean(funding.summary)) return clean(funding.summary);
  const amount = funding.totalRaised;
  if (!Number.isFinite(amount) || !amount) return "";
  const code = (funding.currency || "USD").toUpperCase();
  const symbol = code === "USD" ? "$" : code === "INR" ? "₹" : `${code} `;
  const millions = amount / 1_000_000;
  const compact =
    amount >= 1_000_000
      ? `${symbol}${Number.isInteger(millions) ? millions : millions.toFixed(1).replace(/\.0$/, "")}M`
      : `${symbol}${amount.toLocaleString("en-US")}`;
  const stage = clean(funding.latestStage);
  const investors = (funding.investors || []).map(clean).filter(Boolean);
  const tail = [stage, investors.length ? `from ${investors.join(", ")}` : ""].filter(Boolean).join(" ");
  return `Raised ${compact}${tail ? ` ${tail}` : ""}`;
}

function requirementSections(items?: Requirement[]): GlobalJobSection[] {
  const sorted = [...(items || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const sections: GlobalJobSection[] = [];
  for (const item of sorted) {
    const lines = String(item.text || "")
      .replace(/\u200b/g, "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    const title = clean(item.category) || "Requirements";
    const existing = sections.find((section) => section.title === title);
    if (existing) existing.items.push(...lines);
    else sections.push({ title, items: lines });
  }
  return sections;
}

function toDetail(job: GlobalJobRecord): GlobalJobDetail | null {
  const id = clean(job._id);
  const title = clean(job.title);
  if (!id || !title || job.isGlobalJob !== true) return null;
  const company = companyOf(job);
  const companyName = clean(company?.name);
  const employment = employmentLabel(job.employmentType);
  const mode = modeLabel(job.workMode);
  const years = yearsLabel(job.experienceYears?.typicalMin, job.experienceYears?.typicalMax);
  const places = (job.locations || []).map(placeLabel).filter(Boolean);
  const salary = salaryLabel(job.baseSalary);
  const equity = equityLabel(job.equity);
  const meta = [employment, mode, years, places[0], [salary, equity].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  const companyPlaces = [...(company?.companyLocations || []), ...(company?.officeLocations || [])]
    .map(placeLabel)
    .filter((place, index, all) => place && all.indexOf(place) === index);
  const website = clean(company?.websiteUrl);
  const facts: GlobalJobFact[] = [];
  if (Number.isFinite(company?.employeeCount) && company?.employeeCount) {
    facts.push({ label: "Team size", value: String(company.employeeCount) });
  }
  if (Number.isFinite(company?.foundedYear) && company?.foundedYear) {
    facts.push({ label: "Founded", value: String(company.foundedYear) });
  }
  if (website) {
    facts.push({
      label: "Website",
      value: website.replace(/^https?:\/\//, "").replace(/\/$/, ""),
      href: website,
    });
  }
  const funding = raisedLabel(company?.funding);
  if (funding) facts.push({ label: "Total funding", value: funding });
  if (companyPlaces.length) facts.push({ label: "Company locations", value: companyPlaces.join(", ") });

  const tech = [...(job.techStack || []), ...(company?.techStack || [])].map(clean).filter((item, index, all) => item && all.indexOf(item) === index);
  const workPolicy = clean(job.workPolicy);
  const location = places[0] || "";

  return {
    id,
    path: globalJobHref({ title, jobId: id }),
    title,
    company: companyName,
    logoUrl: clean(company?.logoUrl) || undefined,
    meta,
    description: String(job.descriptionMarkdown || "").replace(/\u200b/g, "").trim(),
    sections: requirementSections(job.requirements),
    salary: salary || undefined,
    salaryNote: clean(job.compensationNotes) || undefined,
    equity: equity || undefined,
    visa: String(job.visaPolicy || "").replace(/\u200b/g, "").trim() || undefined,
    workPolicy: workPolicy && workPolicy !== location ? workPolicy : undefined,
    employment: employment ? `${employment} position` : undefined,
    location: location || undefined,
    locationNote: places.slice(1).join(" · ") || undefined,
    techStack: tech,
    companyDescription: String(company?.description || "").replace(/\u200b/g, "").trim() || undefined,
    facts,
    team: String(company?.teamDescription || "").replace(/\u200b/g, "").trim() || undefined,
    interview: [...(job.interviewProcess || [])]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .flatMap((step) => {
        const stepTitle = clean(step.title);
        if (!stepTitle) return [];
        const minutes = Number.isFinite(step.durationMinutes) && step.durationMinutes ? ` (${step.durationMinutes} min)` : "";
        return [{ title: `${stepTitle}${minutes}`, detail: clean(step.description) || undefined }];
      }),
  };
}

export const getGlobalPublicJob = cache(async function getGlobalPublicJob(jobId: string): Promise<GlobalJobDetail | null> {
  if (!/^[a-f0-9]{24}$/i.test(jobId)) return null;
  try {
    const response = await fetch(`${JOBS_ENDPOINT}/${jobId}`, {
      headers: { Accept: "*/*" },
      next: { revalidate: 600 },
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { status?: string; data?: GlobalJobRecord };
    if (body.status !== "success" || !body.data) return null;
    return toDetail(body.data);
  } catch {
    return null;
  }
});

export function globalJobIdFromSlug(slug: string) {
  return slug.match(/-([a-f0-9]{24})$/i)?.[1]?.toLowerCase() ?? null;
}
