import Link from "next/link";
import { db } from "@/lib/db";
import { requirePresident } from "@/lib/session";
import { formatDate, STATUS_LABEL } from "@/lib/text";

type Row = {
  id: string;
  body: string;
  status: string;
  created_at: string;
  users: { phone: string } | { phone: string }[] | null;
};

const TABS = [
  { key: "all", label: "அனைத்தும்" },
  { key: "pending", label: STATUS_LABEL.pending },
  { key: "in_progress", label: STATUS_LABEL.in_progress },
  { key: "solved", label: STATUS_LABEL.solved },
];

export default async function PresidentHome({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePresident();
  const { status } = await searchParams;
  const active = TABS.some((t) => t.key === status) ? status! : "all";

  let q = db()
    .from("complaints")
    .select("id, body, status, created_at, users(phone)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (active !== "all") q = q.eq("status", active);
  const { data } = await q;
  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <h1>புகார்கள்</h1>
      <nav className="tabs" aria-label="நிலை வடிகட்டி">
        {TABS.map((t) => (
          <Link key={t.key} href={t.key === "all" ? "/president" : `/president?status=${t.key}`}
                aria-current={active === t.key ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 && <p className="card">புகார்கள் எதுவும் இல்லை.</p>}

      {rows.map((r) => {
        const phone = Array.isArray(r.users) ? r.users[0]?.phone : r.users?.phone;
        return (
          <Link key={r.id} href={`/president/${r.id}`} className="card complaint-link">
            <div className="row">
              <span className="meta">{formatDate(r.created_at)} · {phone}</span>
              <span className={`badge ${r.status}`}>{STATUS_LABEL[r.status]}</span>
            </div>
            <p>{r.body.length > 140 ? r.body.slice(0, 140) + "…" : r.body}</p>
          </Link>
        );
      })}
    </>
  );
}
