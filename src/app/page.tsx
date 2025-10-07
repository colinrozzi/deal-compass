import Link from 'next/link';

const stats = [
  { label: 'Capital Providers', value: '5,200+' },
  { label: 'Live Match Signals', value: '48,000+' },
  { label: 'Exports Completed', value: '1,350+' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#05070f] text-white">
      <div className="relative isolate px-6 pt-16 pb-32 lg:px-12">
        <div className="absolute inset-x-0 top-0 -z-10 mx-auto h-[600px] w-[480px] rounded-full bg-gradient-to-br from-cyan-500/30 via-blue-500/20 to-purple-600/10 blur-3xl" />
        <header className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-sm text-white/80">
            Precision matching for modern dealmakers
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl">
            Close mandates faster with the Deal Compass capital provider graph
          </h1>
          <p className="mt-6 text-lg text-white/70 sm:text-xl">
            Upload deal criteria, benchmark against verified lender and sponsor mandates, and instantly see who is leaning into opportunities just like yours.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/search"
              className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-8 py-3 text-base font-semibold text-[#05070f] transition hover:bg-cyan-400"
            >
              Launch Deal Search
            </Link>
            <Link
              href="#demo"
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-8 py-3 text-base font-semibold text-white/80 transition hover:border-white/40 hover:text-white"
            >
              Watch 2-min product demo
            </Link>
          </div>
        </header>

        <section className="mx-auto mt-16 grid max-w-4xl gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <div className="grid gap-8 lg:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-semibold sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm uppercase tracking-wide text-white/60">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          <div className="space-y-4 text-sm leading-relaxed text-white/70">
            <p>
              Capture the full context of every sponsor, direct lender, and bank in your network. Build shareable shortlists, capture competitive intelligence, and get a transparent signal on why each provider matches—so you know exactly who to call first.
            </p>
            <p>
              Our data spine blends public filings, press releases, and manually verified mandates into a living dataset that updates daily. The result is a map of capital partners tailored to lower and middle market transactions.
            </p>
          </div>
        </section>
      </div>

      <section id="demo" className="border-t border-white/10 bg-[#04050b] py-20">
        <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 lg:flex-row lg:items-center lg:px-12">
          <div className="flex-1 space-y-6">
            <h2 className="text-3xl font-semibold sm:text-4xl">
              See the signal before you reach out
            </h2>
            <p className="text-base text-white/70">
              Deal Compass tracks the edges of every mandate—from industry focus to check size deltas—so you can move from research to outreach in minutes.
            </p>
            <ul className="space-y-3 text-white/70">
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-cyan-400" />
                <span>
                  Intelligent ranking engineered for bankers: weighting EBITDA, sector exposure, instrument appetite, and historical activity.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-cyan-400" />
                <span>
                  Export ready shortlists that plug directly into your process, from Excel to CRM.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-cyan-400" />
                <span>
                  Blur-controlled previews let prospects sample the dataset while encouraging quick signup.
                </span>
              </li>
            </ul>
            <Link
              href="/search"
              className="inline-flex w-fit items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#05070f] transition hover:bg-white/90"
            >
              Run a sample mandate
            </Link>
          </div>
          <div className="flex-1 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70 shadow-xl backdrop-blur">
            <p className="text-sm uppercase tracking-[0.2em] text-white/50">
              Snapshot
            </p>
            <div className="mt-6 space-y-5">
              <div>
                <p className="font-semibold text-white/90">Debt + Equity Blend</p>
                <p className="text-xs text-white/50">Sector: Software / EBITDA: $7M / Check: $25M</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#070b16] p-4">
                <p className="text-sm font-semibold text-white/90">HarborPoint Credit</p>
                <p className="mt-1 text-xs text-white/50">Direct lender ▪️ Unitranche ▪️ $7M - $40M check</p>
                <p className="mt-3 text-xs text-white/60">
                  Strong overlap on EBITDA band, software focus, and unitranche appetite highlighted from last 12 months of activity.
                </p>
              </div>
              <div className="rounded-2xl border border-dashed border-white/15 p-4 text-white/40">
                <p className="text-sm font-semibold">5 close matches unlocked with free account</p>
                <p className="mt-2 text-xs">
                  Sponsors, mezzanine funds, and banks with aligned mandates previewed before signup.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
