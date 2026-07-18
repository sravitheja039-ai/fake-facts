function LeaderboardTable({ players }) {
  const colorForAccuracy = (acc) => {
    if (acc >= 80) return "text-emerald-300";
    if (acc >= 60) return "text-amber-300";
    return "text-rose-300";
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-gray-900 shadow-xl">
      <table className="min-w-full divide-y divide-gray-800">
        <thead className="bg-gray-900/70">
          <tr className="text-left text-xs uppercase tracking-wider text-gray-400">
            <th className="px-4 py-3">Rank</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Accuracy %</th>
            <th className="px-4 py-3">Questions Attempted</th>
            <th className="px-4 py-3">Best Topic</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {players.map((player, idx) => (
            <tr key={player.username} className="text-sm text-gray-200">
              <td className="px-4 py-3 font-semibold">#{idx + 1}</td>
              <td className="px-4 py-3">{player.username}</td>
              <td className={`px-4 py-3 font-semibold ${colorForAccuracy(player.avgAccuracy)}`}>{player.avgAccuracy}%</td>
              <td className="px-4 py-3">{player.totalQuestions}</td>
              <td className="px-4 py-3">{player.bestTopic}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LeaderboardTable;
