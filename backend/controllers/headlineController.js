const Anthropic = require("@anthropic-ai/sdk");
const NodeCache = require("node-cache");
const Headline = require("../models/Headline");

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const cache = new NodeCache({ stdTTL: 1800, checkperiod: 300 });

// ── Difficulty configs ────────────────────────────────────────────────────────
const DIFFICULTY = {
  easy: {
    label: "Easy",
    description: "Obvious fake — clear exaggeration, emotional words, simple red flags",
    fakeStyle: "Use VERY obvious manipulation: extreme exaggeration, ALL CAPS words, obvious emotional panic language, clearly impossible claims"
  },
  medium: {
    label: "Medium",
    description: "Subtle fake — plausible but misleading statistics or authority",
    fakeStyle: "Use moderately subtle manipulation: slightly off statistics, vague authority citations, misleading framing that sounds credible"
  },
  hard: {
    label: "Hard",
    description: "Expert fake — nearly indistinguishable, only a detail is wrong",
    fakeStyle: "Use very subtle manipulation: a single wrong statistic, a real authority misquoted, cherry-picked data that sounds completely plausible to an educated reader"
  }
};

// ── Language configs ──────────────────────────────────────────────────────────
const LANGUAGE_LABELS = {
  en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu",
  kn: "Kannada", ml: "Malayalam", mr: "Marathi", bn: "Bengali",
  gu: "Gujarati", pa: "Punjabi"
};

// ── System prompt ─────────────────────────────────────────────────────────────
const buildSystemPrompt = (difficulty, language) => {
  const diff = DIFFICULTY[difficulty] || DIFFICULTY.easy;
  const lang = LANGUAGE_LABELS[language] || "English";
  return `You are a media literacy quiz engine focused on Indian context. Difficulty: ${diff.label}.
Fake headline style instruction: ${diff.fakeStyle}.
Return ONLY valid JSON (no markdown, no backticks):
{
  "real": "A factually plausible neutral headline in ${lang}",
  "fake": "A ${diff.label.toLowerCase()}-difficulty fake headline in ${lang}",
  "tactics": "1-2 word manipulation tactic (e.g. Emotional trigger, False authority, Misleading statistic, Fear mongering, Cherry picking)",
  "context": "Short context label",
  "realContext": "1 sentence: what real incident/policy this is based on",
  "fakeWhy": "1 sentence: exact red flag in the fake headline",
  "summary": "1 sentence media literacy takeaway in ${lang}",
  "explanation": "2-3 sentences explaining why fake is misleading in ${lang}",
  "difficultyTip": "1 sentence tip for spotting this difficulty level in ${lang}"
}`;
};

// ── Experience titles ─────────────────────────────────────────────────────────
const TITLES = [
  { minXP: 0, title: "News Newbie", emoji: "🐣", color: "#94a3b8" },
  { minXP: 50, title: "Fact Finder", emoji: "🔍", color: "#60a5fa" },
  { minXP: 150, title: "Myth Buster", emoji: "💥", color: "#34d399" },
  { minXP: 300, title: "Truth Tracker", emoji: "🎯", color: "#a78bfa" },
  { minXP: 500, title: "Bias Detector", emoji: "🧲", color: "#f59e0b" },
  { minXP: 800, title: "Media Critic", emoji: "📰", color: "#f97316" },
  { minXP: 1200, title: "Spin Slayer", emoji: "⚡", color: "#ec4899" },
  { minXP: 1800, title: "Propaganda Proof", emoji: "🛡️", color: "#06b6d4" },
  { minXP: 2500, title: "Fake News Nemesis", emoji: "🦸", color: "#8b5cf6" },
  { minXP: 3500, title: "Oracle of Truth", emoji: "🔮", color: "#d4380d" }
];

const XP_TABLE = {
  easy: { correct: 5, wrong: 0, streak3: 3, streak5: 5 },
  medium: { correct: 10, wrong: 0, streak3: 5, streak5: 10 },
  hard: { correct: 20, wrong: 0, streak3: 10, streak5: 20 }
};

