import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { ComplaintForm } from "@/components/forms";

export default async function NewComplaint() {
  const user = await requireUser();
  if (!user.aadhaar_path) redirect("/user");

  return (
    <>
      <h1>புகார் பதிவு செய்</h1>
      <p className="sub">உங்கள் பிரச்சினையை 200 சொற்களுக்குள் எழுதவும்.</p>
      <ComplaintForm />
    </>
  );
}
