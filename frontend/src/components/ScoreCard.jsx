function ScoreCard({ score, round }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-gray-200 shadow-lg">
      Score: <span className="font-bold text-violet-300">{score}</span> / {round}
    </div>
  );
}

export default ScoreCard;
