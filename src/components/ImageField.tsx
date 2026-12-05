"use client";

import { useRef, useState } from "react";

const SAFE_RAW_BYTES = 3.5 * 1024 * 1024;

/** Shrinks phone photos (often 4-8 MB) to a ~1600px JPEG so uploads are fast and fit server limits. */
async function compress(file: File, maxDim = 1600, quality = 0.85): Promise<File> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("no blob");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

type Props = {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
};

export default function ImageField({ name, label, required, hint }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange() {
    const input = inputRef.current;
    if (!input) return;
    setError(null);
    const file = input.files?.[0];
    if (!file) {
      setPreview(null);
      return;
    }

    setBusy(true);
    input.setCustomValidity("படம் தயாராகிறது, சற்று காத்திருக்கவும்...");
    let final: File = file;
    try {
      const small = await compress(file);
      if (small.size < file.size || file.size > SAFE_RAW_BYTES) final = small;
    } catch {
      if (file.size > SAFE_RAW_BYTES) {
        input.value = "";
        setPreview(null);
        setError("இந்தப் படத்தைப் பயன்படுத்த முடியவில்லை. வேறு படத்தைத் தேர்ந்தெடுக்கவும்.");
        input.setCustomValidity("");
        setBusy(false);
        return;
      }
    }

    if (final !== file) {
      const dt = new DataTransfer();
      dt.items.add(final);
      input.files = dt.files;
    }
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(final);
    });
    input.setCustomValidity("");
    setBusy(false);
  }

  return (
    <div className="field">
      <label htmlFor={name}>
        {label} {required ? <span className="req">*</span> : <span className="opt">(விருப்பம்)</span>}
      </label>
      {hint && <p className="hint">{hint}</p>}
      <input
        ref={inputRef}
        id={name}
        name={name}
        type="file"
        accept="image/*"
        required={required}
        onChange={onChange}
      />
      {busy && <p className="hint">படம் தயாராகிறது...</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="preview" src={preview} alt="தேர்ந்தெடுத்த படம்" />
      )}
    </div>
  );
}
