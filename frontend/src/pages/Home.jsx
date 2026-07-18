import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import TopicSelector from "../components/TopicSelector";

function Home() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [topic, setTopic] = useState("Health");
  const [language, setLanguage] = useState(() => localStorage.getItem("fof-language") || "en");
  const [error, setError] = useState("");
  const languageOptions = [
    { value: "en", label: "English" },
    { value: "hi", label: "Hindi (हिंदी)" },
    { value: "ta", label: "Tamil (தமிழ்)" },
    { value: "te", label: "Telugu (తెలుగు)" },
    { value: "kn", label: "Kannada (ಕನ್ನಡ)" },
    { value: "ml", label: "Malayalam (മലയാളം)" },
    { value: "mr", label: "Marathi (मराठी)" },
    { value: "bn", label: "Bengali (বাংলা)" },
    { value: "gu", label: "Gujarati (ગુજરાતી)" },
    { value: "pa", label: "Punjabi (ਪੰਜਾਬੀ)" }
  ];

  const startQuiz = () => {
    if (!username.trim()) {
      setError("Please enter your name to begin.");
      return;
    }
    navigate("/quiz", { state: { username: username.trim(), topic, language } });
  };

  useEffect(() => {
    localStorage.setItem("fof-language", language);
  }, [language]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gray-950">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:28px_28px]" />
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="glass-card glow-border rounded-3xl border border-gray-800 p-8 shadow-xl">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-white sm:text-5xl">
            Can You Spot <span className="gradient-text">Fake News</span> in India?
          </h1>
          <p className="mb-8 max-w-2xl text-gray-300">
            Practice with India-focused headlines in simple language. Pick the fake, learn the red flags, and build stronger news judgment.
          </p>

          <div className="mb-8 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            {["5 Rounds", "AI-Powered", "Real vs Fake"].map((item) => (
              <div key={item} className="rounded-xl border border-gray-800 bg-gray-900/80 p-4 text-center text-gray-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-500/40">
                {item}
              </div>
            ))}
          </div>

          <div className="mb-6">
            <label htmlFor="username" className="mb-2 block text-sm font-semibold text-gray-300">
              Your Name
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-gray-700 bg-gray-800/90 px-4 py-3 text-gray-100 outline-none transition-all duration-300 placeholder:text-gray-500 focus:border-violet-500 focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)]"
            />
          </div>

          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold text-gray-300">Select Topic</p>
            <TopicSelector value={topic} onChange={setTopic} />
          </div>

          <div className="mb-8">
            <label htmlFor="language" className="mb-2 block text-sm font-semibold text-gray-300">
              Quiz Language
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-xl border border-gray-700 bg-gray-800/90 px-4 py-3 text-gray-100 outline-none transition-all duration-300 focus:border-violet-500"
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="mb-4 rounded-lg border border-rose-700 bg-rose-950/50 px-3 py-2 text-sm text-rose-300">{error}</p>}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={startQuiz}
              className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/25"
            >
              Start Quiz →
            </button>
            <button
              type="button"
              onClick={() => navigate("/leaderboard")}
              className="rounded-xl border border-gray-700 px-6 py-3 font-semibold text-gray-200 transition-all duration-300 hover:border-violet-500 hover:text-violet-300"
            >
              View Leaderboard 🏆
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
