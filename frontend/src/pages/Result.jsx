import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { saveScore } from "../api";

function verdictFor(accuracy) {
  if (accuracy === 100) return "Perfect Score! 🎯";
  if (accuracy >= 80) return "Media Detective 🕵️";
  if (accuracy >= 60) return "Getting Sharper 👀";
  return "Keep Practicing 🧠";
}

function Result() {
  const navigate = useNavigate();
  const location = useLocation();
  const [saveState, setSaveState] = useState({ loading: true, error: "" });

  const username = location.state?.username;
  const topic = location.state?.topic;
  const language = location.state?.language || "en";
  const total = location.state?.total || 5;
  const history = location.state?.history || [];
  const t = {
    en: {
      correct: "Correct",
      wrong: "Wrong",
      accuracy: "Accuracy",
      fooled: "Tactics that fooled you",
      fooledNone: "None this time. Excellent pattern recognition.",
      tips: "Tips to improve",
      save: "Saving your score...",
      playAgain: "Play Again",
      leaderboard: "View Leaderboard",
      saveError: "Could not save your score."
    },
    hi: {
      correct: "सही",
      wrong: "गलत",
      accuracy: "सटीकता",
      fooled: "वे तरीके जिनसे आप भ्रमित हुए",
      fooledNone: "इस बार कोई नहीं। आपका पैटर्न पहचानना शानदार रहा।",
      tips: "सुधार के सुझाव",
      save: "आपका स्कोर सेव किया जा रहा है...",
      playAgain: "फिर से खेलें",
      leaderboard: "लीडरबोर्ड देखें",
      saveError: "आपका स्कोर सेव नहीं हो सका।"
    },
    kn: {
      correct: "ಸರಿಯಾದವು",
      wrong: "ತಪ್ಪಾದವು",
      accuracy: "ನಿಖರತೆ",
      fooled: "ನಿಮ್ಮನ್ನು ತಪ್ಪು ದಾರಿಯತ್ತಳೆದ ತಂತ್ರಗಳು",
      fooledNone: "ಈ ಬಾರಿ ಯಾವುದೂ ಇಲ್ಲ. ನಿಮ್ಮ ಮಾದರಿ ಗುರುತಿಸುವಿಕೆ ಉತ್ತಮವಾಗಿದೆ.",
      tips: "ಸುಧಾರಣೆಗೆ ಸಲಹೆಗಳು",
      save: "ನಿಮ್ಮ ಅಂಕವನ್ನು ಉಳಿಸಲಾಗುತ್ತಿದೆ...",
      playAgain: "ಮತ್ತೆ ಆಡಿರಿ",
      leaderboard: "ಲೀಡರ್ಬೋರ್ಡ್ ನೋಡಿ",
      saveError: "ನಿಮ್ಮ ಅಂಕವನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
    },
    ta: {
      correct: "சரி",
      wrong: "தவறு",
      accuracy: "துல்லியம்",
      fooled: "உங்களை ஏமாற்றிய தந்திரங்கள்",
      fooledNone: "இந்த முறை எதுவும் இல்லை. அருமையான பகுப்பாய்வு திறன்.",
      tips: "மேம்படுத்த உதவிக்குறிப்புகள்",
      save: "உங்கள் மதிப்பெண் சேமிக்கப்படுகிறது...",
      playAgain: "மீண்டும் விளையாடு",
      leaderboard: "லீடர்போர்டைப் பார்",
      saveError: "உங்கள் மதிப்பெண்ணை சேமிக்க முடியவில்லை."
    },
    te: {
      correct: "సరైనవి",
      wrong: "తప్పైనవి",
      accuracy: "ఖచ్చితత్వం",
      fooled: "మిమ్మల్ని మోసం చేసిన విధానాలు",
      fooledNone: "ఈసారి ఏవీ లేవు. అద్భుతమైన గుర్తింపు నైపుణ్యం.",
      tips: "మెరుగుపడేందుకు సూచనలు",
      save: "మీ స్కోర్ సేవ్ అవుతోంది...",
      playAgain: "మళ్లీ ఆడు",
      leaderboard: "లీడర్‌బోర్డ్ చూడండి",
      saveError: "మీ స్కోర్ సేవ్ కాలేదు."
    },
    ml: {
      correct: "ശരി",
      wrong: "തെറ്റ്",
      accuracy: "കൃത്യത",
      fooled: "നിങ്ങളെ തെറ്റിദ്ധരിപ്പിച്ച തന്ത്രങ്ങൾ",
      fooledNone: "ഈ തവണ ഒന്നുമില്ല. മികച്ച മാതൃക തിരിച്ചറിയൽ.",
      tips: "മെച്ചപ്പെടുത്താൻ നിർദേശങ്ങൾ",
      save: "നിങ്ങളുടെ സ്കോർ സേവ് ചെയ്യുന്നു...",
      playAgain: "വീണ്ടും കളിക്കുക",
      leaderboard: "ലീഡർബോർഡ് കാണുക",
      saveError: "നിങ്ങളുടെ സ്കോർ സേവ് ചെയ്യാനായില്ല."
    },
    mr: {
      correct: "बरोबर",
      wrong: "चुकीचे",
      accuracy: "अचूकता",
      fooled: "तुम्हाला फसवणाऱ्या युक्त्या",
      fooledNone: "या वेळी काहीही नाही. उत्कृष्ट पॅटर्न ओळख.",
      tips: "सुधारण्यासाठी टिप्स",
      save: "तुमचा स्कोअर सेव्ह होत आहे...",
      playAgain: "पुन्हा खेळा",
      leaderboard: "लीडरबोर्ड पहा",
      saveError: "तुमचा स्कोअर सेव्ह करता आला नाही."
    },
    bn: {
      correct: "সঠিক",
      wrong: "ভুল",
      accuracy: "নির্ভুলতা",
      fooled: "যে কৌশলগুলো আপনাকে বিভ্রান্ত করেছে",
      fooledNone: "এইবার কোনোটা নয়। অসাধারণ প্যাটার্ন শনাক্তকরণ।",
      tips: "উন্নতির টিপস",
      save: "আপনার স্কোর সেভ করা হচ্ছে...",
      playAgain: "আবার খেলুন",
      leaderboard: "লিডারবোর্ড দেখুন",
      saveError: "আপনার স্কোর সেভ করা যায়নি।"
    },
    gu: {
      correct: "સાચું",
      wrong: "ખોટું",
      accuracy: "ચોકસાઈ",
      fooled: "જે રીતોએ તમને ભ્રમિત કર્યા",
      fooledNone: "આ વખતે એકપણ નહીં. ઉત્તમ પેટર્ન ઓળખ.",
      tips: "સુધારવા માટે સૂચનો",
      save: "તમારો સ્કોર સેવ થઈ રહ્યો છે...",
      playAgain: "ફરી રમો",
      leaderboard: "લીડરબોર્ડ જુઓ",
      saveError: "તમારો સ્કોર સેવ થઈ શક્યો નથી."
    },
    pa: {
      correct: "ਸਹੀ",
      wrong: "ਗਲਤ",
      accuracy: "ਸ਼ੁੱਧਤਾ",
      fooled: "ਜਿਹੜੀਆਂ ਤਕਨੀਕਾਂ ਨੇ ਤੁਹਾਨੂੰ ਭਰਮਾਇਆ",
      fooledNone: "ਇਸ ਵਾਰ ਕੋਈ ਨਹੀਂ। ਸ਼ਾਨਦਾਰ ਪੈਟਰਨ ਪਛਾਣ।",
      tips: "ਸੁਧਾਰ ਲਈ ਸੁਝਾਅ",
      save: "ਤੁਹਾਡਾ ਸਕੋਰ ਸੇਵ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ...",
      playAgain: "ਮੁੜ ਖੇਡੋ",
      leaderboard: "ਲੀਡਰਬੋਰਡ ਵੇਖੋ",
      saveError: "ਤੁਹਾਡਾ ਸਕੋਰ ਸੇਵ ਨਹੀਂ ਹੋ ਸਕਿਆ।"
    }
  }[language] || {
    correct: "Correct",
    wrong: "Wrong",
    accuracy: "Accuracy",
    fooled: "Tactics that fooled you",
    fooledNone: "None this time. Excellent pattern recognition.",
    tips: "Tips to improve",
    save: "Saving your score...",
    playAgain: "Play Again",
    leaderboard: "View Leaderboard",
    saveError: "Could not save your score."
  };

  const correct = useMemo(() => history.filter((h) => h?.isCorrect).length, [history]);
  const wrong = total - correct;
  const accuracy = Number(((correct / total) * 100).toFixed(2));

  const tacticCounts = useMemo(() => {
    const counts = {};
    history.forEach((item) => {
      if (!item?.isCorrect && item?.tactic) counts[item.tactic] = (counts[item.tactic] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [history]);

  const tacticBriefs = {
    "Emotional trigger": "Uses anger/fear/excitement words to make you react before checking facts.",
    "False authority": "Cites vague experts or unnamed insiders instead of verifiable sources.",
    "Misleading statistic": "Shows numbers without sample size, baseline, timeframe, or method.",
    "Fear mongering": "Creates urgency and danger to push sharing without verification.",
    "Cherry picking": "Selects only convenient facts while hiding the full context."
  };

  useEffect(() => {
    if (!username || !topic) {
      navigate("/");
      return;
    }

    const persist = async () => {
      try {
        setSaveState({ loading: true, error: "" });
        await saveScore({ username, topic, correct, total });
        setSaveState({ loading: false, error: "" });
      } catch (err) {
        setSaveState({
          loading: false,
          error: err.response?.data?.message || t.saveError
        });
      }
    };
    persist();
  }, [username, topic, correct, total, navigate, t.saveError]);

  if (!username || !topic) return null;

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-40 w-40 items-center justify-center rounded-full border-8 border-violet-600/60 bg-gray-950 text-4xl font-black text-white">
            {accuracy}%
          </div>
          <span className="rounded-full bg-violet-600/20 px-4 py-2 text-sm font-bold text-violet-200">{verdictFor(accuracy)}</span>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-4 text-center">
            <p className="text-sm text-gray-400">{t.correct}</p>
            <p className="text-2xl font-black text-emerald-300">{correct}</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-4 text-center">
            <p className="text-sm text-gray-400">{t.wrong}</p>
            <p className="text-2xl font-black text-rose-300">{wrong}</p>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-950 p-4 text-center">
            <p className="text-sm text-gray-400">{t.accuracy}</p>
            <p className="text-2xl font-black text-violet-300">{accuracy}%</p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="mb-3 text-lg font-bold text-white">{t.fooled}</h3>
          {tacticCounts.length === 0 ? (
            <p className="text-sm text-emerald-300">{t.fooledNone}</p>
          ) : (
            <div className="space-y-2">
              {tacticCounts.map(([tactic, count]) => (
                <div key={tactic} className="rounded-xl border border-amber-700/50 bg-amber-500/10 px-3 py-2">
                  <p className="text-sm font-semibold text-amber-300">
                    {tactic} ({count})
                  </p>
                  <p className="text-xs text-gray-300">{tacticBriefs[tactic] || "Look for source quality and missing evidence."}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-8">
          <h3 className="mb-3 text-lg font-bold text-white">{t.tips}</h3>
          <ul className="list-disc space-y-2 pl-5 text-sm text-gray-300">
            <li>Check if the headline cites a credible source you can verify independently.</li>
            <li>Watch for urgency and emotional language designed to bypass critical thinking.</li>
            <li>Question big numeric claims that do not include context, sample size, or timeframe.</li>
          </ul>
        </div>

        {saveState.loading && <p className="mb-4 text-sm text-gray-400 animate-pulse">{t.save}</p>}
        {saveState.error && <p className="mb-4 rounded-lg border border-rose-700 bg-rose-950/50 px-3 py-2 text-sm text-rose-300">{saveState.error}</p>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/25"
          >
            {t.playAgain}
          </button>
          <button
            type="button"
            onClick={() => navigate("/leaderboard")}
            className="rounded-xl border border-gray-700 px-6 py-3 font-semibold text-gray-200 transition-all duration-300 hover:border-violet-500 hover:text-violet-300"
          >
            {t.leaderboard}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Result;
