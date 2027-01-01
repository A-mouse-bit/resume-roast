type ScoreCircleProps = {
  score: number;
};

export default function ScoreCircle({ score }: ScoreCircleProps) {
  return (
    <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-8 border-amber-500 bg-amber-50">
      <span className="text-3xl font-semibold text-stone-900">{score}</span>
    </div>
  );
}
