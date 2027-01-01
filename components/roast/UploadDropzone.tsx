"use client";

import { Dispatch, DragEvent, FormEvent, SetStateAction, useState } from "react";
import type { RoastData } from "@/types/roast";
import Button from "@/components/layout/Button";
import LoadingRoast from "@/components/roast/LoadingRoast";

const MAX_PDF_BYTES = 5 * 1024 * 1024;

type UploadDropzoneProps = {
  setRoastData: Dispatch<SetStateAction<RoastData | null>>;
  onSaved: () => void;
};

type RoastResponse = {
  success?: boolean;
  error?: string;
  saveError?: string;
  roast?: {
    weakPoints?: string[];
    strengths?: string[];
    recommendations?: string[];
    score?: number;
    comments?: string;
  };
};

function isPdfFile(file: File) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export default function UploadDropzone({ setRoastData, onSaved }: UploadDropzoneProps) {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  function acceptFile(nextFile: File | null) {
    setFile(nextFile);
    setMessage(null);
    setRoastData(null);
  }

  async function roastFile(nextFile: File | null) {
    setRoastData(null);

    if (!nextFile) {
      setMessage("Choose a PDF first.");
      return;
    }

    if (!isPdfFile(nextFile)) {
      setMessage("Only PDF files can be uploaded.");
      return;
    }

    if (nextFile.size > MAX_PDF_BYTES) {
      setMessage("PDF must be 5 MB or smaller.");
      return;
    }

    const body = new FormData();
    body.append("resume", nextFile);
    setLoading(true);
    setMessage(null);

    const response = await fetch("/api/roast", { method: "POST", body });
    const responseData = (await response.json()) as RoastResponse;
    setLoading(false);

    const roast = responseData.roast;
    if (
      !response.ok ||
      !responseData.success ||
      !roast ||
      typeof roast.score !== "number" ||
      !roast.comments ||
      !Array.isArray(roast.recommendations) ||
      roast.recommendations.length !== 3
    ) {
      setMessage(responseData.error ?? "Could not read the PDF.");
      return;
    }

    setRoastData({
      comments: roast.comments,
      score: roast.score,
      strengths: roast.strengths ?? [],
      weaknesses: roast.weakPoints ?? [],
      recommendations: roast.recommendations,
    });
    setMessage(responseData.saveError ?? null);
    if (!responseData.saveError) {
      onSaved();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await roastFile(file);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    const nextFile = event.dataTransfer.files?.[0] ?? null;
    acceptFile(nextFile);
    void roastFile(nextFile);
  }

  if (loading) {
    return <LoadingRoast />;
  }

  return (
    <form className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm" id="upload" onSubmit={handleSubmit}>
      <label
        className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center ${
          dragging ? "border-amber-600 bg-amber-50" : "border-stone-300 bg-stone-50"
        }`}
        htmlFor="resume"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <span className="text-base font-semibold text-stone-900">Drop your PDF resume here</span>
        <span className="mt-2 text-sm text-stone-600">or click to choose a file. PDF only, up to 5 MB.</span>
        <input
          className="sr-only"
          id="resume"
          name="resume"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => {
            acceptFile(event.target.files?.[0] ?? null);
          }}
        />
      </label>
      {file ? <p className="mt-3 text-sm text-stone-600">Selected file: {file.name}</p> : null}
      <Button className="mt-4 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white" type="submit">
        Upload
      </Button>
      {message ? <p className="mt-3 text-sm text-stone-700">{message}</p> : null}
    </form>
  );
}
