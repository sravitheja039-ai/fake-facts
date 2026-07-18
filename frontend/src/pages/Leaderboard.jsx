import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getLeaderboard } from "../api";
import LeaderboardTable from "../components/LeaderboardTable";

function Leaderboard() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getLeaderboard();
      setData(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load leaderboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const topThree = data.slice(0, 3);
  const rest = data.slice(3);

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-black text-white sm:text-4xl">🏆 Leaderboard</h1>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-xl border border-gray-700 px-4 py-2 text-sm font-semibold text-gray-200 transition-all duration-300 hover:border-violet-500 hover:text-violet-300"
        >
          Back to Home
        </button>
      </div>

      {loading && <p className="animate-pulse text-gray-300">Loading top players...</p>}
      {error && (
        <div className="rounded-xl border border-rose-700 bg-rose-950/40 p-4">
          <p className="mb-3 text-sm text-rose-300">{error}</p>
          <button type="button" onClick={loadLeaderboard} className="rounded-lg border border-rose-500 px-3 py-2 text-xs text-rose-200">
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {topThree.length > 0 && (
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {topThree.map((player, idx) => {
                const style =
                  idx === 0
                    ? "border-yellow-500/40 bg-yellow-500/10"
                    : idx === 1
                      ? "border-slate-400/40 bg-slate-400/10"
                      : "border-amber-700/40 bg-amber-700/10";
                return (
                  <div key={player.username} className={`rounded-2xl border p-5 shadow-xl ${style}`}>
                    <p className="text-xs uppercase text-gray-300">Rank #{idx + 1}</p>
                    <h3 className="mt-2 text-xl font-bold text-white">{player.username}</h3>
                    <p className="mt-1 text-sm text-gray-300">Accuracy: {player.avgAccuracy}%</p>
                    <p className="text-sm text-gray-300">Questions: {player.totalQuestions}</p>
                  </div>
                );
              })}
            </div>
          )}

          {data.length === 0 ? (
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-300">
              No leaderboard data yet. Play a game to set the first score.
            </div>
          ) : (
            <LeaderboardTable players={rest.length > 0 ? rest : data} />
          )}
        </>
      )}
    </div>
  );
}

export default Leaderboard;
