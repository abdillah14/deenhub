export type AdhkarCategory = "tasbih" | "tahmid" | "takbir" | "tahlil" | "salawat" | "istighfar" | "other";

export type AdhkarPreset = {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  defaultGoal: number;
  category: AdhkarCategory;
};

export const ADHKAR_PRESETS: AdhkarPreset[] = [
  {
    id: "subhan",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "Subḥāna-llāh",
    translation: "Glory be to Allah",
    defaultGoal: 33,
    category: "tasbih",
  },
  {
    id: "alhamd",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Al-ḥamdu li-llāh",
    translation: "All praise is due to Allah",
    defaultGoal: 33,
    category: "tahmid",
  },
  {
    id: "akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allāhu Akbar",
    translation: "Allah is the Greatest",
    defaultGoal: 34,
    category: "takbir",
  },
  {
    id: "tahlil",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    transliteration: "Lā ilāha illā-llāh",
    translation: "There is no god but Allah",
    defaultGoal: 100,
    category: "tahlil",
  },
  {
    id: "istighfar",
    arabic: "أَسْتَغْفِرُ اللَّهَ",
    transliteration: "Astaghfiru-llāh",
    translation: "I seek Allah's forgiveness",
    defaultGoal: 100,
    category: "istighfar",
  },
  {
    id: "salawat",
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    transliteration: "Allāhumma ṣalli ʿalā Muḥammad",
    translation: "O Allah, send blessings upon Muhammad ﷺ",
    defaultGoal: 100,
    category: "salawat",
  },
  {
    id: "hasbunallah",
    arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    transliteration: "Ḥasbunā-llāhu wa niʿma-l-wakīl",
    translation: "Allah is sufficient for us and He is the best disposer of affairs",
    defaultGoal: 100,
    category: "other",
  },
  {
    id: "lahawla",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration: "Lā ḥawla wa lā quwwata illā bi-llāh",
    translation: "There is no power nor strength except with Allah",
    defaultGoal: 100,
    category: "other",
  },
];

export const GOAL_QUICK_PICKS = [33, 99, 100, 1000] as const;
