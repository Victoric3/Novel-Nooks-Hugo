import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Writer Benefits | Novel Nooks",
  description:
    "Publish your stories, grow your audience, and earn from your writing on Novel Nooks.",
};

const benefits = [
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Earn Real Income",
    desc: "Readers spend coins on your premium chapters. You earn real money — withdraw anytime once you hit the threshold.",
    gradient: "from-primary to-primary-dark",
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: "Grow Your Audience",
    desc: "Tap into thousands of active readers looking for their next binge-worthy story. Our discovery system puts your work in front of the right eyes.",
    gradient: "from-secondary to-deep-teal",
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: "Detailed Analytics",
    desc: "Track your reads, likes, comments, and earnings with a powerful writer dashboard. Know exactly what your readers love.",
    gradient: "from-accent to-secondary",
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    title: "Easy Publishing Tools",
    desc: "Write and format chapters with our intuitive editor. Add cover images, manage chapters, and publish updates in seconds.",
    gradient: "from-teal to-secondary",
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    title: "Reader Support & Tips",
    desc: "Your fans can gift you coins directly as tips — a way for them to say thank you and for you to feel appreciated.",
    gradient: "from-primary to-accent",
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "You Own Your Work",
    desc: "Your stories remain yours. You retain full rights to your content and can remove it whenever you want.",
    gradient: "from-deep-teal to-teal",
  },
];

const steps = [
  {
    num: "01",
    title: "Create Your Writer Account",
    desc: "Sign up for free and access the Writer Studio instantly.",
  },
  {
    num: "02",
    title: "Publish Your First Book",
    desc: "Add a cover, write your synopsis, and start uploading chapters.",
  },
  {
    num: "03",
    title: "Grow & Earn",
    desc: "As readers discover your work, watch your audience — and earnings — grow.",
  },
];

