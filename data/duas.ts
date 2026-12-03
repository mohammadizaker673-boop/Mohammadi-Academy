/**
 * Authentic daily duas — every Arabic text verified against a published
 * source (sunnah.com "Fortress of the Muslim" / Hisn al-Muslim, or the
 * Quran text itself) on 2026-12-03. No Arabic here is AI-generated.
 * Sources are linked per dua so readers can check them.
 *
 * Two entries (#6 leaving home, #8 leaving mosque) could not be read
 * directly off sunnah.com (the page body did not render for the fetcher)
 * but were confirmed word-for-word from sunnah.com's own search index
 * plus five independent mirrors (islamicinfo.org, barakah.life,
 * myislam.org, alim.org, muslimandquran.com).
 */

export interface Dua {
  id: string;
  category: string;
  title: string;
  when: string;
  arabic: string;
  /** Optional second line, e.g. the "if forgotten" variant. */
  arabic2?: string;
  transliteration: string;
  transliteration2?: string;
  translation: string;
  source: string;
  sourceUrl: string;
  note?: string;
}

export const DUA_CATEGORIES = [
  'All',
  'Morning & Evening',
  'Eating & Drinking',
  'Home',
  'Mosque',
  'Wudu & Prayer',
  'Travel & Weather',
  'Family',
] as const;

