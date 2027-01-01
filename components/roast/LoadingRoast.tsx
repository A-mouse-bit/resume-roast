export default function LoadingRoast() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white px-6 py-10 text-center shadow-sm">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-stone-200 border-t-amber-600" />
      <p className="mt-4 text-sm font-semibold text-stone-900">Roasting your resume</p>
      <p className="mt-1 text-sm text-stone-600">The AI is reading the PDF and writing your feedback.</p>
    </div>
  );
}
