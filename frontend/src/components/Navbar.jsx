import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-gray-800/80 bg-gray-950/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="text-xl font-black tracking-tight gradient-text drop-shadow-[0_0_12px_rgba(124,58,237,0.45)]">
          🔍 FakeOrFact
        </Link>
        <Link
          to="/leaderboard"
          className="rounded-lg border border-gray-700 bg-gray-900/60 px-4 py-2 text-sm font-medium text-gray-200 transition-all duration-300 hover:scale-105 hover:border-violet-500 hover:text-violet-300"
        >
          Leaderboard
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
