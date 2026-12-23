"use client";

import { useEffect, useState } from "react";
import { IconPhoto, IconTrash } from "@tabler/icons-react";
import { PHOTO_TYPES } from "@/lib/pet-schema";

export type PhotoValue = { key: string; url: string | null; file: File | null };

/** Foto opcional con vista previa: elegir, cambiar o quitar. No sube nada; eso lo hace el formulario al guardar. */
export function PhotoPicker({
  id,
  label,
  value,
  onChange,
  error,
  onError,
}: {
  id: string;
  label: string;
  value: PhotoValue;
  onChange: (v: PhotoValue) => void;
  error?: string;
  onError: (message: string | undefined) => void;
}) {
  const [preview, setPreview] = useState<string | null>(value.url);

  useEffect(() => {
    if (!value.file) {
      setPreview(value.url);
      return;
    }
    const url = URL.createObjectURL(value.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value.file, value.url]);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) return onError("La foto debe ser JPG, PNG o WebP.");
    onError(undefined);
    onChange({ ...value, file });
  }

  return (
    <div>
      <p className="font-semibold text-teal-dark">
        {label} <span className="font-normal text-muted">(opcional)</span>
      </p>
      <div className="mt-2 flex items-center gap-4">
        <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#e9eeee] text-muted">
          {preview ? <img src={preview} alt="Vista previa" className="size-full object-cover" /> : <IconPhoto aria-hidden size={32} stroke={1.5} />}
        </div>
        <div className="flex flex-col items-start gap-1">
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 border-teal-dark px-4 font-semibold text-teal-dark hover:bg-teal-dark/8 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-teal-dark">
            {preview ? "Cambiar foto" : "Elegir foto"}
            <input
              id={id}
              type="file"
              accept={PHOTO_TYPES.join(",")}
              onChange={pick}
              aria-describedby={error ? `${id}-error` : undefined}
              className="sr-only"
            />
          </label>
          {preview && (
            <button
              type="button"
              onClick={() => onChange({ key: "", url: null, file: null })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-semibold text-[#a2301a] hover:bg-[#a2301a]/8"
            >
              <IconTrash aria-hidden size={17} stroke={1.75} />
              Quitar foto
            </button>
          )}
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[0.92rem] font-medium text-[#a2301a]">
          {error}
        </p>
      )}
    </div>
  );
}
