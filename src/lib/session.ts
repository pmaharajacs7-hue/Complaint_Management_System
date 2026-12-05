import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

const COOKIE = "vc_session";

export type Role = "user" | "president";
export type Session = { role: Role; uid?: string };

export type UserRow = { id: string; phone: string; aadhaar_path: string | null };

function secretKey() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random text of 32+ characters.");
  }
  return new TextEncoder().encode(s);
}

export async function createSession(session: Session) {
  const days = session.role === "president" ? 1 : 7;
  const token = await new SignJWT({ role: session.role, uid: session.uid })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(secretKey());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * days,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (payload.role !== "user" && payload.role !== "president") return null;
    return { role: payload.role, uid: typeof payload.uid === "string" ? payload.uid : undefined };
  } catch {
    return null;
  }
}

/** For user pages/actions. Redirects to the login page if not signed in as a villager. */
export async function requireUser(): Promise<UserRow> {
  const s = await getSession();
  if (!s || s.role !== "user" || !s.uid) redirect("/login");
  const { data } = await db()
    .from("users")
    .select("id, phone, aadhaar_path")
    .eq("id", s.uid)
    .maybeSingle();
  if (!data) redirect("/login");
  return data as UserRow;
}

/** For president pages/actions. Redirects to the president login page otherwise. */
export async function requirePresident() {
  const s = await getSession();
  if (!s || s.role !== "president") redirect("/president/login");
}
