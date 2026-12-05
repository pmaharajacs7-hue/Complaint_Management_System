import Link from "next/link";
import { requireUser } from "@/lib/session";
import { AadhaarForm } from "@/components/forms";

export default async function UserHome() {
  const user = await requireUser();

  if (!user.aadhaar_path) {
    return (
      <>
        <h1>ஆதார் அட்டையைப் பதிவேற்றவும்</h1>
        <p className="sub">
          நீங்கள் இந்த கிராமத்தைச் சேர்ந்தவர் என்பதை உறுதிப்படுத்த, முதல் முறை மட்டும் ஆதார் அட்டையின் படம் தேவை.
        </p>
        <AadhaarForm />
      </>
    );
  }

  return (
    <div className="stack">
      <h1>வணக்கம்</h1>
      <p className="sub">கைபேசி எண்: {user.phone}</p>
      <Link className="btn" href="/user/new">புகார் பதிவு செய்</Link>
      <Link className="btn secondary" href="/user/solutions">தீர்வுகள்</Link>
    </div>
  );
}
