/**
 * The 99 Names of Allah (Asma ul Husna) — list, Arabic, transliteration
 * and English meaning.
 *
 * VERIFIED 2026-12-03 against the al-Tirmidhi list (Jami` at-Tirmidhi,
 * narrated by al-Walid ibn Muslim — the most commonly known list), as
 * published in the "Names of God in Islam" table:
 * Arabic + romanization + translation for all 99 names, checked
 * one by one. Meanings below are the short primary translation for
 * each name.
 *
 * NOTE: scholars differ on some names in this list — a few (e.g.
 * al-Khafid, al-Mu`izz, al-Mudhill, al-`Adl, al-Jalil, al-Ba`ith,
 * al-Muhsi, al-Mubdi', al-Mu`id, al-Mumit, al-Wajid, al-Majid,
 * al-Wali, al-Muqsit, al-Mughni, al-Mani`, ad-Darr, an-Nafi`,
 * al-Baqi, ar-Rashid, as-Sabur) are not found as divine names in
 * the Quran by some scholars. The page says so, honestly.
 * "Allah" itself is the supreme name above the 99 and is shown as
 * the page header, not counted in the 99.
 */

export interface NameOfAllah {
  n: number;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export const NAMES_OF_ALLAH: NameOfAllah[] = [
  { n: 1, arabic: 'الرَّحْمَنُ', transliteration: 'Ar-Rahman', meaning: 'The Most Gracious' },
  { n: 2, arabic: 'الرَّحِيمُ', transliteration: 'Ar-Rahim', meaning: 'The Most Merciful' },
  { n: 3, arabic: 'الْمَلِكُ', transliteration: 'Al-Malik', meaning: 'The King' },
  { n: 4, arabic: 'الْقُدُّوسُ', transliteration: 'Al-Quddus', meaning: 'The Most Holy' },
  { n: 5, arabic: 'السَّلَامُ', transliteration: 'As-Salam', meaning: 'The Peace' },
  { n: 6, arabic: 'الْمُؤْمِنُ', transliteration: 'Al-Mumin', meaning: 'The Giver of Security' },
  { n: 7, arabic: 'الْمُهَيْمِنُ', transliteration: 'Al-Muhaymin', meaning: 'The Controller' },
  { n: 8, arabic: 'الْعَزِيزُ', transliteration: 'Al-Aziz', meaning: 'The Exalted in Might' },
  { n: 9, arabic: 'الْجَبَّارُ', transliteration: 'Al-Jabbar', meaning: 'The Omnipotent' },
  { n: 10, arabic: 'الْمُتَكَبِّرُ', transliteration: 'Al-Mutakabbir', meaning: 'The Superior' },
  { n: 11, arabic: 'الْخَالِقُ', transliteration: 'Al-Khaliq', meaning: 'The Creator' },
  { n: 12, arabic: 'الْبَارِئُ', transliteration: 'Al-Bari', meaning: 'The Inventor' },
  { n: 13, arabic: 'الْمُصَوِّرُ', transliteration: 'Al-Musawwir', meaning: 'The Designer' },
  { n: 14, arabic: 'الْغَفَّارُ', transliteration: 'Al-Ghaffar', meaning: 'The Absolute Forgiver' },
  { n: 15, arabic: 'الْقَهَّارُ', transliteration: 'Al-Qahhar', meaning: 'The Subduer' },
  { n: 16, arabic: 'الْوَهَّابُ', transliteration: 'Al-Wahhab', meaning: 'The Bestower' },
  { n: 17, arabic: 'الرَّزَّاقُ', transliteration: 'Ar-Razzaq', meaning: 'The Provider' },
  { n: 18, arabic: 'الْفَتَّاحُ', transliteration: 'Al-Fattah', meaning: 'The Opener' },
  { n: 19, arabic: 'الْعَلِيمُ', transliteration: 'Al-Alim', meaning: 'The All-Knowing' },
  { n: 20, arabic: 'الْقَابِضُ', transliteration: 'Al-Qabid', meaning: 'The Restrainer' },
  { n: 21, arabic: 'الْبَاسِطُ', transliteration: 'Al-Basit', meaning: 'The Expander' },
  { n: 22, arabic: 'الْخَافِضُ', transliteration: 'Al-Khafid', meaning: 'The Abaser' },
  { n: 23, arabic: 'الرَّافِعُ', transliteration: 'Ar-Rafi', meaning: 'The Exalter' },
  { n: 24, arabic: 'الْمُعِزُّ', transliteration: 'Al-Muizz', meaning: 'The Giver of Honor' },
  { n: 25, arabic: 'الْمُذِلُّ', transliteration: 'Al-Mudhill', meaning: 'The Giver of Disgrace' },
  { n: 26, arabic: 'السَّمِيعُ', transliteration: 'As-Sami', meaning: 'The All-Hearing' },
  { n: 27, arabic: 'الْبَصِيرُ', transliteration: 'Al-Basir', meaning: 'The All-Seeing' },
  { n: 28, arabic: 'الْحَكَمُ', transliteration: 'Al-Hakam', meaning: 'The Judge' },
  { n: 29, arabic: 'الْعَدْلُ', transliteration: 'Al-Adl', meaning: 'The Just' },
  { n: 30, arabic: 'اللَّطِيفُ', transliteration: 'Al-Latif', meaning: 'The Gentle' },
  { n: 31, arabic: 'الْخَبِيرُ', transliteration: 'Al-Khabir', meaning: 'The All-Aware' },
  { n: 32, arabic: 'الْحَلِيمُ', transliteration: 'Al-Halim', meaning: 'The Forbearing' },
  { n: 33, arabic: 'الْعَظِيمُ', transliteration: 'Al-Azim', meaning: 'The Most Magnificent' },
  { n: 34, arabic: 'الْغَفُورُ', transliteration: 'Al-Ghafur', meaning: 'The Oft-Forgiving' },
  { n: 35, arabic: 'الشَّكُورُ', transliteration: 'Ash-Shakur', meaning: 'The Grateful' },
  { n: 36, arabic: 'الْعَلِيُّ', transliteration: 'Al-Aliyy', meaning: 'The Most High' },
  { n: 37, arabic: 'الْكَبِيرُ', transliteration: 'Al-Kabir', meaning: 'The Most Great' },
  { n: 38, arabic: 'الْحَفِيظُ', transliteration: 'Al-Hafiz', meaning: 'The Protector' },
  { n: 39, arabic: 'الْمُقِيتُ', transliteration: 'Al-Muqit', meaning: 'The Nourisher' },
  { n: 40, arabic: 'الْحَسِيبُ', transliteration: 'Al-Hasib', meaning: 'The Ever-Reckoner' },
  { n: 41, arabic: 'الْجَلِيلُ', transliteration: 'Al-Jalil', meaning: 'The Majestic' },
  { n: 42, arabic: 'الْكَرِيمُ', transliteration: 'Al-Karim', meaning: 'The Noble' },
  { n: 43, arabic: 'الرَّقِيبُ', transliteration: 'Ar-Raqib', meaning: 'The Watchful' },
  { n: 44, arabic: 'الْمُجِيبُ', transliteration: 'Al-Mujib', meaning: 'The Answerer' },
  { n: 45, arabic: 'الْوَاسِعُ', transliteration: 'Al-Wasi', meaning: 'The Vast' },
  { n: 46, arabic: 'الْحَكِيمُ', transliteration: 'Al-Hakim', meaning: 'The Wise' },
  { n: 47, arabic: 'الْوَدُودُ', transliteration: 'Al-Wadud', meaning: 'The Affectionate' },
  { n: 48, arabic: 'الْمَجِيدُ', transliteration: 'Al-Majid', meaning: 'The All-Glorious' },
  { n: 49, arabic: 'الْبَاعِثُ', transliteration: 'Al-Baith', meaning: 'The Resurrector' },
  { n: 50, arabic: 'الشَّهِيدُ', transliteration: 'Ash-Shahid', meaning: 'The Witness' },
  { n: 51, arabic: 'الْحَقُّ', transliteration: 'Al-Haqq', meaning: 'The Truth' },
  { n: 52, arabic: 'الْوَكِيلُ', transliteration: 'Al-Wakil', meaning: 'The Dependable' },
  { n: 53, arabic: 'الْقَوِيُّ', transliteration: 'Al-Qawiyy', meaning: 'The Strong' },
  { n: 54, arabic: 'الْمَتِينُ', transliteration: 'Al-Matin', meaning: 'The Firm' },
  { n: 55, arabic: 'الْوَلِيُّ', transliteration: 'Al-Waliyy', meaning: 'The Helper' },
  { n: 56, arabic: 'الْحَمِيدُ', transliteration: 'Al-Hamid', meaning: 'The All-Praiseworthy' },
  { n: 57, arabic: 'الْمُحْصِي', transliteration: 'Al-Muhsi', meaning: 'The Accounter' },
  { n: 58, arabic: 'الْمُبْدِئُ', transliteration: 'Al-Mubdi', meaning: 'The Initiator' },
  { n: 59, arabic: 'الْمُعِيدُ', transliteration: 'Al-Muid', meaning: 'The Restorer' },
  { n: 60, arabic: 'الْمُحْيِي', transliteration: 'Al-Muhyi', meaning: 'The Giver of Life' },
  { n: 61, arabic: 'الْمُمِيتُ', transliteration: 'Al-Mumit', meaning: 'The Bringer of Death' },
  { n: 62, arabic: 'الْحَيُّ', transliteration: 'Al-Hayy', meaning: 'The Living' },
  { n: 63, arabic: 'الْقَيُّومُ', transliteration: 'Al-Qayyum', meaning: 'The Independent' },
  { n: 64, arabic: 'الْوَاجِدُ', transliteration: 'Al-Wajid', meaning: 'The Finder' },
  { n: 65, arabic: 'الْمَاجِدُ', transliteration: 'Al-Majid', meaning: 'The Glorious' },
  { n: 66, arabic: 'الْوَاحِدُ', transliteration: 'Al-Wahid', meaning: 'The Unique' },
  { n: 67, arabic: 'الْأَحَدُ', transliteration: 'Al-Ahad', meaning: 'The One' },
  { n: 68, arabic: 'الصَّمَدُ', transliteration: 'As-Samad', meaning: 'The Self-Sufficient' },
  { n: 69, arabic: 'الْقَادِرُ', transliteration: 'Al-Qadir', meaning: 'The All-Powerful' },
  { n: 70, arabic: 'الْمُقْتَدِرُ', transliteration: 'Al-Muqtadir', meaning: 'The Determiner' },
  { n: 71, arabic: 'الْمُقَدِّمُ', transliteration: 'Al-Muqaddim', meaning: 'The Expediter' },
  { n: 72, arabic: 'الْمُؤَخِّرُ', transliteration: 'Al-Muakhkhir', meaning: 'The Delayer' },
  { n: 73, arabic: 'الْأَوَّلُ', transliteration: 'Al-Awwal', meaning: 'The First' },
  { n: 74, arabic: 'الْآخِرُ', transliteration: 'Al-Akhir', meaning: 'The Last' },
  { n: 75, arabic: 'الظَّاهِرُ', transliteration: 'Az-Zahir', meaning: 'The Manifest' },
  { n: 76, arabic: 'الْبَاطِنُ', transliteration: 'Al-Batin', meaning: 'The Hidden' },
  { n: 77, arabic: 'الْوَالِي', transliteration: 'Al-Wali', meaning: 'The Patron' },
  { n: 78, arabic: 'الْمُتَعَالِي', transliteration: 'Al-Mutaali', meaning: 'The Supremely Exalted' },
  { n: 79, arabic: 'الْبَرُّ', transliteration: 'Al-Barr', meaning: 'The Good' },
  { n: 80, arabic: 'التَّوَّابُ', transliteration: 'At-Tawwab', meaning: 'The Ever-Returning' },
  { n: 81, arabic: 'الْمُنْتَقِمُ', transliteration: 'Al-Muntaqim', meaning: 'The Avenger' },
  { n: 82, arabic: 'الْعَفُوُّ', transliteration: 'Al-Afuww', meaning: 'The Pardoner' },
  { n: 83, arabic: 'الرَّؤُوفُ', transliteration: 'Ar-Rauf', meaning: 'The Kind' },
  { n: 84, arabic: 'مَالِكُ الْمُلْكِ', transliteration: 'Malik-ul-Mulk', meaning: 'The Owner of all Sovereignty' },
  { n: 85, arabic: 'ذُو الْجَلَالِ وَالْإِكْرَامِ', transliteration: 'Dhul-Jalali wal-Ikram', meaning: 'The Lord of Majesty and Honour' },
  { n: 86, arabic: 'الْمُقْسِطُ', transliteration: 'Al-Muqsit', meaning: 'The Equitable' },
  { n: 87, arabic: 'الْجَامِعُ', transliteration: 'Al-Jami', meaning: 'The Gatherer' },
  { n: 88, arabic: 'الْغَنِيُّ', transliteration: 'Al-Ghaniyy', meaning: 'The Rich' },
  { n: 89, arabic: 'الْمُغْنِي', transliteration: 'Al-Mughni', meaning: 'The Enricher' },
  { n: 90, arabic: 'الْمَانِعُ', transliteration: 'Al-Mani', meaning: 'The Preventer' },
  { n: 91, arabic: 'الضَّارُّ', transliteration: 'Ad-Darr', meaning: 'The Distressor' },
  { n: 92, arabic: 'النَّافِعُ', transliteration: 'An-Nafi', meaning: 'The Benefactor' },
  { n: 93, arabic: 'النُّورُ', transliteration: 'An-Nur', meaning: 'The Light' },
  { n: 94, arabic: 'الْهَادِي', transliteration: 'Al-Hadi', meaning: 'The Guide' },
  { n: 95, arabic: 'الْبَدِيعُ', transliteration: 'Al-Badi', meaning: 'The Originator' },
  { n: 96, arabic: 'الْبَاقِي', transliteration: 'Al-Baqi', meaning: 'The Everlasting' },
  { n: 97, arabic: 'الْوَارِثُ', transliteration: 'Al-Warith', meaning: 'The Inheritor of All' },
  { n: 98, arabic: 'الرَّشِيدُ', transliteration: 'Ar-Rashid', meaning: 'The Guide to the Right Path' },
  { n: 99, arabic: 'الصَّبُورُ', transliteration: 'As-Sabur', meaning: 'The Patient' },
];
