import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const genres = [
    { name: "Horror", image: "/genres/Horror.jpeg" },
    { name: "Thriller", image: "/genres/Thriller.jpeg" },
    { name: "Sci-Fi", image: "/genres/Sci-fi.jpeg" },
    { name: "Mystery", image: "/genres/Mystery.jpeg" },
    { name: "Fantasy", image: "/genres/Fantasy.jpeg" },
    { name: "Romance", image: "/genres/Romance.jpeg" },
  ];

  const stats = [
    { value: "10K+", label: "Active Readers" },
    { value: "5K+", label: "Stories Published" },
    { value: "500+", label: "Authors" },
    { value: "1M+", label: "Chapters Read" },
  ];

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
            <Link href="/search" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Search
            </Link>
            <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-gradient-to-r from-primary to-primary-dark px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
            >
              Get Started Free
            </Link>
          </div>
          <Link
            href="/register"
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white md:hidden"
          >
            Join Free
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen overflow-hidden pt-24">
        <div className="absolute inset-0">
          <Image
            src="/hero/hero_1.jpeg"
            alt="Reading atmosphere"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
        </div>

        <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col items-center justify-center px-4 text-center sm:px-6">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-sm">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-primary" />
            Free to read, free to write
          </div>

          <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
            Your Next Favorite Story{" "}
            <span className="bg-gradient-to-r from-primary via-primary-light to-secondary bg-clip-text text-transparent">
              Starts Here
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Dive into thousands of novels across every genre. Read for free, support
            talented authors, and even publish your own stories to a growing community
            of passionate readers.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <Link
              href="/browse"
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-dark px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-primary/25 transition-all hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-0.5"
            >
              Start Reading
              <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-full border border-border bg-card/50 px-8 py-4 text-lg font-semibold backdrop-blur-sm transition-all hover:bg-card hover:-translate-y-0.5"
            >
              Create Free Account
            </Link>
          </div>

          {/* Floating book covers */}
          <div className="mt-16 flex items-end justify-center gap-3 sm:gap-4">
            {["/hero/hero_1.jpeg", "/hero/hero_2.jpeg", "/hero/hero_3.jpeg"].map((src, i) => (
              <div
                key={src}
                className={`relative overflow-hidden rounded-xl shadow-2xl transition-transform hover:-translate-y-2 ${
                  i === 1 ? "h-48 w-36 sm:h-64 sm:w-48" : "h-40 w-28 sm:h-52 sm:w-40"
                }`}
                style={{ transform: i === 0 ? "rotate(-6deg)" : i === 2 ? "rotate(6deg)" : "" }}
              >
                <Image
                  src={src}
                  alt="Book cover"
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="h-6 w-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 -mt-1 border-y border-border/50 bg-card/80 backdrop-blur-lg">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-extrabold text-primary sm:text-4xl">{stat.value}</div>
              <div className="mt-1 text-sm font-medium text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Genre Showcase */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Explore Every{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Genre</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              From epic fantasies to heart-racing thrillers, find stories that match your mood.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {genres.map((genre) => (
              <Link
                key={genre.name}
                href={`/search?tags=${genre.name}`}
                className="group relative h-48 overflow-hidden rounded-2xl sm:h-56"
              >
                <Image
                  src={genre.image}
                  alt={genre.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="text-xl font-bold text-white">{genre.name}</h3>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              View all genres
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/40 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Why Readers Love Novel Nooks</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Everything you need for the perfect reading experience.
            </p>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: (
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                ),
                title: "Thousands of Stories",
                desc: "A growing library of novels updated daily across 20+ genres.",
                gradient: "from-primary to-primary-dark",
              },
              {
                icon: (
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                ),
                title: "Support Authors",
                desc: "Gift coins directly to writers you love and fuel their creativity.",
                gradient: "from-secondary to-deep-teal",
              },
              {
                icon: (
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                ),
                title: "Publish & Earn",
                desc: "Share your stories with the world and earn coins from your readers.",
                gradient: "from-accent to-secondary",
              },
              {
                icon: (
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                ),
                title: "Read Anywhere",
                desc: "Seamless experience on phone, tablet, or desktop. Your library syncs everywhere.",
                gradient: "from-teal to-secondary",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border/50 bg-card p-6 transition-all hover:shadow-lg hover:-translate-y-1"
              >
                <div className={`inline-flex rounded-xl bg-gradient-to-br ${feature.gradient} p-3 text-white`}>
                  {feature.icon}
                </div>
                <h3 className="mt-4 text-lg font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Start Reading in 3 Steps</h2>
          </div>

          <div className="mt-14 grid gap-12 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create Your Account",
                desc: "Sign up for free and get 500 vouchers to unlock premium chapters right away.",
                color: "text-primary",
                bg: "bg-primary/10",
                icon: (
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                ),
              },
              {
                step: "02",
                title: "Discover Stories",
                desc: "Browse trending novels, explore genres, and find your next page-turner.",
                color: "text-secondary",
                bg: "bg-secondary/10",
                icon: (
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                ),
              },
              {
                step: "03",
                title: "Read & Engage",
                desc: "Dive in, rate books, leave comments, and support the authors you love.",
                color: "text-accent",
                bg: "bg-accent/10",
                icon: (
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                ),
              },
            ].map((item, i) => (
              <div key={item.step} className="relative text-center">
                {i < 2 && (
                  <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-gradient-to-r from-primary/20 to-secondary/20 md:block" />
                )}
                <div className={`relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl ${item.bg} ${item.color}`}>
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Writer CTA */}
      <section className="relative overflow-hidden py-24">
        <div className="absolute inset-0">
          <Image
            src="/hero/hero_2.jpeg"
            alt="Writing"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/80" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-1.5 text-sm font-medium text-secondary">
              For Writers
            </div>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Share Your Stories with the World
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Join hundreds of writers who publish on Novel Nooks. Use our intuitive writer
              dashboard to manage your books, track reader engagement, and earn coins
              from your growing fanbase.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-secondary to-deep-teal px-8 py-3.5 font-semibold text-white shadow-lg shadow-secondary/25 transition-all hover:shadow-xl hover:-translate-y-0.5"
              >
                Start Writing Today
              </Link>
              <Link
                href="/writer/benefits"
                className="rounded-full border border-border px-8 py-3.5 font-semibold transition-all hover:bg-card"
              >
                Learn More
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Free to publish
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Earn real income
              </div>
              <div className="flex items-center gap-2">
                <svg className="h-5 w-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Track analytics
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute left-1/4 top-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute right-1/4 top-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-secondary/5 blur-3xl" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <Image src="/logo.png" alt="Novel Nooks" width={64} height={64} className="mx-auto mb-6" unoptimized />
          <h2 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
            Ready to Start Your{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Reading Journey
            </span>
            ?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            Join thousands of readers and writers on Novel Nooks. Sign up today and
            get 500 free vouchers to unlock premium stories.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-dark px-10 py-4 text-lg font-bold text-white shadow-xl shadow-primary/25 transition-all hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-0.5"
            >
              Join Novel Nooks — It&apos;s Free
              <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            No credit card required. Start reading in seconds.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <Image src="/icon.png" alt="Novel Nooks" width={28} height={28} unoptimized />
                <span className="text-lg font-bold text-primary">Novel Nooks</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Your home for thousands of stories. Read, write, and discover amazing novels.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Discover</h4>
              <div className="mt-3 flex flex-col gap-2">
                <Link href="/browse" className="text-sm text-foreground/70 hover:text-foreground">Browse Stories</Link>
                <Link href="/search" className="text-sm text-foreground/70 hover:text-foreground">Search</Link>
                <Link href="/search?tags=Romance" className="text-sm text-foreground/70 hover:text-foreground">Romance</Link>
                <Link href="/search?tags=Fantasy" className="text-sm text-foreground/70 hover:text-foreground">Fantasy</Link>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Create</h4>
              <div className="mt-3 flex flex-col gap-2">
                <Link href="/dashboard" className="text-sm text-foreground/70 hover:text-foreground">Writer Dashboard</Link>
                <Link href="/books/new" className="text-sm text-foreground/70 hover:text-foreground">Publish a Story</Link>
                <Link href="/earnings" className="text-sm text-foreground/70 hover:text-foreground">Earnings</Link>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Account</h4>
              <div className="mt-3 flex flex-col gap-2">
                <Link href="/register" className="text-sm text-foreground/70 hover:text-foreground">Sign Up</Link>
                <Link href="/login" className="text-sm text-foreground/70 hover:text-foreground">Sign In</Link>
                <Link href="/shop" className="text-sm text-foreground/70 hover:text-foreground">Buy Coins</Link>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Novel Nooks. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
