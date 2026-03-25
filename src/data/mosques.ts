export type Mosque = {
  id: string;
  nameKey: string;
  lng: number;
  lat: number;
  iqamah: { fajr: string; dhuhr: string; asr: string; maghrib: string; isha: string };
};

/** Mock mosques around Nairobi — offsets from a central point. */
export const MOCK_MOSQUES: Mosque[] = [
  {
    id: "m1",
    nameKey: "Masjid Al-Huda",
    lng: 36.8219,
    lat: -1.2921,
    iqamah: { fajr: "5:30", dhuhr: "1:15", asr: "4:20", maghrib: "6:35", isha: "8:00" },
  },
  {
    id: "m2",
    nameKey: "Jamia Mosque",
    lng: 36.8155,
    lat: -1.2848,
    iqamah: { fajr: "5:25", dhuhr: "1:10", asr: "4:18", maghrib: "6:32", isha: "7:55" },
  },
  {
    id: "m3",
    nameKey: "Masjid Noor",
    lng: 36.8281,
    lat: -1.2985,
    iqamah: { fajr: "5:28", dhuhr: "1:12", asr: "4:19", maghrib: "6:33", isha: "7:58" },
  },
];
