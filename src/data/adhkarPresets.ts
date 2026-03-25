/** Built-in adhkar — Arabic text is fixed; labels come from i18n (`tasbih.presets.<id>.*`). */
export type AdhkarPreset = {
  id: string;
  arabic: string;
  defaultGoal: number;
};

export const ADHKAR_PRESETS: AdhkarPreset[] = [
  { id: "subhan", arabic: "سُبْحَانَ اللَّهِ", defaultGoal: 33 },
  { id: "alhamd", arabic: "الْحَمْدُ لِلَّهِ", defaultGoal: 33 },
  { id: "akbar", arabic: "اللَّهُ أَكْبَرُ", defaultGoal: 34 },
  { id: "tahlil", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", defaultGoal: 100 },
  { id: "istighfar", arabic: "أَسْتَغْفِرُ اللَّهَ", defaultGoal: 100 },
  { id: "salawat", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", defaultGoal: 100 },
  { id: "hasbunallah", arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", defaultGoal: 100 },
];

export const GOAL_QUICK_PICKS = [33, 99, 100, 1000] as const;
