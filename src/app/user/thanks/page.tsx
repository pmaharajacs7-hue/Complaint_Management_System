import Link from "next/link";
import { requireUser } from "@/lib/session";

export default async function Thanks() {
  await requireUser();
  return (
    <div className="card thanks stack">
      <p className="big">தொடர்பு கொண்டதற்கு நன்றி</p>
      <p>
        உங்கள் பிரச்சினை அரசின் கவனத்திற்கு கொண்டு செல்லப்பட்டு 15 நாட்களில் தீர்வுகள் பகுதியில் உங்களுக்கு பதில்
        தகவல் தெரிவிக்கப்படும்.
      </p>
      <Link className="btn" href="/user/solutions">தீர்வுகள் பகுதிக்குச் செல்</Link>
      <Link className="btn secondary" href="/user">முகப்பு</Link>
    </div>
  );
}
