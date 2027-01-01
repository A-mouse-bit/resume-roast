"use client";

import { useEffect, useState } from "react";
import RecommendationsSection from "@/components/roast/RecommendationsSection";
import RoastHero from "@/components/roast/RoastHero";
import RoastHistory from "@/components/roast/RoastHistory";
import RoastScore from "@/components/roast/RoastScore";
import StrengthsSection from "@/components/roast/StrengthsSection";
import UploadDropzone from "@/components/roast/UploadDropzone";
import WeaknessesSection from "@/components/roast/WeaknessesSection";
import type { RoastData, SavedRoast } from "@/types/roast";

export default function RoastPage() {
  const [roastData, setRoastData] = useState<RoastData | null>(null);
  const [history, setHistory] = useState<SavedRoast[]>([]);
  const [historyMessage, setHistoryMessage] = useState<string | null>(null);

  async function loadHistory() {
    const response = await fetch("/api/roast");
    const result = (await response.json()) as {
      success?: boolean;
      error?: string;
      roasts?: SavedRoast[];
    };

    if (!response.ok || !result.success || !result.roasts) {
      setHistoryMessage(result.error ?? "Could not load your roasts.");
      return;
    }

    setHistoryMessage(null);
    setHistory(result.roasts);
    setRoastData((current) => current ?? result.roasts?.[0]?.feedback ?? null);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="space-y-6">
      <RoastHero />
      <UploadDropzone setRoastData={setRoastData} onSaved={loadHistory} />
      {historyMessage ? <p className="text-sm text-red-600">{historyMessage}</p> : null}
      <RoastScore roastData={roastData} />
      <StrengthsSection roastData={roastData} />
      <WeaknessesSection roastData={roastData} />
      <RecommendationsSection roastData={roastData} />
      <RoastHistory roasts={history} onSelect={setRoastData} />
    </div>
  );
}
