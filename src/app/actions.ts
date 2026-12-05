"use server";

import { createHash, timingSafeEqual } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession, requirePresident, requireUser } from "@/lib/session";
import { saveImage, UploadError } from "@/lib/storage";
import { countWords, normalizePhone, MAX_COMPLAINT_WORDS, MAX_SOLUTION_WORDS } from "@/lib/text";

export type FormState = { error?: string } | null;

const sha = (s: string) => createHash("sha256").update(s).digest();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------- Login / logout ---------- */

export async function userLogin(_prev: FormState, fd: FormData): Promise<FormState> {
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  if (!phone) return { error: "சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்." };

  const { data, error } = await db()
    .from("users")
    .upsert({ phone }, { onConflict: "phone" })
    .select("id")
    .single();
  if (error || !data) {
    console.error("LOGIN ERROR:", error);
    return { error: "உள்நுழைய முடியவில்லை. மீண்டும் முயற்சிக்கவும்." };
  }

  await createSession({ role: "user", uid: data.id });
  redirect("/user");
}

export async function presidentLogin(_prev: FormState, fd: FormData): Promise<FormState> {
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  const password = String(fd.get("password") ?? "");
  const wantPhone = process.env.PRESIDENT_PHONE ?? "";
  const wantPass = process.env.PRESIDENT_PASSWORD ?? "";

  const ok =
    !!phone &&
    !!wantPhone &&
    !!wantPass &&
    timingSafeEqual(sha(phone), sha(wantPhone)) &&
    timingSafeEqual(sha(password), sha(wantPass));

  if (!ok) {
    await sleep(800); // slows down password guessing
    return { error: "கைபேசி எண் அல்லது கடவுச்சொல் தவறானது." };
  }
  await createSession({ role: "president" });
  redirect("/president");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

/* ---------- Villager actions ---------- */

export async function uploadAadhaar(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  let path: string | null;
  try {
    path = await saveImage(fd.get("aadhaar"), `aadhaar/${user.id}`);
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }
  if (!path) return { error: "ஆதார் அட்டையின் படத்தைத் தேர்ந்தெடுக்கவும்." };

  const { error } = await db().from("users").update({ aadhaar_path: path }).eq("id", user.id);
  if (error) return { error: "சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்." };

  redirect("/user");
}

export async function createComplaint(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!user.aadhaar_path) redirect("/user");

  const body = String(fd.get("body") ?? "").trim();
  const words = countWords(body);
  if (words === 0) return { error: "உங்கள் பிரச்சினையை எழுதவும்." };
  if (words > MAX_COMPLAINT_WORDS)
    return { error: `அதிகபட்சம் ${MAX_COMPLAINT_WORDS} சொற்கள் மட்டுமே. நீங்கள் ${words} சொற்கள் எழுதியுள்ளீர்கள்.` };

  let imagePath: string | null;
  try {
    imagePath = await saveImage(fd.get("image"), `complaints/${user.id}`);
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }

  const { error } = await db()
    .from("complaints")
    .insert({ user_id: user.id, body, image_path: imagePath });
  if (error) return { error: "புகாரைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்." };

  redirect("/user/thanks");
}

/* ---------- President actions ---------- */

export async function addSolution(complaintId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  await requirePresident();

  const body = String(fd.get("body") ?? "").trim();
  const status = String(fd.get("status") ?? "");
  if (!["pending", "in_progress", "solved"].includes(status)) return { error: "நிலையைத் தேர்ந்தெடுக்கவும்." };
  const words = countWords(body);
  if (words === 0) return { error: "தீர்வை எழுதவும்." };
  if (words > MAX_SOLUTION_WORDS) return { error: `அதிகபட்சம் ${MAX_SOLUTION_WORDS} சொற்கள் மட்டுமே.` };

  const { data: complaint } = await db().from("complaints").select("id").eq("id", complaintId).maybeSingle();
  if (!complaint) return { error: "இந்தப் புகார் கிடைக்கவில்லை." };

  let imagePath: string | null;
  try {
    imagePath = await saveImage(fd.get("image"), `solutions/${complaintId}`);
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    throw e;
  }

  const { error: e1 } = await db()
    .from("solutions")
    .insert({ complaint_id: complaintId, body, image_path: imagePath });
  if (e1) return { error: "தீர்வைச் சேமிக்க முடியவில்லை." };

  const { error: e2 } = await db().from("complaints").update({ status }).eq("id", complaintId);
  if (e2) return { error: "நிலையை மாற்ற முடியவில்லை." };

  revalidatePath(`/president/${complaintId}`);
  revalidatePath("/president");
  redirect(`/president/${complaintId}?saved=1`);
}
