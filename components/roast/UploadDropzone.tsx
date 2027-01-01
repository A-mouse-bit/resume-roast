"use client";

import { Dispatch, FormEvent, SetStateAction, useCallback, useState } from "react";
import { DropEvent, ErrorCode, FileRejection, useDropzone } from "react-dropzone";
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

function rejectionMessage(rejections: FileRejection[]) {
  const code = rejections[0]?.errors[0]?.code;
  if (code === ErrorCode.FileTooLarge) {
    return "PDF must be 5 MB or smaller.";
  }
  if (code === ErrorCode.TooManyFiles) {
    return "Upload one PDF at a time.";
  }
  return "Only PDF files can be uploaded.";
}

export default function UploadDropzone({ setRoastData, onSaved }: UploadDropzoneProps) {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const roastFile = useCallback(
    async (nextFile: File | null) => {
      setRoastData(null);

      if (!nextFile) {
        setMessage("Choose a PDF first.");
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
    },
    [onSaved, setRoastData],
  );

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[], event: DropEvent) => {
      if (fileRejections.length) {
        setFile(null);
        setRoastData(null);
        setMessage(rejectionMessage(fileRejections));
        return;
      }

      const nextFile = acceptedFiles[0] ?? null;
      setFile(nextFile);
      setMessage(null);
      setRoastData(null);

      if ("dataTransfer" in event && nextFile) {
        void roastFile(nextFile);
      }
    },
    [roastFile, setRoastData],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: MAX_PDF_BYTES,
    multiple: false,
    disabled: loading,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await roastFile(file);
  }

  if (loading) {
    return <LoadingRoast />;
  }

  return (
    <form className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm" id="upload" onSubmit={handleSubmit}>
      <div
        {...getRootProps()}
        className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center ${
          isDragActive ? "border-amber-600 bg-amber-50" : "border-stone-300 bg-stone-50"
        }`}
      >
        <input {...getInputProps({ id: "resume", name: "resume" })} />
        <span className="text-base font-semibold text-stone-900">Drop your PDF resume here</span>
        <span className="mt-2 text-sm text-stone-600">or click to choose a file. PDF only, up to 5 MB.</span>
      </div>
      {file ? <p className="mt-3 text-sm text-stone-600">Selected file: {file.name}</p> : null}
      <Button className="mt-4 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white" type="submit">
        Upload
      </Button>
      {message ? <p className="mt-3 text-sm text-stone-700">{message}</p> : null}
    </form>
  );
}
