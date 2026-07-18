import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { generateHeadline } from "../api";
import HeadlineCard from "../components/HeadlineCard";
import ExplanationBox from "../components/ExplanationBox";
import ProgressBar from "../components/ProgressBar";
import ScoreCard from "../components/ScoreCard";

const TOTAL_ROUNDS = 5;

function Quiz() {
  const location = useLocation();
  const navigate = useNavigate();
  const username = location.state?.username;
  const topic = location.state?.topic;
  const language = location.state?.language || "en";

  const t = {
    en: {
      round: "Round",
      fakeQuestion: "Which Indian headline is FAKE?",
      loading: "Generating India-focused headlines...",
      redFlag: "RED FLAG",
      retry: "Retry",
      next: "Next Round →",
      results: "See Results →"
    },
    hi: {
      round: "राउंड",
      fakeQuestion: "इनमें से कौन-सी भारतीय हेडलाइन FAKE है?",
      loading: "भारत-केंद्रित हेडलाइंस बनाई जा रही हैं...",
      redFlag: "सावधान",
      retry: "फिर से प्रयास करें",
      next: "अगला राउंड →",
      results: "परिणाम देखें →"
    },
    kn: {
      round: "ಸುತ್ತು",
      fakeQuestion: "ಇವುಗಳಲ್ಲಿ ಯಾವ ಭಾರತೀಯ ಶೀರ್ಷಿಕೆ FAKE?",
      loading: "ಭಾರತ ಕೇಂದ್ರೀಕೃತ ಶೀರ್ಷಿಕೆಗಳನ್ನು ಸೃಷ್ಟಿಸಲಾಗುತ್ತಿದೆ...",
      redFlag: "ಎಚ್ಚರಿಕೆ",
      retry: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
      next: "ಮುಂದಿನ ಸುತ್ತು →",
      results: "ಫಲಿತಾಂಶ ನೋಡಿ →"
    },
    ta: {
      round: "சுற்று",
      fakeQuestion: "இவற்றில் எந்த இந்திய தலைப்பு FAKE?",
      loading: "இந்திய மையப்படுத்திய தலைப்புகள் உருவாக்கப்படுகின்றன...",
      redFlag: "எச்சரிக்கை",
      retry: "மீண்டும் முயற்சி",
      next: "அடுத்த சுற்று →",
      results: "முடிவுகள் காண்க →"
    },
    te: {
      round: "రౌండ్",
      fakeQuestion: "వీటిలో ఏ భారతీయ శీర్షిక FAKE?",
      loading: "భారతదేశంపై ఆధారిత శీర్షికలు తయారవుతున్నాయి...",
      redFlag: "హెచ్చరిక",
      retry: "మళ్లీ ప్రయత్నించండి",
      next: "తదుపరి రౌండ్ →",
      results: "ఫలితాలు చూడండి →"
    },
    ml: {
      round: "റൗണ്ട്",
      fakeQuestion: "ഇവയിൽ ഏത് ഇന്ത്യൻ ഹെഡ്ലൈൻ FAKE?",
      loading: "ഇന്ത്യാകേന്ദ്രിത ഹെഡ്ലൈനുകൾ സൃഷ്ടിക്കപ്പെടുന്നു...",
      redFlag: "ജാഗ്രത",
      retry: "വീണ്ടും ശ്രമിക്കുക",
      next: "അടുത്ത റൗണ്ട് →",
      results: "ഫലം കാണുക →"
    },
    mr: {
      round: "फेरी",
      fakeQuestion: "यापैकी कोणती भारतीय हेडलाइन FAKE आहे?",
      loading: "भारत-केंद्रित हेडलाइन तयार होत आहेत...",
      redFlag: "इशारा",
      retry: "पुन्हा प्रयत्न करा",
      next: "पुढील फेरी →",
      results: "निकाल पहा →"
    },
    bn: {
      round: "রাউন্ড",
      fakeQuestion: "এর মধ্যে কোন ভারতীয় শিরোনাম FAKE?",
      loading: "ভারত-কেন্দ্রিক শিরোনাম তৈরি হচ্ছে...",
      redFlag: "সতর্কতা",
      retry: "আবার চেষ্টা করুন",
      next: "পরের রাউন্ড →",
      results: "ফলাফল দেখুন →"
    },
    gu: {
      round: "રાઉન્ડ",
      fakeQuestion: "આમાંથી કઈ ભારતીય હેડલાઇન FAKE છે?",
      loading: "ભારત-કેન્દ્રિત હેડલાઇન્સ બનાવાઈ રહી છે...",
      redFlag: "ચેતવણી",
      retry: "ફરી પ્રયત્ન કરો",
      next: "આગલો રાઉન્ડ →",
      results: "પરિણામ જુઓ →"
    },
    pa: {
      round: "ਰਾਊਂਡ",
      fakeQuestion: "ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕਿਹੜੀ ਭਾਰਤੀ ਹੈੱਡਲਾਈਨ FAKE ਹੈ?",
      loading: "ਭਾਰਤ-ਕੇਂਦ੍ਰਿਤ ਹੈੱਡਲਾਈਨਾਂ ਬਣ ਰਹੀਆਂ ਹਨ...",
      redFlag: "ਚੇਤਾਵਨੀ",
      retry: "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
      next: "ਅਗਲਾ ਰਾਊਂਡ →",
      results: "ਨਤੀਜੇ ਵੇਖੋ →"
    }
  }[language] || {
    round: "Round",
    fakeQuestion: "Which Indian headline is FAKE?",
    loading: "Generating India-focused headlines...",
    redFlag: "RED FLAG",
    retry: "Retry",
    next: "Next Round →",
    results: "See Results →"
  };

  const [round, setRound] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [headlines, setHeadlines] = useState(null);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!username || !topic) navigate("/");
  }, [username, topic, navigate]);

  const fetchHeadline = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await generateHeadline(topic, language);
      const realFirst = Math.random() > 0.5;
      setHeadlines(
        realFirst
          ? [
              { type: "real", text: data.real, image: data.realImage },
              { type: "fake", text: data.fake, image: data.fakeImage }
            ]
          : [
              { type: "fake", text: data.fake, image: data.fakeImage },
              { type: "real", text: data.real, image: data.realImage }
            ]
      );
      setSelected(null);
      setHistory((prev) => {
        const next = [...prev];
        if (!next[round - 1]) {
          next[round - 1] = {
            tactic: data.tactics,
            explanation: data.explanation,
            context: data.context,
            realContext: data.realContext,
            fakeWhy: data.fakeWhy,
            summary: data.summary
          };
        }
        return next;
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load headline pair.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username && topic) fetchHeadline();
  }, [round, language]);

  const activeRoundMeta = useMemo(() => history[round - 1] || {}, [history, round]);

  const handleSelect = (itemType) => {
    if (selected) return;
    const isCorrect = itemType === "fake";
    setSelected(itemType);
    if (isCorrect) setScore((prev) => prev + 1);
    setHistory((prev) => {
      const next = [...prev];
      next[round - 1] = {
        ...next[round - 1],
        selected: itemType,
        isCorrect
      };
      return next;
    });
  };

  const goNext = () => {
    if (round < TOTAL_ROUNDS) {
      setRound((r) => r + 1);
      return;
    }
    navigate("/result", {
      state: {
        username,
        topic,
        language,
        score,
        total: TOTAL_ROUNDS,
        history
      }
    });
  };

  if (!username || !topic) return null;

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-violet-600/50 bg-violet-600/20 px-3 py-1 text-xs font-semibold text-violet-200">{topic}</span>
          <span className="text-sm text-gray-300">{t.round} {round} / 5</span>
        </div>
        <ScoreCard score={score} round={Math.max(round - (selected ? 0 : 1), 0)} />
      </div>

      <ProgressBar value={round - (selected ? 0 : 1)} max={TOTAL_ROUNDS} />

      <div className="glass-card mt-6 rounded-3xl border border-gray-800 p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black text-white sm:text-2xl">{t.fakeQuestion}</h2>
          <span className="animate-pulse rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">{t.redFlag}</span>
        </div>

        {loading && <p className="py-10 text-center text-gray-300 animate-pulse">{t.loading}</p>}
        {error && (
          <div className="rounded-xl border border-rose-700 bg-rose-950/40 p-4">
            <p className="mb-3 text-sm text-rose-300">{error}</p>
            <button type="button" onClick={fetchHeadline} className="rounded-lg border border-rose-500 px-3 py-2 text-xs text-rose-200">
              {t.retry}
            </button>
          </div>
        )}

        {!loading && !error && headlines && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {headlines.map((item, idx) => (
                <HeadlineCard
                  key={`${item.type}-${idx}`}
                  label={`Headline ${idx + 1}`}
                  text={item.text}
                  image={item.image}
                  disabled={!!selected}
                  onClick={() => handleSelect(item.type)}
                  isFake={item.type === "fake"}
                  answered={!!selected}
                  wasChosen={selected === item.type}
                />
              ))}
            </div>

            {selected && (
              <ExplanationBox
                explanation={activeRoundMeta.explanation}
                tactic={activeRoundMeta.tactic}
                context={activeRoundMeta.context}
                realContext={activeRoundMeta.realContext}
                fakeWhy={activeRoundMeta.fakeWhy}
                summary={activeRoundMeta.summary}
                wasCorrect={activeRoundMeta.isCorrect}
              />
            )}

            {selected && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={goNext}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/25"
                >
                  {round < TOTAL_ROUNDS ? t.next : t.results}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Quiz;
