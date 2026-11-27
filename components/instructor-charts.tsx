"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Row = { name: string; enrollments: number; avgScore: number };

export function InstructorCharts({ data }: { data: Row[] }) {
  if (data.length === 0) {
    return (
      <div className="border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
        Analytics appear once you have courses and attempts.
      </div>
    );
  }

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)] p-4">
      <h2 className="mb-4 text-lg font-semibold">Course performance</h2>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d5e0dc" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="enrollments" fill="#0a5f50" name="Enrollments" />
            <Bar dataKey="avgScore" fill="#c45c26" name="Avg score %" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