const getTitleForXP = (xp) => {
  let current = TITLES[0];
  for (const t of TITLES) { if (xp >= t.minXP) current = t; }
  return current;
};

const getNextTitle = (xp) => {
  for (const t of TITLES) { if (xp < t.minXP) return t; }
  return null;
};

// ── Fallback headline pools ───────────────────────────────────────────────────
const FALLBACKS = {
  easy: {
    Health: {
      real: ["ICMR issues seasonal flu prevention advisory for Indian cities", "Delhi hospitals add fever clinics amid dengue rise"],
      fake: ["DOCTORS CONFIRM: One spice CURES diabetes FOREVER in 7 DAYS!!", "Government SECRETLY poisoning water supply — leaked hospital report PROVES IT"]
    },
    Politics: {
      real: ["Election Commission launches voter awareness drive before state polls", "Parliament panel reviews campaign finance disclosure rules"],
      fake: ["EXPOSED: Officials ERASED 50 LAKH votes overnight — whistleblower CONFIRMS", "New law lets ruling party CANCEL elections WITHOUT any notice — citizens PANICKING"]
    },
    Technology: {
      real: ["CERT-In issues advisory on phishing scams targeting UPI users", "RBI warns against fake remote-access banking apps"],
      fake: ["YOUR PHONE IS RECORDING YOU RIGHT NOW — Tech giant CAUGHT red-handed!!", "ALL UPI apps sharing your bank PIN with advertisers — SHOCKING truth REVEALED"]
    },
    Finance: {
      real: ["RBI keeps repo rate unchanged after latest monetary policy review", "SEBI warns against pump-and-dump stock groups on social media"],
      fake: ["BANKS WILL FREEZE ALL ACCOUNTS THIS WEEKEND — Government HIDING the truth!!", "NEW TAX takes 50% from every UPI payment — effective TOMORROW"]
    },
    Education: {
      real: ["UGC releases updated accreditation framework for Indian universities", "NCERT introduces revised curriculum with critical thinking focus"],
      fake: ["Government CANCELS all board exams PERMANENTLY — students in CHAOS!!", "CBSE admits answer sheets NEVER READ — marks completely RANDOM, insiders reveal"]
    },
    Food: {
      real: ["FSSAI introduces stricter labelling norms for packaged food products", "State expands mid-day meal nutrition standards for government schools"],
      fake: ["DOCTORS WARN: Eating rice DESTROYS your kidneys after age 40 — STOP NOW!!", "ALL packaged spices contain PLASTIC — government APPROVED it secretly"]
    }
  },
  medium: {
    Health: {
      real: ["ICMR study finds improved recovery rates with updated treatment protocols", "Ayushman Bharat expands diabetes screening in rural districts"],
      fake: ["Study finds 73% of Indian hospital patients misdiagnosed, experts say reforms needed", "Researchers link common household chemical in Indian kitchens to 40% higher cancer risk"]
    },
    Politics: {
      real: ["State election office publishes revised booth accessibility guidelines", "Civic body releases public dashboard for local election complaints"],
      fake: ["Anonymous official reveals 12% of EVMs in last election showed unexplained data gaps", "Report claims campaign finance disclosures omit majority of corporate donations"]
    },
    Technology: {
      real: ["Major browser rolls out stronger anti-tracking defaults for users", "Indian startup launches AI tool for regional language translation"],
      fake: ["Study shows 68% of Indian UPI transactions routed through unregulated third-party servers", "Cybersecurity researchers find popular Indian payment app retains deleted transaction data"]
    },
    Finance: {
      real: ["NPCI advises users to avoid UPI collect requests from unknown numbers", "Public sector banks report stronger fraud detection in digital transactions"],
      fake: ["RBI internal report shows inflation data adjusted by 2.3% before public release", "Analysis finds 1 in 5 fixed deposit interest rates lower than officially advertised"]
    },
    Education: {
      real: ["PM eVidya expands digital classes to remote tribal school districts", "State board opens public consultation on reformed Class 10 exam pattern"],
      fake: ["Study finds private school students score 34% higher on same government exams due to coaching access", "Report claims 1 in 3 engineering college degrees lack industry-recognised accreditation"]
    },
    Food: {
      real: ["FSSAI report shows improved compliance in random checks of street food vendors", "Food ministry launches QR-code traceability pilot for dairy supply chains"],
      fake: ["Study finds 4 in 10 packaged foods sold in India contain undeclared allergens", "Analysis claims mid-day meal scheme reaches only 61% of enrolled students on average"]
    }
  },
  hard: {
    Health: {
      real: ["ICMR-backed trial reports modest improvement in dengue recovery with oral hydration protocol", "State health department reduces maternal mortality rate by 8% over three years"],
      fake: ["ICMR-backed trial reports 23% improvement in dengue recovery with revised oral hydration protocol", "State health department reduces maternal mortality rate by 31% over three years"]
    },
    Politics: {
      real: ["Election Commission completes audit of 2.1 lakh polling booths ahead of general elections", "Parliamentary committee tables report on campaign finance reform with 14 recommendations"],
      fake: ["Election Commission audit flags irregularities in 2.1 lakh polling booths ahead of general elections", "Parliamentary committee report on campaign finance reform quietly shelved after industry pushback"]
    },
    Technology: {
      real: ["India's UPI processes over 13 billion transactions in March 2024, NPCI data shows", "CERT-In reports 15% decline in reported cyber incidents after new advisory framework"],
      fake: ["India's UPI processes over 13 billion transactions in March 2024, but NPCI data excludes failed transfers", "CERT-In reports 15% decline in reported cyber incidents, but security researchers say actual breaches rose"]
    },
    Finance: {
      real: ["RBI's monetary policy report projects India's GDP growth at 7.2% for fiscal year 2025", "SEBI data shows retail investor participation in equity markets grew 18% year-on-year"],
      fake: ["RBI's monetary policy report projects India's GDP growth at 7.2%, revised down from 7.6% estimate", "SEBI data shows retail investor participation grew 18%, but institutional outflows offset net market gains"]
    },
    Education: {
      real: ["NIRF rankings 2024 show IITs dominate top 10 engineering institutions in India", "NTA reports 22 lakh students appeared for JEE Main 2024 across two sessions"],
      fake: ["NIRF rankings 2024 show IITs retain top spots but overall scores declined for the third consecutive year", "NTA reports 22 lakh JEE Main 2024 appearances, but normalisation formula under review after score anomalies"]
    },
    Food: {
      real: ["FSSAI survey finds 94% compliance rate in licensed food manufacturing units in 2023", "India's food processing sector grew 8.3% in FY2024, agriculture ministry data shows"],
      fake: ["FSSAI survey finds 94% compliance in licensed units, but unregistered processors account for 40% of market", "India's food processing sector grew 8.3% in FY2024, though exports declined 6% amid quality certification disputes"]
    }
  }
};

