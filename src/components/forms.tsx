"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import ImageField from "./ImageField";
import {
  addSolution,
  createComplaint,
  presidentLogin,
  uploadAadhaar,
  userLogin,
  type FormState,
} from "@/app/actions";
import { countWords, MAX_COMPLAINT_WORDS, MAX_SOLUTION_WORDS } from "@/lib/text";

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn" type="submit" disabled={pending}>
      {pending ? "காத்திருக்கவும்..." : children}
    </button>
  );
}

function ErrorBox({ state }: { state: FormState }) {
  if (!state?.error) return null;
  return (
    <p className="error" role="alert">
      {state.error}
    </p>
  );
}

export function UserLoginForm() {
  const [state, action] = useActionState(userLogin, null);
  return (
    <form action={action} className="card">
      <div className="field">
        <label htmlFor="phone">கைபேசி எண்</label>
        <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel"
               placeholder="10 இலக்க எண்" maxLength={14} required />
      </div>
      <ErrorBox state={state} />
      <Submit>உள்நுழை</Submit>
    </form>
  );
}

export function PresidentLoginForm() {
  const [state, action] = useActionState(presidentLogin, null);
  return (
    <form action={action} className="card">
      <div className="field">
        <label htmlFor="phone">கைபேசி எண்</label>
        <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="username"
               placeholder="10 இலக்க எண்" maxLength={14} required />
      </div>
      <div className="field">
        <label htmlFor="password">கடவுச்சொல்</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <ErrorBox state={state} />
      <Submit>உள்நுழை</Submit>
    </form>
  );
}

export function AadhaarForm() {
  const [state, action] = useActionState(uploadAadhaar, null);
  return (
    <form action={action} className="card">
      <ImageField
        name="aadhaar"
        label="ஆதார் அட்டையின் படம்"
        required
        hint="அட்டையின் முன்பக்கத்தை தெளிவாகப் படம் எடுக்கவும். இது கிராம ஊராட்சி தலைவருக்கு மட்டுமே தெரியும்."
      />
      <ErrorBox state={state} />
      <Submit>பதிவேற்று</Submit>
    </form>
  );
}

export function ComplaintForm() {
  const [state, action] = useActionState(createComplaint, null);
  const [text, setText] = useState("");
  const words = countWords(text);
  const over = words > MAX_COMPLAINT_WORDS;
  return (
    <form action={action} className="card">
      <div className="field">
        <label htmlFor="body">உங்கள் பிரச்சினை <span className="req">*</span></label>
        <textarea id="body" name="body" rows={7} required value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="உங்கள் பிரச்சினையை இங்கே எழுதவும்..." />
        <p className={over ? "count over" : "count"}>
          {words} / {MAX_COMPLAINT_WORDS} சொற்கள்
        </p>
      </div>
      <ImageField name="image" label="படம்" hint="பிரச்சினையைக் காட்டும் படம் இருந்தால் சேர்க்கவும்." />
      <ErrorBox state={state} />
      <Submit>புகாரைச் சமர்ப்பி</Submit>
    </form>
  );
}

export function SolutionForm({ complaintId, currentStatus }: { complaintId: string; currentStatus: string }) {
  const [state, action] = useActionState(addSolution.bind(null, complaintId), null);
  const [text, setText] = useState("");
  const words = countWords(text);
  const over = words > MAX_SOLUTION_WORDS;
  return (
    <form action={action} className="card">
      <div className="field">
        <label htmlFor="body">தீர்வு <span className="req">*</span></label>
        <textarea id="body" name="body" rows={6} required value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="இந்தப் புகாருக்கான தீர்வு / நடவடிக்கையை எழுதவும்..." />
        <p className={over ? "count over" : "count"}>
          {words} / {MAX_SOLUTION_WORDS} சொற்கள்
        </p>
      </div>
      <ImageField name="image" label="தீர்வு படம்" hint="வேலை முடிந்த படம் போன்றவற்றைச் சேர்க்கலாம்." />
      <div className="field">
        <label htmlFor="status">புகாரின் நிலை</label>
        <select id="status" name="status" defaultValue={currentStatus === "pending" ? "in_progress" : currentStatus}>
          <option value="in_progress">நடவடிக்கையில்</option>
          <option value="solved">தீர்க்கப்பட்டது</option>
          <option value="pending">நிலுவையில்</option>
        </select>
      </div>
      <ErrorBox state={state} />
      <Submit>தீர்வை அனுப்பு</Submit>
    </form>
  );
}
