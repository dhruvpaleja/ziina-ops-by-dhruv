import Console from "./Console";

const JOB = "https://jobs.ashbyhq.com/ziina/fba4d650-5f20-4792-9ae7-472ef447b768";
const REPO = "https://github.com/dhruvpaleja/ziina-ops-by-dhruv";
const MAIL = "mailto:dhruvpaleja19@gmail.com?subject=Ziina%20internal%20tools";

const MAP = [
  ["“Turn complex operational processes into intuitive and reliable experiences with appropriate permissions, safeguards…”",
    "Switch between Sara, Omar and Lina. An ops agent can’t approve a merchant with a red flag; they escalate it. Lina can. Any flagged approval needs a note. Nobody can sign off a big cash-out they raised themselves."],
  ["“Collaborate with operations, compliance, risk, customer support…”",
    "Each flag on a new merchant comes with the rule behind it in plain words, so an agent knows why they’re looking and compliance can change the rule without a meeting."],
  ["“Independently own features from discovery through production.”",
    "The audit log records every decision, who made it, their role and their note, and exports to CSV. It took one evening. The code is public."],
];

export default function App() {
  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] flex h-8 items-center justify-center bg-paper px-4 text-center text-[13px] font-semibold text-ink">Concept by Dhruv Paleja · not Ziina’s official site</div>
      <main className="pt-8">
        <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-12 sm:px-8 lg:pt-14">
          <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-end">
            <h1 className="wide text-[clamp(34px,4.3vw,64px)]">Saw you’re hiring someone to build Ziina’s internal tools. So I built one.</h1>
            <div className="text-[18px] leading-[1.65] text-paper/80">
              <p>This is a small ops console for a payments team: new merchants to review, cash-outs to sign off, and a log of every decision. It runs right here in your browser, with made-up data. Try it.</p>
              <p className="mt-4 text-[15px] text-mute">For the <a href={JOB} target="_blank" rel="noreferrer" className="font-semibold text-paper underline decoration-violet decoration-2 underline-offset-4">Full-Stack Engineer (Internal Tools)</a> role. By Dhruv Paleja.</p>
            </div>
          </div>
          <div className="mt-12"><Console /></div>
        </section>

        <section className="bg-paper py-20 text-ink lg:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <h2 className="wide max-w-[14em] text-[clamp(30px,3.8vw,56px)]">Three lines from your job post, and what the demo does with them.</h2>
            <div className="mt-12 divide-y divide-ink/15 border-y border-ink/15">
              {MAP.map(([q, a]) => (
                <div key={q} className="grid gap-4 py-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
                  <p className="text-[19px] font-semibold leading-[1.45]">{q}</p>
                  <p className="text-[18px] leading-[1.65] text-ink/75">{a}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-[46em] text-[15px] leading-[1.7] text-ink/60">The rules are my guesses, not Ziina’s policy: a 30-day licence buffer, a second look for new websites and names that don’t match, and a AED 25,000 line for two-person cash-out sign-off. In a real build they’d live in one config your compliance team owns.</p>
          </div>
        </section>

        <section className="py-20 lg:py-28">
          <div className="mx-auto grid max-w-[1280px] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <h2 className="wide text-[clamp(30px,3.8vw,56px)]">How it’s built</h2>
              <p className="mt-6 text-[18px] leading-[1.7] text-paper/80">React and Tailwind, one rules file and one screen. Permissions are checked in a single function, so the buttons, the error messages and the log can’t disagree. Decisions are saved in your browser, so a refresh keeps your work; “Reset demo” starts over.</p>
              <p className="mt-4 text-[18px] leading-[1.7] text-paper/80">For the real thing I’d put the same rules behind an API (I use NestJS with Prisma day to day), with the log written on the server so nobody can edit it, and hooks into your current back-office tool while you move off it.</p>
              <a href={REPO} target="_blank" rel="noreferrer" className="mt-8 inline-block rounded-[8px] border border-rule px-5 py-3 font-semibold hover:border-violet">Read the code on GitHub</a>
            </div>
            <div className="border-t border-rule pt-10 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              <h2 className="wide text-[clamp(30px,3.8vw,56px)]">About me</h2>
              <p className="mt-6 text-[18px] leading-[1.7] text-paper/80">I’m Dhruv Paleja, 20, in Mumbai. I’ve written TypeScript, React and Next.js for five years, plus Node and Python. My biggest build is the backend for Soul Yatri: a NestJS API with 157 Prisma models, WhatsApp Business API messaging and an MCP server.</p>
              <p className="mt-4 text-[18px] leading-[1.7] text-paper/80">I work remotely, and I can start now, on contract or full-time.</p>
              <div className="mt-8 flex flex-wrap gap-3 font-semibold">
                <a href={MAIL} className="rounded-[8px] bg-violet px-5 py-3 text-ink hover:bg-paper">Email Dhruv</a>
                <a href="https://github.com/dhruvpaleja" target="_blank" rel="noreferrer" className="rounded-[8px] border border-rule px-5 py-3 hover:border-violet">GitHub</a>
                <a href="https://dhruvpaleja.vercel.app" target="_blank" rel="noreferrer" className="rounded-[8px] border border-rule px-5 py-3 hover:border-violet">Portfolio</a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-rule py-8 text-[14px] text-mute">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-5 sm:flex-row sm:justify-between sm:px-8">
          <p>Unsolicited concept by Dhruv Paleja, not affiliated with Ziina. No real merchant, customer or Ziina data is used.</p>
          <a href={MAIL} className="font-semibold text-violet hover:text-paper">dhruvpaleja19@gmail.com</a>
        </div>
      </footer>
    </>
  );
}
