import Link from "next/link";
import { signOut } from "@/lib/auth";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/courses", label: "Courses" },
  { href: "/tutor", label: "AI Tutor" },
];

export function AppSidebar({
  role,
  name,
}: {
  role: string;
  name: string;
}) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="border-b border-[var(--border)] px-5 py-5">
        <Link
          href="/dashboard"
          className="font-display text-xl font-semibold tracking-tight text-[var(--teal-700)]"
        >
          VertexLearn AI
        </Link>
        <p className="mt-1 text-xs text-[var(--muted)]">Learning, personalized</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--teal-50)] hover:text-[var(--teal-800)]"
          >
            {link.label}
          </Link>
        ))}
        {role === "INSTRUCTOR" && (
          <Link
            href="/instructor/courses/new"
            className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--teal-50)] hover:text-[var(--teal-800)]"
          >
            New course
          </Link>
        )}
      </nav>
      <div className="border-t border-[var(--border)] p-4">
        <p className="truncate text-sm font-medium text-[var(--ink)]">{name}</p>
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
          {role.toLowerCase()}
        </p>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
          className="mt-3"
        >
          <button
            type="submit"
            className="text-sm text-[var(--teal-700)] underline-offset-2 hover:underline"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
