import Link from "next/link";
import { auth } from "@/lib/auth";

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="min-h-screen">
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-display text-lg font-semibold tracking-tight text-white/95">
          VertexLearn AI
        </span>
        <nav className="flex items-center gap-3">
          {session?.user ? (
            <Link href="/dashboard" className="btn-secondary !bg-white/95">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-white/90 hover:text-white"
              >
                Sign in
              </Link>
              <Link href="/register" className="btn-secondary !bg-white/95">
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero-plane relative min-h-[100svh] overflow-hidden text-white">
        <div className="absolute inset-0 opacity-30">
          <div className="animate-float absolute -right-20 top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-10 left-10 h-56 w-56 rounded-full bg-teal-200/20 blur-3xl" />
        </div>
        <div className="relative mx-auto flex min-h-[100svh] max-w-5xl flex-col justify-center px-6 pb-24 pt-28 md:px-10">
          <p className="animate-fade-up font-display text-5xl font-semibold tracking-tight md:text-7xl">
            VertexLearn AI
          </p>
          <h1 className="animate-fade-up-delay mt-5 max-w-2xl text-xl font-medium text-white/90 md:text-2xl">
            Personalized courses, an intelligent tutor, and assessments that
            adapt to how you learn.
          </h1>
          <p className="animate-fade-up-delay mt-4 max-w-xl text-base text-white/75">
            An AI-powered LMS for instructors who teach and students who want
            real-time support—not generic chatbots.
          </p>
          <div className="animate-fade-up-delay mt-10 flex flex-wrap gap-3">
            <Link
              href={session ? "/dashboard" : "/register"}
              className="btn-primary !bg-white !text-[var(--teal-800)] hover:!bg-teal-50"
            >
              Start learning
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center rounded-md border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Demo sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