// ── Language-specific summaries & tips ────────────────────────────────────────
const LANG_STRINGS = {
  en: { verify: "Always verify with named sources before sharing.", tip: { easy: "Look for ALL CAPS, exclamation marks, and extreme claims.", medium: "Check if statistics have a source and sample size.", hard: "Even plausible numbers can be slightly wrong — verify the exact figure." } },
  hi: { verify: "शेयर करने से पहले हमेशा नामित स्रोतों से जांचें।", tip: { easy: "बड़े अक्षरों और अत्यधिक भावनात्मक भाषा पर ध्यान दें।", medium: "क्या आंकड़ों का कोई स्रोत दिया गया है? जांचें।", hard: "प्रशंसनीय संख्याएं भी थोड़ी गलत हो सकती हैं — सटीक आंकड़ा सत्यापित करें।" } },
  ta: { verify: "பகிர்வதற்கு முன் நம்பகமான ஆதாரங்களை சரிபார்க்கவும்.", tip: { easy: "பெரிய எழுத்துக்கள் மற்றும் உணர்ச்சிவசப்படும் மொழியை கவனிக்கவும்.", medium: "புள்ளிவிவரங்களுக்கு ஆதாரம் உள்ளதா என சரிபார்க்கவும்.", hard: "நம்பகமான எண்களும் தவறாக இருக்கலாம் — சரிபார்க்கவும்." } },
  te: { verify: "షేర్ చేయడానికి ముందు విశ్వసనీయ వనరులను ధృవీకరించండి.", tip: { easy: "పెద్ద అక్షరాలు మరియు భావోద్వేగ భాషను గమనించండి.", medium: "గణాంకాలకు మూలం ఉందా అని తనిఖీ చేయండి.", hard: "విశ్వసనీయమైన సంఖ్యలు కూడా తప్పుగా ఉండవచ్చు — ధృవీకరించండి." } },
  kn: { verify: "ಹಂಚಿಕೊಳ್ಳುವ ಮೊದಲು ವಿಶ್ವಾಸಾರ್ಹ ಮೂಲಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", tip: { easy: "ದೊಡ್ಡ ಅಕ್ಷರಗಳು ಮತ್ತು ಭಾವನಾತ್ಮಕ ಭಾಷೆಯನ್ನು ಗಮನಿಸಿ.", medium: "ಅಂಕಿ-ಅಂಶಗಳಿಗೆ ಮೂಲ ಇದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.", hard: "ವಿಶ್ವಾಸಾರ್ಹ ಸಂಖ್ಯೆಗಳೂ ತಪ್ಪಾಗಿರಬಹುದು — ಪರಿಶೀಲಿಸಿ." } },
  ml: { verify: "പങ്കിടുന്നതിന് മുമ്പ് വിശ്വസനീയ ഉറവിടങ്ങൾ പരിശോധിക്കുക.", tip: { easy: "വലിയ അക്ഷരങ്ങളും വൈകാരിക ഭാഷയും ശ്രദ്ധിക്കുക.", medium: "കണക്കുകൾക്ക് ഉറവിടം ഉണ്ടോ എന്ന് പരിശോധിക്കുക.", hard: "വിശ്വസനീയമായ സംഖ്യകളും തെറ്റായിരിക്കാം — സ്ഥിരീകരിക്കുക." } },
  mr: { verify: "शेअर करण्यापूर्वी विश्वासार्ह स्रोतांकडून पडताळणी करा.", tip: { easy: "मोठ्या अक्षरांत लिहिलेले आणि भावनिक भाषा पहा.", medium: "आकडेवारीसाठी स्रोत आहे का ते तपासा.", hard: "विश्वासार्ह वाटणारे आकडेही चुकीचे असू शकतात — तपासा." } },
  bn: { verify: "শেয়ার করার আগে বিশ্বস্ত উৎস থেকে যাচাই করুন.", tip: { easy: "বড় হাতের অক্ষর এবং আবেগময় ভাষা লক্ষ্য করুন.", medium: "পরিসংখ্যানের উৎস আছে কিনা পরীক্ষা করুন.", hard: "বিশ্বাসযোগ্য সংখ্যাও ভুল হতে পারে — যাচাই করুন." } },
  gu: { verify: "શેર કરતા પહેલા વિશ્વસનીય સ્ત્રોતોથી ચકાસો.", tip: { easy: "મોટા અક્ષરો અને ભાવનાત્મક ભાષા જુઓ.", medium: "આંકડાઓ માટે સ્ત્રોત છે કે નહીં તે તપાસો.", hard: "વિશ્વસનીય સંખ્યાઓ પણ ખોટી હોઈ શકે — ચકાસો." } },
  pa: { verify: "ਸ਼ੇਅਰ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਭਰੋਸੇਯੋਗ ਸਰੋਤਾਂ ਤੋਂ ਤਸਦੀਕ ਕਰੋ.", tip: { easy: "ਵੱਡੇ ਅੱਖਰਾਂ ਅਤੇ ਭਾਵਨਾਤਮਕ ਭਾਸ਼ਾ ਵੱਲ ਧਿਆਨ ਦਿਓ.", medium: "ਅੰਕੜਿਆਂ ਲਈ ਸਰੋਤ ਹੈ ਕਿ ਨਹੀਂ, ਜਾਂਚੋ.", hard: "ਭਰੋਸੇਯੋਗ ਨੰਬਰ ਵੀ ਗਲਤ ਹੋ ਸਕਦੇ ਹਨ — ਤਸਦੀਕ ਕਰੋ." } }
};

