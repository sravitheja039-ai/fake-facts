function HeadlineCard({ text, label, image, onClick, disabled, isFake, answered, wasChosen }) {
  const classes = answered
    ? isFake
      ? "border-rose-500 bg-rose-950/60"
      : "border-emerald-500 bg-emerald-950/60"
    : "border-gray-700 hover:border-violet-500 hover:scale-[1.02]";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative w-full overflow-hidden rounded-2xl border p-6 text-left shadow-xl transition-all duration-300 ${classes}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-violet-500/5 via-transparent to-transparent" />
      {image && (
        <img
          src={image}
          alt={`${label} visual`}
          className="mb-4 h-44 w-full rounded-xl border border-gray-700 object-cover"
          loading="lazy"
        />
      )}
      <p className="mb-3 text-xs uppercase tracking-wider text-gray-400">{label}</p>
      <p className="text-lg font-semibold leading-relaxed text-gray-100">{text}</p>

      {answered && (
        <div className="mt-4 flex items-center gap-2">
          <span className={`text-xl ${isFake ? "text-rose-300" : "text-emerald-300"}`}>{isFake ? "❌" : "✅"}</span>
          {isFake && <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">FAKE</span>}
          {wasChosen && <span className="text-xs text-gray-300">Your selection</span>}
        </div>
      )}
    </button>
  );
}

export default HeadlineCard;
