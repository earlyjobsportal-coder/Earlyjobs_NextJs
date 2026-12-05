import type { ReactNode } from "react";
import { ApplyJob } from "@/components/jobs/apply-job";
import type { GlobalJobDetail } from "@/lib/global-job";

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-neutral-400">{children}</span>
  );
}

function Paragraphs({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  return (
    <div className="space-y-3">
      {blocks.map((block) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        const bullets = lines.filter((line) => /^[-*•]\s+/.test(line));
        if (bullets.length && bullets.length === lines.length) {
          return (
            <ul key={block} className="space-y-2">
              {bullets.map((line) => (
                <li key={line} className="flex gap-2 text-[15px] leading-6 text-neutral-600">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-neutral-400" />
                  <span>{line.replace(/^[-*•]\s+/, "")}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={block} className="text-[15px] leading-7 text-neutral-600">
            {lines.join(" ")}
          </p>
        );
      })}
    </div>
  );
}

function Row({ icon, title, body }: { icon: ReactNode; title: string; body?: string }) {
  return (
    <div className="flex gap-3">
      <Icon>{icon}</Icon>
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-neutral-950">{title}</p>
        {body ? <p className="mt-0.5 whitespace-pre-line text-[14px] leading-6 text-neutral-500">{body}</p> : null}
      </div>
    </div>
  );
}

export function GlobalJobPage({ job }: { job: GlobalJobDetail }) {
  return (
    <main className="mx-auto w-full max-w-[42rem] px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex items-start gap-3">
        {job.logoUrl ? (
          <img src={job.logoUrl} alt="" className="size-11 shrink-0 rounded-xl object-cover ring-1 ring-black/[0.06]" />
        ) : null}
        <div className="min-w-0">
          {job.company ? <p className="text-[13px] text-neutral-500">{job.company}</p> : null}
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.03em] text-neutral-950">{job.title}</h1>
          {job.meta ? <p className="mt-1.5 text-[13px] leading-5 text-neutral-500">{job.meta}</p> : null}
        </div>
      </header>

      <div className="mt-6">
        <ApplyJob jobId={job.id} title={job.title} open external={false} label="Apply now" global />
      </div>

      {job.description ? (
        <section className="mt-8">
          <h2 className="text-[16px] font-semibold text-neutral-950">About this role</h2>
          <div className="mt-3">
            <Paragraphs text={job.description} />
          </div>
        </section>
      ) : null}

      {job.sections.map((section) => (
        <section key={section.title} className="mt-6">
          <h2 className="text-[16px] font-semibold text-neutral-950">{section.title}</h2>
          <ul className="mt-3 space-y-2">
            {section.items.map((item) => (
              <li key={item} className="flex gap-2 text-[15px] leading-6 text-neutral-600">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-neutral-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className="mt-8 space-y-5">
        {job.salary ? (
          <Row
            title="Salary"
            body={[job.salary, job.salaryNote].filter(Boolean).join(". ")}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 2v20M16 6.5c-.8-1-2.1-1.5-4-1.5-2.2 0-4 1.1-4 3s1.8 2.8 4 3.2 4 1.2 4 3.3-1.8 3-4 3-3.4-.6-4-1.5" />
              </svg>
            }
          />
        ) : null}
        {job.equity ? (
          <Row
            title="Equity"
            body={job.equity}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 18 10 6l4 8 2-4 4 8" />
              </svg>
            }
          />
        ) : null}
        {job.visa ? (
          <Row
            title="Visa sponsorship details"
            body={job.visa}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="6" width="16" height="12" rx="2" />
                <path d="M8 10h8M8 14h5" />
              </svg>
            }
          />
        ) : null}
        {job.workPolicy ? (
          <Row
            title="Work hours policy"
            body={job.workPolicy}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="8" />
                <path d="M12 8v5l3 2" />
              </svg>
            }
          />
        ) : null}
        {job.employment ? (
          <Row
            title={job.employment}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="7" width="18" height="12" rx="2" />
                <path d="M8 7V5h8v2" />
              </svg>
            }
          />
        ) : null}
        {job.location ? (
          <Row
            title="Location"
            body={[job.location, job.locationNote].filter(Boolean).join(" · ")}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" />
                <circle cx="12" cy="11" r="2" />
              </svg>
            }
          />
        ) : null}
        {job.techStack.length ? (
          <Row
            title="Tech stack"
            body={job.techStack.join(", ")}
            icon={
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 6l-2 12" />
              </svg>
            }
          />
        ) : null}
      </div>

      {job.companyDescription ? (
        <section className="mt-10">
          <h2 className="text-[16px] font-semibold text-neutral-950">About {job.company || "the company"}</h2>
          <div className="mt-3">
            <Paragraphs text={job.companyDescription} />
          </div>
        </section>
      ) : null}

      {job.facts.length ? (
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {job.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-[12px] text-neutral-400">{fact.label}</dt>
              <dd className="mt-0.5 text-[14px] text-neutral-800">
                {fact.href ? (
                  <a href={fact.href} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                    {fact.value}
                  </a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {job.team ? (
        <section className="mt-10">
          <h2 className="text-[16px] font-semibold text-neutral-950">About the team</h2>
          <div className="mt-3">
            <Paragraphs text={job.team} />
          </div>
        </section>
      ) : null}

      {job.interview.length ? (
        <section className="mt-10">
          <h2 className="text-[16px] font-semibold text-neutral-950">Interview process</h2>
          <ol className="mt-3 space-y-2">
            {job.interview.map((step, index) => (
              <li key={step.title} className="flex items-start gap-3 rounded-xl bg-neutral-50 px-3 py-2.5 ring-1 ring-black/[0.04]">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[12px] font-medium text-neutral-700 ring-1 ring-black/[0.06]">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium text-neutral-950">{step.title}</span>
                  {step.detail ? <span className="mt-0.5 block text-[13px] leading-5 text-neutral-500">{step.detail}</span> : null}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </main>
  );
}