const TOPIC_NAMES = {
  en: { Health: "health", Politics: "politics", Technology: "technology", Climate: "climate", Sports: "sports", Science: "science", Finance: "finance", Entertainment: "entertainment", Education: "education", Food: "food" },
  hi: { Health: "स्वास्थ्य", Politics: "राजनीति", Technology: "तकनीक", Climate: "जलवायु", Sports: "खेल", Science: "विज्ञान", Finance: "वित्त", Entertainment: "मनोरंजन", Education: "शिक्षा", Food: "खाद्य" },
  ta: { Health: "ஆரோக்கியம்", Politics: "அரசியல்", Technology: "தொழில்நுட்பம்", Climate: "காலநிலை", Sports: "விளையாட்டு", Science: "அறிவியல்", Finance: "நிதி", Entertainment: "மகிழ்வு", Education: "கல்வி", Food: "உணவு" },
  te: { Health: "ఆరోగ్యం", Politics: "రాజకీయాలు", Technology: "సాంకేతికత", Climate: "వాతావరణం", Sports: "క్రీడలు", Science: "శాస్త్రం", Finance: "ఆర్థికం", Entertainment: "వినోదం", Education: "విద్య", Food: "ఆహారం" },
  kn: { Health: "ಆರೋಗ್ಯ", Politics: "ರಾಜಕೀಯ", Technology: "ತಂತ್ರಜ್ಞಾನ", Climate: "ಹವಾಮಾನ", Sports: "ಕ್ರೀಡೆ", Science: "ವಿಜ್ಞಾನ", Finance: "ಹಣಕಾಸು", Entertainment: "ಮನರಂಜನೆ", Education: "ಶಿಕ್ಷಣ", Food: "ಆಹಾರ" },
  ml: { Health: "ആരോഗ്യം", Politics: "രാഷ്ട്രീയം", Technology: "സാങ്കേതികവിദ്യ", Climate: "കാലാവസ്ഥ", Sports: "കായികം", Science: "ശാസ്ത്രം", Finance: "ധനകാര്യം", Entertainment: "വിനോദം", Education: "വിദ്യാഭ്യാസം", Food: "ഭക്ഷണം" },
  mr: { Health: "आरोग्य", Politics: "राजकारण", Technology: "तंत्रज्ञान", Climate: "हवामान", Sports: "क्रीडा", Science: "विज्ञान", Finance: "अर्थकारण", Entertainment: "मनोरंजन", Education: "शिक्षण", Food: "अन्न" },
  bn: { Health: "স্বাস্থ্য", Politics: "রাজনীতি", Technology: "প্রযুক্তি", Climate: "জলবায়ু", Sports: "খেলা", Science: "বিজ্ঞান", Finance: "অর্থনীতি", Entertainment: "বিনোদন", Education: "শিক্ষা", Food: "খাদ্য" },
  gu: { Health: "આરોગ્ય", Politics: "રાજકારણ", Technology: "ટેક્નોલોજી", Climate: "હવામાન", Sports: "રમતગમત", Science: "વિજ્ઞાન", Finance: "નાણાંકીય", Entertainment: "મનોરંજન", Education: "શિક્ષણ", Food: "ખોરાક" },
  pa: { Health: "ਸਿਹਤ", Politics: "ਰਾਜਨੀਤੀ", Technology: "ਤਕਨਾਲੋਜੀ", Climate: "ਜਲਵਾਯੂ", Sports: "ਖੇਡਾਂ", Science: "ਵਿਗਿਆਨ", Finance: "ਵਿੱਤ", Entertainment: "ਮਨੋਰੰਜਨ", Education: "ਸਿੱਖਿਆ", Food: "ਖੁਰਾਕ" }
};

