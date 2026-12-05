import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { signedUrls } from "@/lib/storage";
import { formatDate, STATUS_LABEL } from "@/lib/text";

type Solution = { id: string; body: string; image_path: string | null; created_at: string };
type Complaint = {
  id: string;
  body: string;
  image_path: string | null;
  status: string;
  created_at: string;
  solutions: Solution[];
};

export default async function SolutionsPage() {
  const user = await requireUser();

  const { data } = await db()
    .from("complaints")
    .select("id, body, image_path, status, created_at, solutions(id, body, image_path, created_at)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const complaints = ((data ?? []) as unknown as Complaint[]).map((c) => ({
    ...c,
    solutions: [...c.solutions].sort((a, b) => a.created_at.localeCompare(b.created_at)),
  }));

  const urls = await signedUrls(complaints.flatMap((c) => [c.image_path, ...c.solutions.map((s) => s.image_path)]));

  return (
    <>
      <h1>தீர்வுகள்</h1>
      <p className="sub">நீங்கள் பதிவு செய்த புகார்களும், தலைவர் அளித்த தீர்வுகளும்.</p>

      {complaints.length === 0 && (
        <div className="card stack">
          <p>நீங்கள் இதுவரை புகார் எதுவும் பதிவு செய்யவில்லை.</p>
          <Link className="btn" href="/user/new">புகார் பதிவு செய்</Link>
        </div>
      )}

      {complaints.map((c) => (
        <article className="card" key={c.id}>
          <div className="row">
            <span className="meta">{formatDate(c.created_at)}</span>
            <span className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</span>
          </div>
          <p className="body-text">{c.body}</p>
          {c.image_path && urls[c.image_path] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="photo" src={urls[c.image_path]} alt="புகார் படம்" />
          )}

          {c.solutions.length === 0 ? (
            <p className="meta">தலைவரின் பதில் இன்னும் வரவில்லை.</p>
          ) : (
            c.solutions.map((s) => (
              <div className="solution" key={s.id}>
                <p className="meta">தலைவரின் தீர்வு · {formatDate(s.created_at)}</p>
                <p className="body-text">{s.body}</p>
                {s.image_path && urls[s.image_path] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="photo" src={urls[s.image_path]} alt="தீர்வு படம்" />
                )}
              </div>
            ))
          )}
        </article>
      ))}
    </>
  );
}
