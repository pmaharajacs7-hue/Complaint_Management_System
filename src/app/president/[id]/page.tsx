import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requirePresident } from "@/lib/session";
import { signedUrls } from "@/lib/storage";
import { formatDate, STATUS_LABEL } from "@/lib/text";
import { SolutionForm } from "@/components/forms";

type Solution = { id: string; body: string; image_path: string | null; created_at: string };
type Detail = {
  id: string;
  body: string;
  image_path: string | null;
  status: string;
  created_at: string;
  users: { phone: string; aadhaar_path: string | null } | { phone: string; aadhaar_path: string | null }[] | null;
  solutions: Solution[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ComplaintDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePresident();
  const { id } = await params;
  const { saved } = await searchParams;
  if (!UUID.test(id)) notFound();

  const { data } = await db()
    .from("complaints")
    .select(
      "id, body, image_path, status, created_at, users(phone, aadhaar_path), solutions(id, body, image_path, created_at)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const c = data as unknown as Detail;
  const user = Array.isArray(c.users) ? c.users[0] : c.users;
  const solutions = [...c.solutions].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const urls = await signedUrls([c.image_path, user?.aadhaar_path, ...solutions.map((s) => s.image_path)]);

  return (
    <>
      <p><Link href="/president">← புகார்கள்</Link></p>
      <h1>புகார் விவரம்</h1>

      <article className="card">
        <div className="row">
          <span className="meta">{formatDate(c.created_at)}</span>
          <span className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</span>
        </div>
        <p className="meta">கைபேசி எண்: {user?.phone}</p>
        <p className="body-text">{c.body}</p>
        {c.image_path && urls[c.image_path] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="photo" src={urls[c.image_path]} alt="புகார் படம்" />
        )}
      </article>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>ஆதார் அட்டை</h2>
        {user?.aadhaar_path && urls[user.aadhaar_path] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="photo" src={urls[user.aadhaar_path]} alt="ஆதார் அட்டை" />
        ) : (
          <p className="meta">ஆதார் படம் இல்லை.</p>
        )}
      </section>

      {solutions.length > 0 && (
        <section>
          <h2>அளித்த தீர்வுகள்</h2>
          {solutions.map((s) => (
            <div className="card solution" key={s.id}>
              <p className="meta">{formatDate(s.created_at)}</p>
              <p className="body-text">{s.body}</p>
              {s.image_path && urls[s.image_path] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="photo" src={urls[s.image_path]} alt="தீர்வு படம்" />
              )}
            </div>
          ))}
        </section>
      )}

      <h2>தீர்வு அளிக்க</h2>
      {saved && <p className="notice" role="status">தீர்வு சேமிக்கப்பட்டது. கிராம மக்கள் இதைப் பார்க்கலாம்.</p>}
      <SolutionForm complaintId={c.id} currentStatus={c.status} />
    </>
  );
}