const LOCALIZED_FALLBACK_TEXT = {
  hi: { real: "ताज़ा रिपोर्ट:", fake: "वायरल दावा:", realTail: "से जुड़ी सत्यापित सार्वजनिक जानकारी जारी हुई।", fakeTail: "पर चौंकाने वाला गुप्त खुलासा हुआ!", context: "यह भारत में सत्यापित सार्वजनिक रिपोर्टिंग के पैटर्न पर आधारित है।", explain: "इस भ्रामक हेडलाइन में" },
  ta: { real: "சமீபத்திய அறிக்கை:", fake: "வைரலான கூற்று:", realTail: "தொடர்பான சரிபார்க்கப்பட்ட பொது தகவல் வெளியானது.", fakeTail: "பற்றி அதிர்ச்சி தரும் ரகசிய தகவல் வெளியானது!", context: "இது இந்தியாவில் சரிபார்க்கப்பட்ட பொது தகவல் முறைமையை அடிப்படையாகக் கொண்டது.", explain: "இந்த தவறான தலைப்பில்" },
  te: { real: "తాజా నివేదిక:", fake: "వైరల్ వాదన:", realTail: "కు సంబంధించిన ధృవీకరించిన ప్రజా సమాచారం విడుదలైంది.", fakeTail: "పై సంచలన గోప్య సమాచారం బయటపడింది!", context: "ఇది భారతదేశంలో ధృవీకరించిన ప్రజా నివేదికల నమూనాల ఆధారంగా రూపొందించబడింది.", explain: "ఈ తప్పుదారి పట్టించే శీర్షికలో" },
  kn: { real: "ತಾಜಾ ವರದಿ:", fake: "ವೈರಲ್ ಆರೋಪ:", realTail: "ಕುರಿತಾಗಿ ನವೀಕರಿಸಿದ ಸಾರ್ವಜನಿಕ ಮಾಹಿತಿ ಪ್ರಕಟವಾಗಿದೆ.", fakeTail: "ಬಗ್ಗೆ ಬೆಚ್ಚಿಬೀಳಿಸುವ ಗೋಪ್ಯ ಮಾಹಿತಿ ಬಹಿರಂಗವಾಗಿದೆ!", context: "ಇದು ಭಾರತದಲ್ಲಿನ ಪರಿಶೀಲಿತ ಸಾರ್ವಜನಿಕ ವರದಿ ಮಾದರಿಗಳ ಆಧಾರದ ಮೇಲೆ ರಚಿತವಾಗಿದೆ.", explain: "ಈ ತಪ್ಪು ದಾರಿಗೆಳೆಯುವ ಶೀರ್ಷಿಕೆಯಲ್ಲಿ" },
  ml: { real: "പുതിയ റിപ്പോർട്ട്:", fake: "വൈറൽ അവകാശവാദം:", realTail: "സംബന്ധിച്ച സ്ഥിരീകരിച്ച പൊതുവിവരം പുറത്തുവന്നു.", fakeTail: "കുറിച്ച് ഞെട്ടിക്കുന്ന രഹസ്യവിവരം പുറത്ത് വന്നതായി দাবি!", context: "ഇത് ഇന്ത്യയിലെ പരിശോധിച്ച പൊതു റിപ്പോർട്ടിംഗ് മാതൃകകളെ അടിസ്ഥാനമാക്കിയുള്ളതാണ്.", explain: "ഈ തെറ്റിദ്ധരിപ്പിക്കുന്ന തലക്കെട്ടിൽ" },
  mr: { real: "ताजी बातमी:", fake: "व्हायरल दावा:", realTail: "संबंधित पडताळलेली सार्वजनिक माहिती प्रसिद्ध झाली.", fakeTail: "बाबत धक्कादायक गुप्त खुलासा झाल्याचा दावा!", context: "हे भारतातील पडताळलेल्या सार्वजनिक अहवालांच्या नमुन्यांवर आधारित आहे.", explain: "या दिशाभूल करणाऱ्या मथळ्यात" },
  bn: { real: "সাম্প্রতিক প্রতিবেদন:", fake: "ভাইরাল দাবি:", realTail: "সম্পর্কিত যাচাইকৃত জনতথ্য প্রকাশিত হয়েছে।", fakeTail: "নিয়ে চাঞ্চল্যকর গোপন তথ্য ফাঁস হয়েছে!", context: "এটি ভারতে যাচাইকৃত জনসাধারণের প্রতিবেদন ধরণ অনুযায়ী তৈরি।", explain: "এই বিভ্রান্তিকর শিরোনামে" },
  gu: { real: "તાજું અહેવાલ:", fake: "વાયરલ દાવો:", realTail: "વિશે ચકાસાયેલ જાહેર માહિતી જાહેર થઈ છે.", fakeTail: "વિશે ચોંકાવનારો ગુપ્ત ખુલાસો થયો હોવાનો દાવો!", context: "આ ભારતની ચકાસાયેલ જાહેર રિપોર્ટિંગ પેટર્ન પર આધારિત છે.", explain: "આ ભ્રામક હેડલાઇનમાં" },
  pa: { real: "ਤਾਜ਼ਾ ਰਿਪੋਰਟ:", fake: "ਵਾਇਰਲ ਦਾਅਵਾ:", realTail: "ਨਾਲ ਸੰਬੰਧਤ ਪਰਖੀ ਹੋਈ ਜਨਤਕ ਜਾਣਕਾਰੀ ਜਾਰੀ ਹੋਈ।", fakeTail: "ਬਾਰੇ ਹੈਰਾਨ ਕਰਨ ਵਾਲਾ ਗੁਪਤ ਖੁਲਾਸਾ ਹੋਇਆ!", context: "ਇਹ ਭਾਰਤ ਵਿੱਚ ਪਰਖੀਆਂ ਜਨਤਕ ਰਿਪੋਰਟਿੰਗ ਪੈਟਰਨਾਂ 'ਤੇ ਆਧਾਰਿਤ ਹੈ।", explain: "ਇਸ ਭ੍ਰਮਿਤ ਕਰਨ ਵਾਲੀ ਹੈੱਡਲਾਈਨ ਵਿੱਚ" }
};

