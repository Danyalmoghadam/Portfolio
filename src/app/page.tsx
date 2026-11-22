import { CopyEmail } from "@/components/CopyEmail";
import { Journey } from "@/components/Journey";
import { Reveal } from "@/components/Reveal";
import { Scope } from "@/components/Scope";
import { OpenTwinButton, Twin } from "@/components/Twin";
import {
  caseStudies,
  profile,
  projects,
  publications,
  recognition,
  toolkit,
  training,
} from "@/content/profile";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#journey", label: "Journey" },
  { href: "#research", label: "Research" },
  { href: "#portfolio", label: "Portfolio" },
];

const featured = caseStudies.find((c) => c.href);
const upcoming = caseStudies.filter((c) => !c.href);

const socials = [
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "GitHub", href: profile.links.github },
  { label: "Google Scholar", href: profile.links.scholar },
].filter((s) => s.href);

function GitHubMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function SectionHead({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <Reveal className="mb-12 grid gap-6 md:mb-16 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:items-end">
      <div>
        <p className="label mb-4 flex items-center gap-3 text-graphite">
          <span className="inline-block h-px w-8 bg-ink" />
          {kicker}
        </p>
        <h2 className="display text-[clamp(2.4rem,6vw,4.75rem)]">{title}</h2>
      </div>
      {children && <div className="text-graphite md:pb-2">{children}</div>}
    </Reveal>
  );
}

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="label sr-only z-50 bg-ink px-4 py-3 text-signal focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-rule/70 bg-cabinet/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label="Danyal Moghadam Doust, back to top">
            <span className="grid h-8 place-items-center rounded-[3px] bg-ink px-2 font-display text-[0.8rem] font-extrabold tracking-wide text-signal [font-variation-settings:'wdth'_125]">
              DMD
            </span>
            <span className="label hidden text-[0.66rem] text-graphite lg:inline">{profile.focus}</span>
          </a>
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-8 text-[0.92rem] font-medium">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:after:scale-x-100">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            {profile.links.github && (
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="grid size-9 place-items-center rounded-[3px] transition-colors hover:bg-ink/10"
              >
                <GitHubMark className="size-[18px]" />
              </a>
            )}
            <a
              href="#contact"
              className="label inline-flex items-center gap-2 rounded-[3px] bg-ink px-3.5 py-2 text-cabinet transition-colors hover:bg-graphite"
            >
              <span className="live-dot size-1.5 rounded-full bg-signal" />
              Contact
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="blueprint relative overflow-hidden border-b border-rule">
          <div className="mx-auto grid max-w-[1280px] gap-14 px-4 pb-16 pt-10 sm:px-8 md:pb-24 md:pt-16 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-12 xl:grid-cols-[minmax(0,1fr)_31rem]">
            <div>
              <p className="label mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-graphite">
                <span className="rounded-[2px] bg-signal px-2 py-1 text-ink">{profile.role}</span>
                <span className="hidden sm:inline">MSc · Iran University of Science and Technology</span>
                <span className="sm:hidden">MSc · IUST</span>
              </p>
              <h1 className="display text-[12.4vw] sm:text-[clamp(3rem,9.6vw,7rem)] lg:text-[clamp(4rem,6.3vw,6.6rem)]">
                Danyal
                <br />
                Moghadam
                <br />
                Doust
              </h1>
              <div className="mt-3">
                <span lang="fa" dir="rtl" className="inline-block font-fa text-xl font-semibold text-graphite sm:text-2xl">
                  {profile.name.fa}
                </span>
              </div>

              <p className="mt-8 max-w-xl text-[1.2rem] leading-snug sm:text-[1.35rem]">
                I design electrical systems and teach machines to forecast them. Substations and fault studies on one
                side; load forecasting, EV charging and reinforcement learning on the other.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#journey"
                  className="group inline-flex items-center gap-3 rounded-[3px] bg-ink px-5 py-3.5 font-medium text-cabinet transition-transform active:scale-[0.98]"
                >
                  See the career journey
                  <span aria-hidden className="transition-transform group-hover:translate-y-0.5">↓</span>
                </a>
                <OpenTwinButton className="inline-flex items-center gap-2.5 rounded-[3px] border-2 border-ink px-5 py-3 font-medium transition-colors hover:bg-signal">
                  <span className="size-1.5 rounded-full bg-ink" aria-hidden />
                  Ask my digital twin
                </OpenTwinButton>
              </div>
            </div>

            <div>
              <Scope />
              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-rule pt-4">
                <div>
                  <dt className="label text-[0.6rem] text-graphite">Based in</dt>
                  <dd className="mt-1 text-[0.92rem] font-medium leading-snug">Ahvaz, Iran</dd>
                </div>
                <div>
                  <dt className="label text-[0.6rem] text-graphite">Now</dt>
                  <dd className="mt-1 text-[0.92rem] font-medium leading-snug">Tasha · NIDC</dd>
                </div>
                <div>
                  <dt className="label text-[0.6rem] text-graphite">Member</dt>
                  <dd className="mt-1 text-[0.92rem] font-medium leading-snug">National Elites Foundation</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8 md:py-32">
          <SectionHead kicker="About" title="Grid engineer, model builder." />
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-20">
            <Reveal className="max-w-2xl space-y-6 text-[1.12rem]">
              <p>
                I&apos;m a power electrical engineer from Ahvaz, in Iran&apos;s energy heartland. My training is classical
                power engineering: substation design, fault analysis, motor drives. Over the last few
                years my research has pushed that foundation toward data.
              </p>
              <p>
                I forecast electric load with gradient boosting and deep learning, model how electric-vehicle charging
                will load the network, and train reinforcement-learning agents that set charging prices. Most recently
                I&apos;ve been building LLM tools for data analysis.
              </p>
              <p>
                Today I work as a power electrical engineer at Tasha Machine Manufacturing and teach applied AI at the
                National Iranian Drilling Company. I hold an MSc in electrical power engineering from Iran University
                of Science and Technology and work in Persian, English and Arabic.
              </p>
            </Reveal>

            {/* Rating plate, as riveted to the side of a switchboard. */}
            <Reveal delay={120}>
              <div className="screws relative rounded-[6px] border border-[#9fa19a] bg-gradient-to-b from-[#e4e5e0] to-[#c9cac4] p-6 pt-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_20px_40px_-28px_rgba(18,20,23,0.5)] sm:p-8 sm:pt-10">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-ink pb-3">
                  <span className="display text-2xl">Rating plate</span>
                  <span className="label text-[0.6rem] text-graphite">DMD · Rev 2026</span>
                </div>
                <dl className="divide-y divide-[#a9aba4] text-[0.95rem]">
                  {[
                    ["Type", "Power electrical engineer"],
                    ["In service", "Since 2020"],
                    ["Base", profile.location],
                    ["Education", "MSc IUST · BSc Shahid Chamran"],
                    ["Languages", "Persian · English · Arabic"],
                    ["Recognition", `${recognition[0].title.replace("Member, ", "")}, ${recognition[0].year}`],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 py-2.5">
                      <dt className="label pt-0.5 text-[0.62rem] text-graphite">{k}</dt>
                      <dd className="font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>

          {/* The three phases from the hero, spelled out. */}
          <div className="mt-20 grid gap-px overflow-hidden rounded-[6px] border border-rule bg-rule md:grid-cols-3">
            {[
              {
                id: "L1",
                color: "var(--phase-1)",
                title: "Power systems",
                body: "Distribution and sub-transmission substation design, studies in ETAP and DIgSILENT, short-circuit and motor fault analysis, lighting design in DIALux.",
              },
              {
                id: "L2",
                color: "var(--phase-2)",
                title: "Machine learning",
                body: "Load and EV-charging forecasting with XGBoost, deep learning and Temporal Fusion Transformers; pricing agents with deep reinforcement learning.",
              },
              {
                id: "L3",
                color: "var(--phase-3)",
                title: "Teaching",
                body: "AI instructor at the National Iranian Drilling Company. Previously a teaching assistant at IUST and Shahid Chamran University.",
              },
            ].map((p, i) => (
              <Reveal key={p.id} delay={i * 90} className="bg-cabinet p-7 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-1 w-10 rounded-full" style={{ background: p.color }} />
                  <span className="label text-graphite">{p.id}</span>
                </div>
                <h3 className="font-display text-2xl font-bold [font-variation-settings:'wdth'_112]">{p.title}</h3>
                <p className="mt-3 text-graphite">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Journey */}
        <section id="journey" className="border-y border-rule bg-cabinet-2">
          <div className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8 md:py-32">
            <Journey
              intro={
                <Reveal>
                  <p className="label mb-4 flex items-center gap-3 text-graphite">
                    <span className="inline-block h-px w-8 bg-ink" />
                    Career journey
                  </p>
                  <h2 className="display text-[clamp(2.4rem,6vw,4.75rem)] lg:text-[2.5rem] xl:text-[3rem]">
                    Single‑line diagram.
                  </h2>
                  <p className="mt-6 text-graphite">
                    Every role and degree, drawn as feeders off one busbar, newest at the top. Energized lines are
                    roles I&apos;m in now.
                  </p>
                </Reveal>
              }
            />
          </div>
        </section>

        {/* Research */}
        <section id="research" className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8 md:py-32">
          <SectionHead kicker="Research" title="Papers and projects.">
            <p>Forecasting and optimisation for the grid, with a long thread on electric-vehicle charging.</p>
          </SectionHead>

          <h3 className="label mb-2 text-graphite">Publications</h3>
          <ol className="border-t-2 border-ink">
            {publications.map((p, i) => (
              <Reveal
                as="li"
                key={p.title}
                delay={i * 80}
                className="grid gap-2 border-b border-rule py-7 md:grid-cols-[8rem_1fr] md:gap-8"
              >
                <span className="display text-3xl text-graphite/70 [font-variation-settings:'wdth'_100]">{p.year}</span>
                <div>
                  <p className="font-display text-xl font-semibold leading-snug [font-variation-settings:'wdth'_100] md:text-[1.6rem]">
                    {p.title}
                  </p>
                  {p.venue && <p className="label mt-3 text-[0.64rem] text-graphite">{p.venue}</p>}
                </div>
              </Reveal>
            ))}
          </ol>

          <div className="mt-20 grid gap-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div>
              <h3 className="label mb-2 text-graphite">Academic projects</h3>
              <ul className="border-t-2 border-ink">
                {projects.map((p) => (
                  <li
                    key={p.title}
                    className="group grid grid-cols-[3.5rem_1fr] items-baseline gap-4 border-b border-rule py-4 transition-colors hover:bg-cabinet-2 sm:grid-cols-[4.5rem_1fr_auto]"
                  >
                    <span className="label text-graphite">{p.year ?? "—"}</span>
                    <span className="font-medium">{p.title}</span>
                    <span className="col-start-2 flex flex-wrap gap-1.5 sm:col-start-auto sm:justify-end">
                      {p.tags.map((t) => (
                        <span key={t} className="label rounded-[2px] border border-rule px-1.5 py-0.5 text-[0.58rem] text-graphite">
                          {t}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <aside className="space-y-10">
              <div>
                <h3 className="label mb-2 text-graphite">Recognition</h3>
                <ul className="border-t-2 border-ink">
                  {recognition.map((r) => (
                    <li key={r.title} className="border-b border-rule py-4">
                      <span className="label block text-graphite">{r.year}</span>
                      <span className="font-medium">{r.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="label mb-2 text-graphite">Training</h3>
                <ul className="border-t-2 border-ink">
                  {training.map((t) => (
                    <li key={t.title} className="border-b border-rule py-4">
                      <span className="label block text-graphite">{t.year}</span>
                      <span className="font-medium">{t.title}</span>
                      <span className="block text-sm text-graphite">{t.org}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>

        {/* Toolkit */}
        <section aria-labelledby="toolkit-title" className="bg-ink text-cabinet">
          <div className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8 md:py-28">
            <Reveal className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="label mb-4 flex items-center gap-3 text-[#8f958d]">
                  <span className="inline-block h-px w-8 bg-signal" />
                  Toolkit
                </p>
                <h2 id="toolkit-title" className="display text-[clamp(2.4rem,6vw,4.75rem)]">
                  What I work in.
                </h2>
              </div>
            </Reveal>
            <div className="grid gap-10 md:grid-cols-3 md:gap-8">
              {toolkit.map((g, i) => (
                <Reveal key={g.group} delay={i * 90}>
                  <h3 className="label mb-3 text-signal">{g.group}</h3>
                  <ul className="border-t border-white/25">
                    {g.items.map((it) => (
                      <li key={it.name} className="flex items-baseline justify-between gap-4 border-b border-white/10 py-3">
                        <span className="font-medium">{it.name}</span>
                        {it.level && <span className="label shrink-0 text-[0.6rem] text-[#8f958d]">{it.level}</span>}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Portfolio */}
        <section id="portfolio" className="mx-auto max-w-[1280px] px-4 py-24 sm:px-8 md:py-32">
          <SectionHead kicker="Portfolio" title="Coming online.">
            <p>The first project is live on GitHub. Case studies for the rest go up here as they&apos;re written.</p>
          </SectionHead>
          {featured && (
            <Reveal className="mb-6">
              <a
                href={featured.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid overflow-hidden rounded-[6px] border border-ink bg-ink text-cabinet transition-shadow duration-300 hover:shadow-[0_30px_60px_-30px_rgba(18,20,23,0.7)] lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]"
              >
                <div className="flex flex-col p-7 sm:p-10">
                  <span className="label mb-8 flex items-center gap-2 text-[0.62rem] text-signal">
                    <span className="live-dot size-1.5 rounded-full bg-signal" />
                    Live · {featured.kind}
                  </span>
                  <h3 className="display text-[clamp(2rem,4vw,3.25rem)]">{featured.title}</h3>
                  <p className="mt-5 max-w-xl flex-1 text-[1.05rem] text-[#b9bdb6]">{featured.summary}</p>
                  <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                    <span className="flex flex-wrap gap-1.5">
                      {featured.tags.map((t) => (
                        <span key={t} className="label rounded-[2px] border border-white/20 px-1.5 py-0.5 text-[0.58rem] text-[#b9bdb6]">
                          {t}
                        </span>
                      ))}
                    </span>
                    <span className="inline-flex items-center gap-2 font-medium text-signal">
                      View the code on GitHub
                      <span aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        ↗
                      </span>
                    </span>
                  </div>
                </div>
                {/* The retrieval pipeline from the repo's README, as a readout. */}
                <div aria-hidden className="border-t border-white/10 bg-scope p-7 font-mono text-[0.78rem] leading-relaxed text-[#9fb0a5] sm:p-10 lg:border-l lg:border-t-0">
                  <p className="label mb-5 text-[0.58rem] text-[#6f7d74]">Pipeline</p>
                  <ol className="space-y-2.5">
                    {[
                      ["xlsx", "134 Q&A rows → documents"],
                      ["embed", "HF Inference API, L2-normalised"],
                      ["index", "FAISS IndexFlatIP + TF-IDF (1–2 grams)"],
                      ["search", "hybrid, min-max normalised"],
                      ["answer", "numbered evidence → LLM"],
                    ].map(([k, v]) => (
                      <li key={k} className="grid grid-cols-[4.5rem_1fr] gap-3">
                        <span className="text-phase-3">{k}</span>
                        <span>{v}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-7 border-t border-white/10 pt-5 text-[#e8ece6]">
                    score = <span className="text-signal">α</span>·semantic + (1 − <span className="text-signal">α</span>)·keyword
                  </p>
                </div>
              </a>
            </Reveal>
          )}
          <div className="grid gap-6 md:grid-cols-3">
            {upcoming.map((c, i) => (
              <Reveal key={c.title} delay={i * 90}>
                <div className="flex h-full flex-col overflow-hidden rounded-[6px] border border-rule bg-cabinet-2">
                  <div className="hazard h-2" />
                  <div className="flex flex-1 flex-col p-7">
                    <span className="label mb-8 text-[0.62rem] text-graphite">Coming soon</span>
                    <h3 className="font-display text-2xl font-bold leading-tight [font-variation-settings:'wdth'_112]">
                      {c.title}
                    </h3>
                    <p className="mt-3 flex-1 text-graphite">{c.summary}</p>
                    <span className="mt-8 flex flex-wrap gap-1.5">
                      {c.tags.map((t) => (
                        <span key={t} className="label rounded-[2px] border border-rule px-1.5 py-0.5 text-[0.58rem] text-graphite">
                          {t}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="px-4 pb-6 sm:px-8">
          <div className="relative mx-auto max-w-[1216px] overflow-hidden rounded-[8px] bg-signal">
            <div className="hazard absolute inset-y-0 right-0 hidden w-24 opacity-90 lg:block" aria-hidden />
            <div className="px-6 py-16 sm:px-12 md:py-20 lg:pr-44">
              <p className="label mb-6 text-ink/70">Contact</p>
              <h2 className="display max-w-5xl text-[clamp(2.1rem,5vw,4.4rem)] text-balance">
                Working on the grid, energy data or applied AI?
              </h2>
              <p className="mt-6 max-w-xl text-lg">
                I&apos;m open to engineering roles, research collaboration and teaching. The fastest way to reach me is
                email.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center justify-center gap-3 break-all rounded-[3px] bg-ink px-5 py-4 font-medium text-signal transition-transform active:scale-[0.98] sm:text-lg"
                >
                  {profile.email}
                </a>
                <CopyEmail
                  email={profile.email}
                  className="label rounded-[3px] border-2 border-ink px-4 py-3.5 transition-colors hover:bg-ink hover:text-signal"
                />
              </div>
              <p className="mt-6 text-[0.95rem]">
                Quick question?{" "}
                <OpenTwinButton className="font-medium underline decoration-2 underline-offset-4 hover:decoration-4">
                  Ask my digital twin
                </OpenTwinButton>
                , an AI trained on my résumé.
              </p>
              {socials.length > 0 && (
                <ul className="mt-10 flex flex-wrap gap-6">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline decoration-2 underline-offset-4 hover:decoration-4"
                      >
                        {s.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-10 text-graphite sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="label text-[0.62rem]">© 2026 {profile.name.first} {profile.name.last}</p>
        <div className="flex items-center gap-6">
          {profile.links.github && (
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="label text-[0.62rem] hover:text-ink">
              GitHub ↗
            </a>
          )}
          <a href="#top" className="label text-[0.62rem] hover:text-ink">
            Back to top ↑
          </a>
        </div>
      </footer>

      <Twin />
    </>
  );
}
