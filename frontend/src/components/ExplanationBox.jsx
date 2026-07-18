function ExplanationBox({ explanation, tactic, context, realContext, fakeWhy, summary, wasCorrect }) {
  return (
    <div
      className={`mt-6 rounded-2xl border p-5 transition-all duration-300 ${
        wasCorrect ? "border-emerald-700 bg-emerald-950/40" : "border-rose-700 bg-rose-950/40"
      }`}
    >
      <h3 className="mb-2 text-lg font-bold text-gray-100">Why this fooled people:</h3>
      {context && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-300">Context: {context}</p>}
      {realContext && <p className="mb-2 text-sm text-emerald-200">Real context: {realContext}</p>}
      <p className="mb-3 text-sm leading-relaxed text-gray-300">{explanation}</p>
      {fakeWhy && <p className="mb-3 text-sm text-rose-200">Why fake: {fakeWhy}</p>}
      {summary && <p className="mb-3 text-sm text-gray-200">Summary: {summary}</p>}
      <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">Tactic: {tactic}</span>
    </div>
  );
}

export default ExplanationBox;