export default function WriterBenefitsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-3 z-50 w-[calc(100%-2rem)] left-1/2 -translate-x-1/2 max-w-7xl rounded-2xl border border-border/30 bg-background/70 backdrop-blur-xl shadow-lg shadow-black/5">
        <div className="mx-auto flex h-14 items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="Novel Nooks" width={36} height={36} unoptimized />
            <span className="text-xl font-bold text-primary">Novel Nooks</span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <Link href="/browse" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Browse
            </Link>
            <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-gradient-to-r from-secondary to-deep-teal px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-secondary/20 transition-all hover:shadow-xl hover:shadow-secondary/30 hover:-translate-y-0.5"
            >
              Start Writing
            </Link>
          </div>
          <Link
            href="/register"
            className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-white md:hidden"
          >
            Start Writing
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-24 pb-20">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 via-transparent to-primary/5" />
        <div className="absolute left-1/4 top-1/3 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative mx-auto flex min-h-[60vh] max-w-4xl flex-col items-center justify-center px-4 text-center sm:px-6">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/20 bg-secondary/10 px-4 py-1.5 text-sm font-medium text-secondary backdrop-blur-sm">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            For Writers
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Turn Your Stories Into{" "}
            <span className="bg-gradient-to-r from-secondary via-teal to-primary bg-clip-text text-transparent">
              Income
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Novel Nooks gives you everything you need to publish your novels, build a loyal
            readership, and earn money from your craft. No upfront costs, no gatekeepers.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-secondary to-deep-teal px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-secondary/25 transition-all hover:shadow-2xl hover:shadow-secondary/30 hover:-translate-y-0.5"
            >
              Start Writing Free
              <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/browse"
              className="flex items-center gap-2 rounded-full border border-border bg-card/50 px-8 py-4 text-lg font-semibold backdrop-blur-sm transition-all hover:bg-card hover:-translate-y-0.5"
            >
              Explore as a Reader
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border/50 bg-card/80 backdrop-blur-lg">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4">
          {[
            { value: "500+", label: "Active Writers" },
            { value: "5K+", label: "Stories Published" },
            { value: "10K+", label: "Active Readers" },
            { value: "Free", label: "To Get Started" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-extrabold text-secondary sm:text-4xl">{stat.value}</div>
              <div className="mt-1 text-sm font-medium text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
                Succeed
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              We built Novel Nooks to empower writers. Here&apos;s what you get when you join.
            </p>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <div
                key={b.title}
                className="group rounded-2xl border border-border/50 bg-card p-7 transition-all hover:shadow-lg hover:-translate-y-1"
              >
                <div className={`inline-flex rounded-xl bg-gradient-to-br ${b.gradient} p-3 text-white`}>
                  {b.icon}
                </div>
                <h3 className="mt-5 text-lg font-bold">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted/40 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Get Started in 3 Steps</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              From sign-up to your first published chapter in minutes.
            </p>
          </div>

          <div className="mt-14 grid gap-12 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.num} className="relative text-center">
                {i < 2 && (
                  <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-gradient-to-r from-secondary/20 to-primary/20 md:block" />
                )}
                <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                  <span className="text-2xl font-extrabold">{s.num}</span>
                </div>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Monetization Breakdown */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                Monetization
              </div>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                How You Earn on Novel Nooks
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Readers purchase coins and spend them to unlock your premium chapters.
                You earn a share of every coin spent on your content.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Set chapters as free or premium — you choose",
                  "Earn coins every time a reader unlocks a premium chapter",
                  "Receive direct tips from fans who love your work",
                  "Track every transaction in your earnings dashboard",
                  "Withdraw earnings once you reach the minimum threshold",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-sm text-foreground/80">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-2xl border border-border bg-card p-8 shadow-xl">
                <h3 className="text-center text-lg font-bold text-muted-foreground">Example Earnings</h3>
                <div className="mt-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-border/50 pb-4">
                    <span className="text-sm text-muted-foreground">1,000 readers unlock a chapter</span>
                    <span className="font-bold text-secondary">1,000 coins</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-4">
                    <span className="text-sm text-muted-foreground">50 fans send tips</span>
                    <span className="font-bold text-secondary">500 coins</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-4">
                    <span className="text-sm text-muted-foreground">Your share (70%)</span>
                    <span className="font-bold text-primary">1,050 coins</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Potential monthly earnings</span>
                    <span className="text-2xl font-extrabold text-primary">Varies</span>
                  </div>
                </div>
                <p className="mt-4 text-center text-xs text-muted-foreground">
                  Earnings depend on your readership and chapter pricing. The more you write, the more you earn.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 via-transparent to-primary/5" />
        <div className="absolute left-1/4 top-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-secondary/5 blur-3xl" />
        <div className="absolute right-1/4 top-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Image src="/logo.png" alt="Novel Nooks" width={64} height={64} className="mx-auto mb-6" unoptimized />
          <h2 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
            Ready to Share Your{" "}
            <span className="bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
              Story
            </span>
            ?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Join hundreds of writers already publishing on Novel Nooks. Sign up today, publish
            your first chapter, and start building your readership.
          </p>
          <div className="mt-10">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-secondary to-deep-teal px-10 py-4 text-lg font-bold text-white shadow-xl shadow-secondary/25 transition-all hover:shadow-2xl hover:shadow-secondary/30 hover:-translate-y-0.5"
            >
              Create Your Writer Account
              <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            100% free to join. No credit card needed.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Image src="/icon.png" alt="Novel Nooks" width={28} height={28} unoptimized />
              <span className="text-lg font-bold text-primary">Novel Nooks</span>
            </div>
            <div className="flex gap-6">
              <Link href="/" className="text-sm text-foreground/70 hover:text-foreground">Home</Link>
              <Link href="/browse" className="text-sm text-foreground/70 hover:text-foreground">Browse</Link>
              <Link href="/register" className="text-sm text-foreground/70 hover:text-foreground">Sign Up</Link>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Novel Nooks
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
