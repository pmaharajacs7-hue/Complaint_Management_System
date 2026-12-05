import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function Home() {
  const s = await getSession();
  if (s?.role === "president") redirect("/president");
  if (s?.role === "user") redirect("/user");

  return (
    <div className="stack">
      <h1>வணக்கம்!</h1>
      <p className="sub">உங்கள் கிராமத்தின் குறைகளை நேரடியாக ஊராட்சி தலைவருக்குத் தெரிவிக்கலாம்.</p>
      <Link className="btn" href="/login">கிராம மக்கள் உள்நுழைவு</Link>
      <Link className="btn secondary" href="/president/login">தலைவர் உள்நுழைவு</Link>
    </div>
  );
}