const TOPIC_IMAGE_POOL = {
  Health: {
    real: [
      "https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Politics: {
    real: [
      "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1575320181282-9afab399332c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Technology: {
    real: [
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1510511233900-1982d92bd835?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Finance: {
    real: [
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Education: {
    real: [
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Food: {
    real: [
      "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Climate: {
    real: [
      "https://images.unsplash.com/photo-1470115636492-6d2b56f9146d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1569163139394-de44cb5894a6?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1502303756762-a7dc8d3574b0?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Sports: {
    real: [
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1471295253337-3ceaaedca402?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Science: {
    real: [
      "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  Entertainment: {
    real: [
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80"
    ],
    fake: [
      "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1200&q=80"
    ]
  }
};

// ── Cooldown state ────────────────────────────────────────────────────────────
let anthropicCooldownUntil = 0;
const extractJsonObject = (text) => {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found");
  return JSON.parse(text.slice(start, end + 1));
};

const pickTopicImage = (topic, kind) => {
  const pool = TOPIC_IMAGE_POOL[topic] || TOPIC_IMAGE_POOL.Health;
  const list = pool[kind] || TOPIC_IMAGE_POOL.Health[kind];
  return list[Math.floor(Math.random() * list.length)];
};

// ── Fallback builder ──────────────────────────────────────────────────────────
const makeFallback = (topic, difficulty, language) => {
  const localizedStrings = LOCALIZED_FALLBACK_TEXT[language];
  if (localizedStrings) {
    const topicLabel = (TOPIC_NAMES[language] || TOPIC_NAMES.en)[topic] || topic;
    const diff = DIFFICULTY[difficulty] || DIFFICULTY.easy;
    const tactics = ["Emotional trigger", "False authority", "Misleading statistic", "Fear mongering", "Cherry picking"];
    const tactic = tactics[Math.floor(Math.random() * tactics.length)];
    const ls = LANG_STRINGS[language] || LANG_STRINGS.en;
    return {
      real: `${localizedStrings.real} ${topicLabel} ${localizedStrings.realTail}`,
      fake: `${localizedStrings.fake} ${topicLabel} ${localizedStrings.fakeTail}`,
      tactics: tactic,
      context: `${topicLabel} — ${diff.label}`,
      realContext: localizedStrings.context,
      fakeWhy: diff.description,
      summary: ls.verify,
      explanation: `${localizedStrings.explain} ${tactic.toLowerCase()} ಬಳಕೆಯಾಗಿದೆ.`,
      difficultyTip: ls.tip[difficulty] || ls.tip.easy,
      realImage: pickTopicImage(topic, "real"),
      fakeImage: pickTopicImage(topic, "fake")
    };
  }

  const pool = FALLBACKS[difficulty]?.[topic] || FALLBACKS.easy.Health;
  const realArr = pool.real, fakeArr = pool.fake;
  const ri = Math.floor(Math.random() * realArr.length);
  const fi = Math.floor(Math.random() * fakeArr.length);
  const tactics = ["Emotional trigger", "False authority", "Misleading statistic", "Fear mongering", "Cherry picking"];
  const tactic = tactics[Math.floor(Math.random() * tactics.length)];
  const ls = LANG_STRINGS[language] || LANG_STRINGS.en;
  return {
    real: realArr[ri], fake: fakeArr[fi],
    tactics: tactic,
    context: `${topic} — ${DIFFICULTY[difficulty].label}`,
    realContext: "Based on verified public policy and reporting patterns in India.",
    fakeWhy: DIFFICULTY[difficulty].description,
    summary: ls.verify,
    explanation: `This ${difficulty}-level fake uses ${tactic.toLowerCase()}. ${DIFFICULTY[difficulty].description}.`,
    difficultyTip: ls.tip[difficulty],
    realImage: pickTopicImage(topic, "real"),
    fakeImage: pickTopicImage(topic, "fake")
  };
};

// ── Main controller ───────────────────────────────────────────────────────────
const generateHeadline = async (req, res) => {
  try {
    const { topic, language = "en", difficulty = "easy" } = req.body;
    const cacheKey = `hl:${topic}:${language}:${difficulty}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      const created = await Headline.create({ topic, difficulty, ...cached });
      return res.status(201).json({ ...created.toObject(), fromCache: true });
    }

    const apiKey = (process.env.ANTHROPIC_API_KEY || "").trim();
    const inCooldown = Date.now() < anthropicCooldownUntil;
    const invalidKey = !apiKey || !apiKey.startsWith("sk-ant-");
    let parsed;

    if (invalidKey || inCooldown) {
      parsed = makeFallback(topic, difficulty, language);
    } else {
      try {
        const completion = await anthropic.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 600, temperature: 0.8,
          system: buildSystemPrompt(difficulty, language),
          messages: [{ role: "user", content: `Topic: ${topic}` }]
        });
        parsed = extractJsonObject(completion.content?.[0]?.text || "");
        const ls = LANG_STRINGS[language] || LANG_STRINGS.en;
        parsed.summary = parsed.summary || ls.verify;
        parsed.difficultyTip = parsed.difficultyTip || ls.tip[difficulty];
        parsed.realImage = parsed.realImage || pickTopicImage(topic, "real");
        parsed.fakeImage = parsed.fakeImage || pickTopicImage(topic, "fake");
        const { real, fake, tactics, context, realContext, fakeWhy, summary, explanation, difficultyTip, realImage, fakeImage } = parsed;
        cache.set(cacheKey, { real, fake, tactics, context, realContext, fakeWhy, summary, explanation, difficultyTip, realImage, fakeImage });
      } catch (apiErr) {
        const msg = apiErr?.message || "";
        if (msg.toLowerCase().includes("credit")) anthropicCooldownUntil = Date.now() + 10 * 60 * 1000;
        parsed = makeFallback(topic, difficulty, language);
      }
    }

    const created = await Headline.create({ topic, difficulty: difficulty || "easy", ...parsed });
    return res.status(201).json(created);
  } catch (err) {
    console.error("generateHeadline error:", err);
    return res.status(500).json({ message: "Failed to generate headline.", error: err.message });
  }
};

// ── XP & title helpers (exported for score controller) ────────────────────────
module.exports = { generateHeadline, getTitleForXP, getNextTitle, XP_TABLE, TITLES };