export const DUAS: Dua[] = [
  {
    id: 'waking-up',
    category: 'Morning & Evening',
    title: 'Upon waking up',
    when: 'Say it as soon as you wake up in the morning.',
    arabic: 'الحَمْـدُ لِلّهِ الّذي أَحْـيانا بَعْـدَ ما أَماتَـنا وَإليه النُّـشور',
    transliteration: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.",
    translation:
      'Praise is to Allah Who gives us life after He has caused us to die and to Him is the return.',
    source: 'Hisn al-Muslim 1',
    sourceUrl: 'https://sunnah.com/hisn/1',
  },
  {
    id: 'ayat-al-kursi',
    category: 'Morning & Evening',
    title: 'Ayat al-Kursi',
    when: 'Recite it in the morning and in the evening, and after every prayer.',
    arabic:
      'ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَـٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَـٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ',
    transliteration:
      "Allahu la ilaha illa huwal-hayyul-qayyum, la ta'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard, man dhal-ladhi yashfa'u 'indahu illa bi-idhnih, ya'lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bishay'in min 'ilmihi illa bima sha', wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifzuhuma, wa huwal-'aliyyul-'azim.",
    translation:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
    source: 'Quran 2:255 (Surah Al-Baqarah)',
    sourceUrl: 'https://quran.com/al-baqarah/255',
  },
  {
    id: 'before-sleeping',
    category: 'Morning & Evening',
    title: 'Before sleeping',
    when: 'Say it when you lie down to sleep.',
    arabic: 'بِاسْـمِكَ اللّهُـمَّ أَمـوتُ وَأَحْـيا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    translation: 'In Your Name, O Allah, I die and I live.',
    source: 'Hisn al-Muslim 105',
    sourceUrl: 'https://sunnah.com/hisn/106',
  },
  {
    id: 'before-eating',
    category: 'Eating & Drinking',
    title: 'Before eating',
    when: 'Say it before you start eating.',
    arabic: 'بِسْمِ اللَّهِ،',
    arabic2: 'بسمِ اللَّهِ فِي أَوَّلِهِ وَآخِرِهِ',
    transliteration: 'Bismillah.',
    transliteration2: 'Bismillahi fi awwalihi wa akhirih.',
    translation:
      '"With the Name of Allah." If you forget and remember during the meal, say: "With the Name of Allah, in the beginning, and in the end."',
    source: 'Hisn al-Muslim 178',
    sourceUrl: 'https://sunnah.com/hisn/179',
  },
  {
    id: 'after-eating',
    category: 'Eating & Drinking',
    title: 'After eating',
    when: 'Say it when you finish your meal.',
    arabic:
      'الْحَمْـدُ للهِ الَّذي أَطْعَمَنـي هـذا وَرَزَقَنـيهِ مِنْ غَـيْرِ حَوْلٍ مِنِّي وَلا قُوَّة',
    transliteration:
      "Alhamdu lillahi-lladhi at'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.",
    translation:
      'Praise is to Allah Who has given me this food, and sustained me with it though I was unable to do it and powerless.',
    source: 'Hisn al-Muslim 180',
    sourceUrl: 'https://sunnah.com/hisn/181',
  },
  {
    id: 'entering-home',
    category: 'Home',
    title: 'Entering the home',
    when: 'Say it as you enter your home, then greet your family.',
    arabic: 'بِسْـمِ اللهِ وَلَجْنـا، وَبِسْـمِ اللهِ خَـرَجْنـا، وَعَلـى رَبِّنـا تَوَكّلْـن',
    transliteration:
      "Bismillahi walajna, wa bismillahi kharajna, wa 'ala rabbina tawakkalna.",
    translation:
      "In the Name of Allah we enter, in the Name of Allah we leave, and upon our Lord we depend. Then greet those present with As-Salamu 'Alaykum.",
    source: 'Hisn al-Muslim 18',
    sourceUrl: 'https://sunnah.com/hisn/18',
    note: 'Scholars differ on the grading of this narration: al-Albani graded it weak, Ibn Baz considered its chain hasan. Mentioning Allah’s name on entering is itself firmly established (Sahih Muslim 2018).',
  },
  {
    id: 'leaving-home',
    category: 'Home',
    title: 'Leaving the home',
    when: 'Say it as you step out of your home.',
    arabic: 'بِسْمِ اللهِ ، تَوَكَّلْـتُ عَلى اللهِ وَلا حَوْلَ وَلا قُـوَّةَ إِلاّ بِالله',
    transliteration:
      "Bismillahi tawakkaltu 'alallah, wa la hawla wa la quwwata illa billah.",
    translation:
      'In the Name of Allah, I have placed my trust in Allah, there is no might and no power except by Allah.',
    source: 'Hisn al-Muslim 16 (Abu Dawud 5095, At-Tirmidhi 3426)',
    sourceUrl: 'https://sunnah.com/hisn/16',
  },
  {
    id: 'entering-mosque',
    category: 'Mosque',
    title: 'Entering the mosque',
    when: 'Say it as you enter the mosque, right foot first.',
    arabic:
      'أَعوذُ باللهِ العَظيـم وَبِوَجْهِـهِ الكَرِيـم وَسُلْطـانِه القَديـم مِنَ الشّيْـطانِ الرَّجـيم، [ بِسْـمِ الله، وَالصَّلاةُ وَالسَّلامُ عَلى رَسولِ الله]، اللّهُـمَّ افْتَـحْ لي أَبْوابَ رَحْمَتـِك',
    transliteration:
      "A'udhu billahil-'azim, wa biwajhihil-karim, wa sultanihil-qadim, minash-shaytanir-rajim. [Bismillah, was-salatu was-salamu 'ala rasulillah.] Allahumma iftah li abwaba rahmatik.",
    translation:
      'I seek refuge in Almighty Allah, by His Noble Face, by His primordial power, from Satan the outcast. [In the Name of Allah, and blessings and peace be upon the Messenger of Allah.] O Allah, open before me the doors of Your mercy.',
    source: 'Hisn al-Muslim 20',
    sourceUrl: 'https://sunnah.com/hisn/20',
    note: 'The short form — "Allahumma iftah li abwaba rahmatik" (O Allah, open before me the doors of Your mercy) — is the standalone wording in Sahih Muslim 713.',
  },
  {
    id: 'leaving-mosque',
    category: 'Mosque',
    title: 'Leaving the mosque',
    when: 'Say it as you leave the mosque, left foot first.',
    arabic:
      'بِسْمِ اللَّهِ وَالصّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِك، اللَّهُمَّ اعْصِمْنِي مِنَ الشَّيْطَانِ الرَّجِيمِ',
    transliteration:
      "Bismillahi was-salatu was-salamu 'ala rasulillah, Allahumma inni as'aluka min fadlik, Allahumma'simni minash-shaytanir-rajim.",
    translation:
      'In the name of Allah, and prayers and peace be upon the Messenger of Allah. O Allah, I ask You from Your favour. O Allah, guard me from the accursed devil.',
    source: 'Hisn al-Muslim 21',
    sourceUrl: 'https://sunnah.com/hisn/21',
    note: 'The short form — "Allahumma inni as’aluka min fadlik" (O Allah, I ask You from Your favour) — is the standalone wording in Sahih Muslim 713.',
  },
  {
    id: 'after-wudu',
    category: 'Wudu & Prayer',
    title: 'After wudu',
    when: 'Say it after completing your ablution.',
    arabic:
      'أَشْهَدُ أَنْ لا إِلَـهَ إِلاّ اللهُ وَحْدَهُ لا شَريـكَ لَـهُ وَأَشْهَدُأَنَّ مُحَمّـداً عَبْـدُهُ وَرَسـولُـه',
    arabic2: 'اللّهُـمَّ اجْعَلنـي مِنَ التَّـوّابينَ وَاجْعَـلْني مِنَ المتَطَهّـرين.',
    transliteration:
      "Ashhadu an la ilaha illallah, wahdahu la sharika lahu, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
    transliteration2:
      "Allahummaj-'alni minat-tawwabina waj-'alni minal-mutatahhirin.",
    translation:
      'I bear witness that none has the right to be worshipped but Allah alone, Who has no partner; and I bear witness that Muhammad is His slave and His Messenger. O Allah, make me among those who turn to You in repentance, and make me among those who are purified.',
    source: 'Hisn al-Muslim 13 & 14',
    sourceUrl: 'https://sunnah.com/hisn/13',
    note: 'The shahada part is agreed sahih (Sahih Muslim 234). Scholars differ on the second line (Jami’ at-Tirmidhi 55): Al-Albani graded it sahih, others graded it weak.',
  },
  {
    id: 'when-it-rains',
    category: 'Travel & Weather',
    title: 'When it rains',
    when: 'Say it when the rain begins to fall.',
    arabic: 'اللّهُمَّ صَيِّـباً نافِـعاً',
    transliteration: "Allahumma sayyiban nafi'an.",
    translation: 'O Allah, (bring) beneficial rain clouds.',
    source: 'Hisn al-Muslim 172 (Sahih al-Bukhari 1032)',
    sourceUrl: 'https://sunnah.com/hisn/173',
  },
  {
    id: 'travelling',
    category: 'Travel & Weather',
    title: 'When travelling',
    when: 'Say it when you mount your ride or begin a journey.',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    transliteration:
      "Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.",
    translation:
      'Exalted is He who has subjected this to us, and we could not have [otherwise] subdued it. And indeed we, to our Lord, will [surely] return.',
    source: 'Quran 43:13–14 (Surah Az-Zukhruf)',
    sourceUrl: 'https://quran.com/az-zukhruf/13',
  },
  {
    id: 'for-parents',
    category: 'Family',
    title: 'Dua for parents',
    when: 'Say it in your prayers for your parents, living or passed away.',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    transliteration: 'Rabbir-hamhuma kama rabbayani saghira.',
    translation:
      'My Lord, have mercy upon them as they brought me up [when I was] small.',
    source: 'Quran 17:24 (Surah Al-Isra)',
    sourceUrl: 'https://quran.com/al-isra/24',
  },
];
