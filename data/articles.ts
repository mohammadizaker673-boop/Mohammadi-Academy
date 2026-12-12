/**
 * Blog articles — the academy's free learning content.
 *
 * Positioning: the academy is NOT teaching yet, so these articles are
 * free learning content. They NEVER pitch teachers, trials, free
 * sessions or courses. Where useful they link to the free tools and
 * the Quran reader instead.
 *
 * Article IDs are picked up by scripts/generateSitemap.cjs from this
 * file, so every article here becomes a sitemap URL at /articles/<id>.
 */

export interface ArticleToolLink {
  label: string;
  path: string;
}

export interface ArticleSection {
  heading: string;
  body: string[];
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  audience: string;
  date: string;
  author: string;
  /** New launch articles (Dec 2026) — shown on the homepage. */
  featured?: boolean;
  image: string;
  imageAlt: string;
  quote?: { text: string; source: string };
  sections: ArticleSection[];
  tools: ArticleToolLink[];
}

export const ARTICLES: Article[] = [
  {
    "id": "milwaukee-mosque-attack",
    "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Sultan_Ahmed_Mosque-Blue_Mosque-at_dusk.JPG/960px-Sultan_Ahmed_Mosque-Blue_Mosque-at_dusk.JPG",
    "imageAlt": "A mosque at dusk, its minarets lit against the evening sky",
    "title": "He Gave His Life Protecting the House of Allah: The Attack on a Milwaukee Mosque",
    "excerpt": "On Friday 11 December 2026, a gunman attacked worshippers at the Milwaukee Islamic Da'wa Center. A 21-year-old who grew up in that mosque died protecting his community. What happened, and what the Quran teaches us in moments like this.",
    "category": "Muslim Community",
    "readTime": "5 min read",
    "audience": "Everyone",
    "date": "12 December 2026",
    "author": "Mohammadi Academy",
    "featured": true,
    "quote": {
      "text": "Whoever saves one life — it is as if he had saved mankind entirely.",
      "source": "Quran 5:32"
    },
    "sections": [
      {
        "heading": "A Friday prayer, interrupted by hatred",
        "body": [
          "On Friday, 11 December 2026, worshippers gathered at the Milwaukee Islamic Da'wa Center in Wisconsin, USA, for Jumu'ah — the most sacred prayer of the week. They came to remember Allah Subhanahu Wa Ta'ala. They did not know that hatred was waiting for them in the parking lot.",
          "At around 1:18 p.m., shortly after the midday prayers began, a 19-year-old gunman stepped out of his car outside the mosque and immediately opened fire on the people assembled there. He was heavily armed, carrying rifles and magazines, and wearing ballistic armor marked with a swastika. He livestreamed his attack."
        ]
      },
      {
        "heading": "A young man who stood between the gunman and the worshippers",
        "body": [
          "The man killed was Dawud (David) Alston, only 21 years old. He had grown up attending this mosque. The Islamic center described him as a security guard who \"gave his life protecting this community.\" Another worshipper was wounded.",
          "Then an armed person at the scene fired back and stopped the attacker, who later died at a hospital. Milwaukee Police Chief Jeffrey Norman called the intervention heroic and said it most certainly saved lives. He was clear about what this was: \"a targeted attack on the Muslim community.\"",
          "By Saturday morning, more than $385,000 had been raised by community members for the victims and the center — a sign that even in grief, people stand together."
        ]
      },
      {
        "heading": "A mosque that served its neighbours",
        "body": [
          "The Milwaukee Islamic Da'wa Center, on the city's north side, is one of the oldest mosques in the area. Its congregation is largely African American, along with immigrant families. It is not only a place of prayer: it runs a food pantry and a re-entry program, Ibrahim House, helping formerly imprisoned Muslims rebuild their lives. This is the community that was attacked — people who feed their neighbours and help men start again."
        ]
      },
      {
        "heading": "Not an isolated week",
        "body": [
          "The attack came at the end of a frightening week for Muslims in America. The Council on American-Islamic Relations (CAIR) reported that coordinated bomb threats and threatening emails had targeted more than 100 mosques and Islamic schools across dozens of states in the days before the shooting. On 1 December, fires tore through two mosques in South Texas in suspected arson attacks. A Quran was burned in Illinois. In its 4 December report, CAIR documented 70 incidents targeting Islamic places of worship in 2026 — about double the 33 recorded in 2025.",
          "CAIR's national executive director, Nihad Awad, called the Milwaukee attack \"tragically predictable\" given the wave of threats and what he described as a climate of unchecked anti-Muslim hate. Cities including New York, Los Angeles, and Dearborn increased police patrols around mosques as a precaution."
        ]
      },
      {
        "heading": "What the Quran teaches us in moments like this",
        "body": [
          "Allah Subhanahu Wa Ta'ala says: \"And We will surely test you with something of fear and hunger and a loss of wealth and lives and fruits, but give good tidings to the patient, who, when disaster strikes them, say, 'Indeed we belong to Allah, and indeed to Him we will return.'\" (Quran 2:155-156)",
          "And He says: \"Whoever kills a soul unless for a soul or for corruption done in the land — it is as if he had slain mankind entirely. And whoever saves one — it is as if he had saved mankind entirely.\" (Quran 5:32)",
          "Dawud Alston died protecting worshippers in the house of Allah. The man who stopped the gunman saved lives that day. Both remind us of this verse."
        ]
      },
      {
        "heading": "Our dua",
        "body": [
          "We ask Allah Subhanahu Wa Ta'ala to accept Dawud Alston among the martyrs, to grant him Jannatul Firdaus, to heal the wounded, and to give patience and strength to his family and to the Milwaukee Muslim community. May Allah protect every mosque, every worshipper, and every innocent person, in America and everywhere.",
          "Inna lillahi wa inna ilayhi raji'un — Indeed we belong to Allah, and indeed to Him we will return.",
          "Sources: Milwaukee Journal Sentinel; USA TODAY; CNN; Al Jazeera; Associated Press reporting via Geo News and Aaj English; CAIR statements, 11-12 December 2026."
        ]
      }
    ],
    "tools": [
      {
        "label": "Read the Quran with translation",
        "path": "/quran"
      },
      {
        "label": "Dua library",
        "path": "/tools/dua-library"
      }
    ]
  },
  {
    id: 'learn-read-quran-arabic',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Iktikaf_while_reading_the_Quran_at_the_Ubay_bin_Kaab_Mosque.jpg/960px-Iktikaf_while_reading_the_Quran_at_the_Ubay_bin_Kaab_Mosque.jpg',
    imageAlt: 'A man reading the Quran in a mosque',
    title: 'How to Learn to Read the Quran in Arabic from Scratch',
    excerpt:
      'No Arabic, no problem. A realistic, step-by-step path from the alphabet to reading the Quran — in about 20 minutes a day.',
    category: 'Quran Learning',
    readTime: '10 min read',
    audience: 'Beginners',
    date: '3 December 2026',
    author: 'Mohammadi Academy',
    featured: true,
    quote: {
      text: 'The best of you are those who learn the Quran and teach it.',
      source: 'Sahih al-Bukhari',
    },
    sections: [
      {
        heading: 'Start with the letters, not with the Quran',
        body: [
          'The single biggest mistake beginners make is opening the Quran on day one. The Quran is the goal, not the starting point. Start with the 28 letters of the Arabic alphabet — learn to recognise each one and to say it correctly.',
          'Arabic letters change shape depending on where they sit in a word: at the beginning, in the middle, at the end, or on their own. Learn the groups that look alike — ب ت ث, ج ح خ, د ذ, ر ز, س ش, ص ض, ط ظ, ع غ — and practise telling them apart. Give this two to three weeks at 20 minutes a day, and do not rush it. Everything after this step depends on it.',
        ],
      },
      {
        heading: 'Join the letters together',
        body: [
          'Arabic is a joined-up script: most letters connect to the one after them. Once you know the letters on their own, practise joining them — write simple three-letter words, then short words from the Quran, and read them aloud slowly.',
          'This is the stage where reading starts to feel possible. If a word looks like a wall of shapes, slow down and split it into its letters. Every fluent reader did exactly this at the start.',
        ],
      },
      {
        heading: 'Short vowels and signs (harakat)',
        body: [
          'The little marks above and below the letters are what turn shapes into sounds: fatha (a), damma (u), kasra (i), sukoon (no vowel), shaddah (double the letter), tanween (an -n sound at the end) and madd (stretch the sound for two counts).',
          'Learn one mark at a time and practise it until it is automatic before adding the next. Reading the Quran is mostly about these marks — the letters you already know.',
        ],
      },
      {
        heading: 'Your first surahs',
        body: [
          'Start with what you already hear in prayer: Surah Al-Fatiha, then the short surahs at the end of the Quran — Al-Ikhlas, Al-Falaq and An-Nas. They are short, you already know how they sound, and finishing one is a real achievement.',
          'Read them slowly, out loud, every day. Speed comes later; accuracy comes first. Listen to a slow, clear reciter and repeat after them line by line.',
        ],
      },
      {
        heading: 'A realistic timeline',
        body: [
          'Weeks 1–3: the alphabet — recognising and pronouncing all 28 letters. Weeks 4–6: joining letters and the short vowels. Months 2–3: reading your first surahs slowly. Months 4–6: reading through Juz Amma with growing fluency. Months 6–12: reading the whole Quran slowly, with the basics of Tajweed.',
          'That is 20 minutes a day, five days a week. Some people go faster, some slower — both are fine. The people who finish are not the fastest; they are the ones who did not stop.',
        ],
      },
      {
        heading: 'Mistakes that slow everyone down',
        body: [
          'Rushing to the Quran before the letters are solid. Memorising the shapes of words without learning the sounds. Skipping revision — yesterday’s letters are gone if you never look back. And learning completely alone, without ever listening to a reciter: your ears need to hear correct Arabic as much as your eyes need to see it.',
          'If you can, find someone to listen to you read once in a while — a friend, a family member, anyone who reads well. One correction early saves a hundred repetitions of the same mistake.',
        ],
      },
      {
        heading: 'A simple daily routine',
        body: [
          'Five minutes revising yesterday’s lesson. Ten minutes on something new — a few letters, a new sign, a new line. Five minutes reading a surah you already know, out loud, slowly.',
          'Twenty minutes, same time every day, is worth more than two hours once a week. Put it after Fajr or before bed — whenever your day has a quiet corner — and protect it.',
        ],
      },
    ],
    tools: [
      { label: 'Read the Quran — all 114 surahs, free', path: '/quran' },
      { label: 'Search any verse by keyword', path: '/tools/quran-verse-search' },
    ],
  },
  {
    id: 'teach-child-quran-at-home',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/A_child_learning_how_write_in_Quran.jpg/960px-A_child_learning_how_write_in_Quran.jpg',
    imageAlt: 'A child learning to write and read the Quran',
    title: 'How to Teach Your Child the Quran at Home',
    excerpt:
      'An age-by-age guide for ages 4 to 12: what to teach, how long to sit, and how to keep the Quran something your child loves.',
    category: 'Family & Parenting',
    readTime: '9 min read',
    audience: 'Parents',
    date: '3 December 2026',
    author: 'Mohammadi Academy',
    featured: true,
    quote: {
      text: 'Keep refreshing your knowledge of the Quran, for it escapes faster than camels from their ropes.',
      source: 'Sahih al-Bukhari & Sahih Muslim',
    },
    sections: [
      {
        heading: 'Ages 4–5: listen and love',
        body: [
          'At this age there are no formal lessons. Play recitation in the house — in the car, at bedtime, while they play. Let them hear the short surahs again and again until the words come out on their own.',
          'Teach by repetition and praise, never by pressure. If they memorise Al-Fatiha or Al-Ikhlas by listening, that is a huge win. The goal at four and five is simple: the Quran feels warm, familiar and loved.',
        ],
      },
      {
        heading: 'Ages 6–7: letters and first surahs',
        body: [
          'Now the alphabet comes in — through play, tracing, matching games and short daily sessions of ten minutes. Teach the letters, then joining, then the short vowels, exactly as an adult beginner would learn them.',
          'Alongside the letters, keep memorising the short surahs from Juz Amma by listening and repeating. One new line a day is plenty. Celebrate every surah finished.',
        ],
      },
      {
        heading: 'Ages 8–9: reading and remembering',
        body: [
          'This is when reading practice becomes the main work: ten to fifteen minutes a day reading aloud, with you listening. Add the first Tajweed basics — clear letters, the two-count stretch (madd), and pausing at the right places.',
          'Memorisation can now be a little more structured: one small portion a week, with the previous weeks revised every day. Revision matters more than new memorisation — what is not revised is forgotten, and that is normal, not a failure.',
        ],
      },
      {
        heading: 'Ages 10–12: understanding and habit',
        body: [
          'At this age children can start learning what the verses mean, in their own language. Read a short surah together, then talk about what Allah is saying in it. Understanding is what turns memorisation into love.',
          'Move to longer surahs and give them a fixed daily time — after Fajr, or before Maghrib — so Quran time becomes part of the day, not a negotiation. Let them recite to you sometimes; being heard makes them proud of what they know.',
        ],
      },
      {
        heading: 'What actually works',
        body: [
          'Short and daily beats long and occasional: ten to fifteen minutes every day, at the same time. Reward effort, not perfection — praise the trying, not just the getting-it-right. Recite together instead of only correcting. Let them hear beautiful recitation from a good Qari.',
          'And never use the Quran as a punishment. The moment the Quran becomes the thing they are sent to when they have been naughty, you have taught them the opposite of what you wanted.',
        ],
      },
      {
        heading: 'What to avoid',
        body: [
          'Long sessions that end in tears. Comparing your child with other children — every child learns at their own speed, and comparison kills love of learning. Anger when they forget: forgetting is part of memorisation, and the Prophet (peace be upon him) himself taught that the Quran slips away quickly unless it is revised.',
          'If a week goes badly, do not double the next session to catch up. Just start again tomorrow, gently. The child who still loves the Quran at twelve is the one whose parents kept it gentle at six.',
        ],
      },
    ],
    tools: [
      { label: 'Read and listen to the Quran together', path: '/quran' },
      { label: 'Find any verse to practise with', path: '/tools/quran-verse-search' },
    ],
  },
,
  {
    id: 'tajweed-rules-made-simple',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/%D9%85%D8%AD%D9%81%D9%84_%D8%A7%D9%86%D8%B3_%D8%A8%D8%A7_%D9%82%D8%B1%D8%A2%D9%86_%DA%A9%D8%B1%DB%8C%D9%85_%D8%AF%D8%B1_%D8%AD%D8%B6%D9%88%D8%B1_%D8%B1%D9%87%D8%A8%D8%B1_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8_9.jpg/960px-%D9%85%D8%AD%D9%81%D9%84_%D8%A7%D9%86%D8%B3_%D8%A8%D8%A7_%D9%82%D8%B1%D8%A2%D9%86_%DA%A9%D8%B1%DB%8C%D9%85_%D8%AF%D8%B1_%D8%AD%D8%B6%D9%88%D8%B1_%D8%B1%D9%87%D8%A8%D8%B1_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8_9.jpg',
    imageAlt: 'Hands resting on an open Quran',
    title: "Tajweed Rules Made Simple: A Beginner's Guide with Quranic Examples",
    excerpt:
      'Tajweed sounds complicated — it is not. Learn the handful of rules that change how the Quran sounds, one at a time, with real examples.',
    category: 'Tajweed',
    readTime: '11 min read',
    audience: 'Beginners',
    date: '3 December 2026',
    author: 'Mohammadi Academy',
    featured: true,
    quote: {
      text: 'Beautify the Quran with your voices.',
      source: 'Sunan Abi Dawud',
    },
    sections: [
      {
        heading: 'What Tajweed actually is',
        body: [
          'Tajweed means reciting the Quran the way it was revealed — giving every letter its right: its correct sound, its correct length, and its correct place. That is all it is.',
          'You do not need to master it all at once. Most of Tajweed is a handful of rules, and each one takes a week or two to learn. Learn one, practise it until it is natural, then add the next.',
        ],
      },
      {
        heading: 'Noon sakinah and tanween: four things can happen',
        body: [
          'When a noon with sukoon (نْ) or a tanween (ـًـٍـٌ) is followed by another letter, one of four things happens — and the next letter decides which one.',
          'Izhar (say it clearly): before the six throat letters — ء ه ع ح غ خ — the noon is pronounced clearly, as written. Example: مِنْ خَوْفٍ (min khawf) — the noon before خ is clear.',
          'Idgham (merge it): before ي ن م و the noon merges into the next letter with a nasal sound — مَنْ يَعْمَلْ becomes "may-ya\'mal". Before ل ر it merges without the nasal sound — مِنْ رَبِّهِمْ becomes "mir-rabbihim".',
          'Iqlab (turn it into a meem): before ب only, the noon turns into a meem — مِنْ بَعْدِ is read "mim-ba\'d".',
          'Ikhfa (hide it, with a nasal sound): before the other fifteen letters, the noon is hidden — you hear a nasal hum, not a clear "n". Example: مِنْ شَرِّ ("min sharri", with the noon softened into a hum).',
        ],
      },
      {
        heading: 'Meem sakinah: three rules',
        body: [
          'A meem with sukoon (مْ) has three possibilities. Before ب it hides with a nasal sound (ikhfa shafawi): هُمْ بِهِ. Before م it merges into the next meem (idgham shafawi): لَهُمْ مَا. Before anything else it is pronounced clearly (izhar shafawi): مِنْهُمْ.',
          'That is the whole rule. If you know the noon rules, the meem rules will feel familiar — the same ideas, with fewer cases.',
        ],
      },
      {
        heading: 'Madd: the stretch',
        body: [
          'Madd means stretching a sound. The natural madd is two counts long: the alif in قَالَ (qāla), the ya in فِي (fī), the waw in كُونُوا (kūnū). Count it on your fingers if it helps — one, two — then move on.',
          'Longer madds of four or six counts exist, and you will learn them later. For now, the habit that matters is this: when you see a madd letter, stretch it. Do not rush past it.',
        ],
      },
      {
        heading: 'Qalqalah: the echo',
        body: [
          'Five letters bounce when they carry a sukoon, or when you stop on them: ق ط ب ج د — remembered as قُطْبُ جَدٍّ. The letter makes a small echo, like a bounce.',
          'Listen for it in أَحَدٌ (ahad — the dal echoes at the stop) and الْحَقُّ (al-haqq — the qaf echoes). If the letter sounds flat, add the bounce.',
        ],
      },
      {
        heading: 'Ghunnah: the nasal sound',
        body: [
          'When a noon or meem carries a shaddah (ّ), hold the nasal sound for two counts: إِنَّ (inna), مِنَ الْجَنَّةِ (minal-jannah). It is one of the easiest rules to hear — and one of the easiest to skip when reading fast.',
          'Slow down for the shaddah. Two counts is not long, but it is the difference between reading the word and reading it correctly.',
        ],
      },
      {
        heading: 'How to practise',
        body: [
          'One rule a week, no more. Pick a rule, find its examples in the surahs you already read, and listen to a slow reciter saying them. Repeat after them. Record yourself and listen back — your ears will catch what your mouth missed.',
          'Read a little every day with the rule in mind. Tajweed is not learned by reading about it; it is learned by reading the Quran, slowly, with one rule at a time.',
        ],
      },
    ],
    tools: [
      { label: 'Search any verse to practise with', path: '/tools/quran-verse-search' },
      { label: 'Read the Quran with audio', path: '/quran' },
    ],
  },
  {
    id: 'memorize-quran-busy-adult',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Reading_a_holy_Quran.jpg/960px-Reading_a_holy_Quran.jpg',
    imageAlt: 'Young students reading the Quran together',
    title: 'How to Memorize the Quran as a Busy Adult: A Practical 20-Minute Daily Routine',
    excerpt:
      'Work, family, and a full day — and still room for the Quran. A realistic 20-minute routine that actually sticks, for adults with no time to spare.',
    category: 'Hifz & Memorization',
    readTime: '9 min read',
    audience: 'Adults',
    date: '3 December 2026',
    author: 'Mohammadi Academy',
    featured: true,
    quote: {
      text: 'Keep refreshing your knowledge of the Quran, for it escapes faster than camels from their ropes.',
      source: 'Sahih al-Bukhari & Sahih Muslim',
    },
    sections: [
      {
        heading: "Forget 'all or nothing'",
        body: [
          'Most adults fail at memorisation the same way: they wait for a free weekend, do three hours on Sunday, and then do nothing for a month. Memorisation is a daily habit, not a weekend project.',
          'Twenty minutes a day, every day, will take you further in a year than any number of heroic weekends. The Quran was revealed over 23 years — it rewards the steady, not the rushed.',
        ],
      },
      {
        heading: 'The 20-minute routine',
        body: [
          'Five minutes: revise yesterday’s portion. Read it from memory, then check the page. If you stumble, that is what the five minutes are for.',
          'Ten minutes: the new portion — three to five lines. Read one line ten times, looking. Then say it ten times without looking. Then join it to the line before it. Then move to the next line the same way.',
          'Five minutes: revise this week’s portion, from the start. When the week is done, that portion joins your revision pile — it is never "finished", only "in revision".',
        ],
      },
      {
        heading: 'The three baskets',
        body: [
          'Traditional teachers divide memorisation into three baskets. The new lesson (sabqi): what you memorised this week. The recent revision: the last seven days of lessons. The old revision: everything before that.',
          'The old basket is the one most people drop — and it is the one that decides whether you keep the Quran or lose it. Give it a fixed slot every week: one juz of old revision, a little each day, on rotation.',
        ],
      },
      {
        heading: 'A realistic pace',
        body: [
          'Three lines a day is about a page a week, and a page a week is a juz in about five months. That is slow — and it is completely fine. At that pace you finish the whole Quran in years, not months, and you keep what you memorised.',
          'Faster is possible if your days allow it, but do not trade retention for speed. A juz you still know in five years is worth more than five ajza you lost in one.',
        ],
      },
      {
        heading: 'Make it stick',
        body: [
          'Use the same mushaf every day — your eyes memorise the page, not just the words. Understand what you are memorising: read the translation of the lines first, so the meaning carries the words.',
          'Listen to the same reciter for the portion you are learning, and recite what you memorised in your prayers — nothing fixes a verse in memory like saying it to Allah. And if you can, find a partner to listen to you once a week. Being heard is the oldest memorisation tool there is.',
        ],
      },
      {
        heading: 'When you forget (you will)',
        body: [
          'You will forget verses. Everyone does — the Prophet (peace be upon him) said the Quran escapes from memory faster than camels from their ropes. Forgetting is not a sign that you failed. It is the reason revision exists.',
          'When a portion goes weak, do not restart from zero and do not double your new lesson to catch up. Just put it back in the revision basket and rebuild it, a few lines a day. The second time is always faster than the first.',
        ],
      },
    ],
    tools: [
      { label: 'Read the Quran with audio', path: '/quran' },
      { label: 'Count your daily dhikr', path: '/tools/tasbih-counter' },
    ],
  },
  {
    id: 'surah-kahf-friday-mulk-night',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Blue_Mosque_Courtyard_Dusk_Wikimedia_Commons.jpg/960px-Blue_Mosque_Courtyard_Dusk_Wikimedia_Commons.jpg',
    imageAlt: 'A mosque courtyard glowing at dusk',
    title: 'Surah Al-Kahf on Friday & Surah Al-Mulk at Night: Virtues, Authentic Hadith & Practical Tips',
    excerpt:
      'Two short habits with huge reward: Al-Kahf every Friday, Al-Mulk every night. What the Prophet (peace be upon him) actually said about them.',
    category: 'Quran & Virtues',
    readTime: '8 min read',
    audience: 'Everyone',
    date: '3 December 2026',
    author: 'Mohammadi Academy',
    featured: true,
    quote: {
      text: 'Whoever reads Surah Al-Kahf on Friday, a light will shine for him between the two Fridays.',
      source: 'al-Hakim & al-Bayhaqi; graded sahih by al-Albani',
    },
    sections: [
      {
        heading: 'Al-Kahf on Friday: a light between Fridays',
        body: [
          'The Prophet (peace be upon him) said: "Whoever reads Surah Al-Kahf on Friday, a light will shine for him between the two Fridays." (al-Hakim, al-Bayhaqi; graded sahih by al-Albani).',
          'You can read it any time on Friday — after Fajr with a quiet house, or in the afternoon before Maghrib. The surah takes about fifteen minutes to read. It tells the stories of the people of the cave, the man with two gardens, Musa and Al-Khidr, and Dhul-Qarnayn — stories about holding onto faith when the world pushes the other way.',
        ],
      },
      {
        heading: 'Protection from the Dajjal',
        body: [
          'The Prophet (peace be upon him) also said: "Whoever memorizes the first ten verses of Surah Al-Kahf will be protected from the Dajjal." (Sahih Muslim).',
          'The first ten verses are short — one verse a day for ten days, and you have them. Learn them with understanding: they open with praise of Allah, who sent down the Book, and a warning to those who claim He has a son. It is a fitting shield for the greatest trial.',
        ],
      },
      {
        heading: 'Al-Mulk at night: the protector',
        body: [
          'The Prophet (peace be upon him) said: "There is a surah of thirty verses that interceded for a man until he was forgiven — it is \'Blessed is He in whose hand is dominion\' (Surah al-Mulk)." (at-Tirmidhi, Abu Dawud; graded hasan by al-Albani).',
          'He also called it "the preventer" (al-Mani\'ah) — the surah that stands between its reader and the punishment of the grave (at-Tirmidhi). Thirty verses, about five minutes to read, every night before sleep.',
        ],
      },
      {
        heading: 'A simple weekly rhythm',
        body: [
          'Friday: read Surah Al-Kahf. Every night: read Surah Al-Mulk before you sleep. That is the whole habit — two readings, one weekly and one nightly.',
          'Put both surahs where you cannot miss them: a bookmark in your mushaf, or the Quran reader on your phone. Same time, same place, every time — so you do not have to remember. The habit remembers for you.',
        ],
      },
    ],
    tools: [
      { label: 'Read Surah Al-Kahf (18)', path: '/quran/18' },
      { label: 'Read Surah Al-Mulk (67)', path: '/quran/67' },
    ],
  },
  {
    id: 'light-of-knowledge',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Illuminated_lawh._Dlv%C3%A4n_of_Sultan_Ahmad_Jalayir%2C_1406-7._Istanbul%2C_Turkish_and_Islamic_Arts_Museum%2C_Ms._T.2046%2C_fol._119.jpg/960px-Illuminated_lawh._Dlv%C3%A4n_of_Sultan_Ahmad_Jalayir%2C_1406-7._Istanbul%2C_Turkish_and_Islamic_Arts_Museum%2C_Ms._T.2046%2C_fol._119.jpg',
    imageAlt: 'An illuminated Islamic manuscript page',
    title: 'The Light of Knowledge: Finding Truth in a World of Confusion',
    excerpt:
      "In today's world, we're surrounded by information from every direction. Discover how the Qur'an guides us to true knowledge and wisdom.",
    category: 'Knowledge & Learning',
    readTime: '8 min read',
    audience: 'Mixed Audience',
    date: '15 January 2026',
    author: 'Mohammadi Academy',
    quote: {
      text: 'Whoever Allah intends good for, He gives them understanding of the religion.',
      source: 'Sahih al-Bukhari & Sahih Muslim',
    },
    sections: [
      {
        heading: 'A world full of voices',
        body: [
          "In today's world, we're surrounded by information from every direction. Social media, news outlets, and countless voices compete for our attention, each claiming to have the truth. In this overwhelming landscape, how do we find guidance? How do we distinguish between genuine wisdom and mere opinion?",
          "The Qur'an, the word of Allah, offers us a beacon of light. Throughout history, Muslims have turned to the Qur'an not just as a spiritual guide, but as a comprehensive source of wisdom that addresses every aspect of human life.",
        ],
      },
      {
        heading: 'Seeking knowledge with sincerity',
        body: [
          'The process of seeking knowledge in Islam begins with sincerity. When we approach learning with a pure heart and genuine intention to serve Allah and His creation, we open ourselves to true understanding. This is why Prophet Muhammad (peace be upon him) said: "The best of you are those who learn the Qur\'an and teach it." (Sahih al-Bukhari 5027)',
        ],
      },
      {
        heading: 'Knowledge is a trust',
        body: [
          'Knowledge in Islam is not meant to be hoarded or used for personal gain. Instead, it is a trust (amanah) from Allah, and we are accountable for how we use it. Whether we share it, act upon it, or hide it – all of these choices have consequences in this life and the next.',
          'Good Islamic learning should be accessible to everyone, regardless of their background or location. The journey of seeking knowledge is open to everyone — start with the Quran itself, and let the intention guide your learning.',
        ],
      },
    ],
    tools: [{ label: 'Read the Quran — all 114 surahs, free', path: '/quran' }],
  },
  {
    id: 'raising-children-with-values',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Father_and_Son_outside_Mosque_-_Sylhet_-_Bangladesh_%2812988550184%29.jpg/960px-Father_and_Son_outside_Mosque_-_Sylhet_-_Bangladesh_%2812988550184%29.jpg',
    imageAlt: 'A father and his young son outside a mosque',
    title: 'Raising Children with Islamic Values in a Modern World',
    excerpt:
      'Parenting in the modern age comes with unique challenges. Learn practical approaches to instill Islamic values while allowing your children to thrive.',
    category: 'Family & Parenting',
    readTime: '10 min read',
    audience: 'Parents',
    date: '10 January 2026',
    author: 'Mohammadi Academy',
    quote: {
      text: 'All of you are guardians and all of you are responsible for your wards.',
      source: 'Sahih al-Bukhari & Sahih Muslim',
    },
    sections: [
      {
        heading: 'A sacred trust',
        body: [
          'The challenge of raising children with strong Islamic values has never been more relevant than in today\'s world. As parents, we want our children to be academically successful, emotionally healthy, AND spiritually grounded. But how do we achieve this balance?',
          'First, we must recognize that parenting is indeed a sacred trust. The Prophet (peace be upon him) said: "All of you are guardians and all of you are responsible for your wards." This responsibility extends beyond providing food and shelter – it encompasses spiritual, emotional, and moral development.',
        ],
      },
      {
        heading: 'Leading by example',
        body: [
          'Children learn what they see. Our actions speak louder than our words. When we demonstrate Islamic values in our daily lives, our children naturally absorb these lessons.',
        ],
      },
      {
        heading: 'Open communication',
        body: [
          'Create a safe space where children feel comfortable asking questions and expressing concerns. The Prophet encouraged questions and dialogue – even challenging questions should be met with patience and wisdom.',
        ],
      },
      {
        heading: 'Balance and moderation',
        body: [
          'While we teach Islamic values, we should allow our children to enjoy their youth. Islam is a religion of balance (wasatiyyah), not extremism or neglect.',
        ],
      },
      {
        heading: 'Connecting with community',
        body: [
          'Involve your children in Islamic community activities. Peer relationships with other Muslim children strengthen their identity and provide positive role models.',
        ],
      },
      {
        heading: 'The goal',
        body: [
          'The goal is not to raise perfect children, but to raise mindful humans who understand their purpose and strive to live according to Islamic principles. It is a journey, and like all journeys, it requires patience, prayer, and persistence.',
        ],
      },
    ],
    tools: [{ label: 'Teach your child the Quran at home', path: '/articles/teach-child-quran-at-home' }],
  },
  {
    id: 'finding-peace-in-prayer',
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Old_man_comes_to_mosque_to_say_his_prayer.jpg/960px-Old_man_comes_to_mosque_to_say_his_prayer.jpg',
    imageAlt: 'A calm, light-filled mosque interior',
    title: 'Finding Inner Peace Through Prayer and Reflection',
    excerpt:
      'In a fast-paced world, discover how Islamic prayer offers more than ritual – it offers genuine peace and connection with the Divine.',
    category: 'Spiritual Growth',
    readTime: '7 min read',
    audience: 'Mixed Audience',
    date: '5 January 2026',
    author: 'Mohammadi Academy',
    sections: [
      {
        heading: 'A world that never stops',
        body: [
          "The modern world moves at an unprecedented pace. We're constantly connected, constantly distracted, constantly stressed. In this chaos, many people are searching for peace – real, lasting peace that goes beyond temporary relief.",
          'Islamic prayer (Salah) is one of the most powerful tools for finding this peace. Yet many people pray mechanically, without fully experiencing its transformative potential. What if we approached prayer differently?',
        ],
      },
      {
        heading: 'Prayer is conversation with Allah',
        body: [
          'The Prophet (peace be upon him) taught us that prayer is our direct line of communication with Allah. It is not just a ritual; it is a conversation where we present our needs, express our gratitude, and reconnect with our purpose.',
        ],
      },
      {
        heading: 'Mindfulness in prayer',
        body: [
          'When we pray with full presence and awareness (khushu), we experience a level of focus that our fragmented modern lives rarely allow. We step away from our phones, our worries, our schedules, and we are fully present in the moment.',
        ],
      },
      {
        heading: 'Five daily anchors',
        body: [
          'The five daily prayers serve as anchors throughout our day. They break the cycle of endless work and consumption, reminding us of what truly matters. They create rhythm and structure that our souls crave.',
        ],
      },
      {
        heading: 'Community in prayer',
        body: [
          'When we pray in congregation, we experience a sense of unity and belonging that extends beyond the prayer itself. We are reminded that we are part of a global community of Muslims – millions of people praying at the same time, in the same direction, with the same purpose.',
        ],
      },
      {
        heading: 'Start today',
        body: [
          'If you have not yet experienced the true peace of prayer, start today: pray one prayer slowly, with full attention, and notice the difference. Many people find that a sincere prayer practice transforms not just their spiritual life, but their mental health, their relationships, and their overall well-being.',
        ],
      },
    ],
    tools: [
      { label: 'Prayer times for your city', path: '/tools/prayer-times' },
      { label: 'Find your Qibla direction', path: '/tools/qibla' },
    ],
  },
];

export const FEATURED_ARTICLES: Article[] = ARTICLES.filter((a) => a.featured);

export function getArticle(id: string | undefined): Article | undefined {
  if (!id) return undefined;
  return ARTICLES.find((a) => a.id === id);
}
