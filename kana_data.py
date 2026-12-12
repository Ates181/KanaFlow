# kana_data.py

STAGES = [
    {
        "id": 0, "type": "hiragana", "title": "Stage 1: Hiragana Basics (1/3)",
        "chars": {
            "あ": "a", "い": "i", "う": "u", "え": "e", "お": "o",
            "か": "ka", "き": "ki", "く": "ku", "け": "ke", "こ": "ko",
            "さ": "sa", "し": "shi", "す": "su", "せ": "se", "そ": "so"
        }
    },
    {
        "id": 1, "type": "hiragana", "title": "Stage 2: Hiragana Basics (2/3)",
        "chars": {
            "た": "ta", "ち": "chi", "つ": "tsu", "て": "te", "と": "to",
            "な": "na", "に": "ni", "ぬ": "nu", "ね": "ne", "の": "no",
            "は": "ha", "ひ": "hi", "ふ": "fu", "へ": "he", "ほ": "ho"
        }
    },
    {
        "id": 2, "type": "hiragana", "title": "Stage 3: Hiragana Basics (3/3)",
        "chars": {
            "ま": "ma", "み": "mi", "む": "mu", "め": "me", "も": "mo",
            "や": "ya", "ゆ": "yu", "よ": "yo",
            "ら": "ra", "り": "ri", "る": "ru", "れ": "re", "ろ": "ro",
            "わ": "wa", "を": "wo", "ん": "n"
        }
    },
    {
        "id": 3, "type": "hiragana", "title": "Stage 4: Hiragana Dakuten & Combos",
        "chars": {
            "が": "ga", "ぎ": "gi", "ぐ": "gu", "げ": "ge", "ご": "go",
            "ざ": "za", "じ": "ji", "ず": "zu", "ぜ": "ze", "ぞ": "zo",
            "だ": "da", "ば": "ba", "び": "bi", "ぶ": "bu", "べ": "be", "ぼ": "bo",
            "ぱ": "pa", "ぴ": "pi", "ぷ": "pu", "ぺ": "pe", "ぽ": "po",
            "きゃ": "kya", "しゃ": "sha", "ちゃ": "cha", "りゃ": "rya"
        }
    },
    {
        "id": 4, "type": "katakana", "title": "Stage 5: Katakana Basics (1/3)",
        "chars": {
            "ア": "a", "イ": "i", "ウ": "u", "エ": "e", "オ": "o",
            "カ": "ka", "キ": "ki", "ク": "ku", "ケ": "ke", "コ": "ko",
            "サ": "sa", "シ": "shi", "ス": "su", "セ": "se", "ソ": "so"
        }
    },
    {
        "id": 5, "type": "katakana", "title": "Stage 6: Katakana Basics (2/3)",
        "chars": {
            "タ": "ta", "チ": "chi", "ツ": "tsu", "テ": "te", "ト": "to",
            "ナ": "na", "ニ": "ni", "ヌ": "nu", "ネ": "ne", "ノ": "no",
            "ハ": "ha", "ヒ": "hi", "フ": "fu", "ヘ": "he", "ホ": "ho"
        }
    },
    {
        "id": 6, "type": "katakana", "title": "Stage 7: Katakana Basics (3/3)",
        "chars": {
            "マ": "ma", "ミ": "mi", "ム": "mu", "メ": "me", "モ": "mo",
            "ヤ": "ya", "ユ": "yu", "ヨ": "yo",
            "ラ": "ra", "リ": "ri", "ル": "ru", "レ": "re", "ロ": "ro",
            "ワ": "wa", "ヲ": "wo", "ン": "n"
        }
    },
    {
        "id": 7, "type": "katakana", "title": "Stage 8: Katakana Dakuten & Combos",
        "chars": {
            "ガ": "ga", "ギ": "gi", "グ": "gu", "ゲ": "ge", "ゴ": "go",
            "ザ": "za", "ジ": "ji", "ズ": "zu", "ゼ": "ze", "ゾ": "zo",
            "ダ": "da", "バ": "ba", "ビ": "bi", "ブ": "bu", "ベ": "be", "ボ": "bo",
            "パ": "pa", "ピ": "pi", "プ": "pu", "ペ": "pe", "ポ": "po",
            "キャ": "kya", "シャ": "sha", "チャ": "cha", "リャ": "rya"
        }
    }
]

# Visually similar characters & romaji traps for Hard Mode (Hiragana & Katakana)
CONFUSING_GROUPS = [
    # Hiragana Traps (Your complete list preserved)
    ["あ", "お", "ぬ", "め"],
    ["い", "り", "こ", "に"],
    ["う", "ら", "ち", "つ"],
    ["え", "ん", "そ", "ろ"],
    ["か", "が", "や", "せ"],
    ["き", "さ", "ち", "ら"],
    ["く", "へ", "し", "て"],
    ["け", "は", "ほ", "に"],
    ["こ", "た", "に", "い"],
    ["し", "つ", "く", "て"],
    ["す", "む", "お", "あ"],
    ["せ", "サ", "や", "か"],
    ["そ", "ろ", "る", "え"],
    ["た", "な", "に", "こ"],
    ["ぬ", "め", "ね", "れ"],
    ["わ", "れ", "ね", "る"],
    ["は", "ほ", "ま", "よ"],
    # Katakana Traps (Complete & Expanded)
    ["シ", "ツ", "ン", "ソ"],
    ["ク", "ケ", "タ", "ヌ"],
    ["ウ", "ワ", "フ", "ラ"],
    ["コ", "ユ", "ヨ", "エ"],
    ["ノ", "メ", "ナ", "チ"],
    ["ア", "マ", "ヤ", "ム"],
    ["ロ", "コ", "ヨ", "エ"],
    ["テ", "チ", "モ", "キ"],
    ["サ", "セ", "ヤ", "ケ"],
    ["ス", "ヌ", "フ", "マ"],
    ["ニ", "ミ", "エ", "ユ"]
]

# Real Japanese N5 words unlocked as you learn characters
WORD_CHALLENGES = [
    {"word": "あい", "romaji": "ai", "meaning": "love", "req_stage": 0},
    {"word": "あお", "romaji": "ao", "meaning": "blue", "req_stage": 0},
    {"word": "いえ", "romaji": "ie", "meaning": "house", "req_stage": 0},
    {"word": "かお", "romaji": "kao", "meaning": "face", "req_stage": 0},
    {"word": "いけ", "romaji": "ike", "meaning": "pond", "req_stage": 0},
    {"word": "こえ", "romaji": "koe", "meaning": "voice", "req_stage": 0},
    {"word": "かさ", "romaji": "kasa", "meaning": "umbrella", "req_stage": 0},
    {"word": "すし", "romaji": "sushi", "meaning": "sushi", "req_stage": 0},
    {"word": "くつ", "romaji": "kutsu", "meaning": "shoes", "req_stage": 1},
    {"word": "ねこ", "romaji": "neko", "meaning": "cat", "req_stage": 1},
    {"word": "いぬ", "romaji": "inu", "meaning": "dog", "req_stage": 1},
    {"word": "ほし", "romaji": "hoshi", "meaning": "star", "req_stage": 1},
    {"word": "やま", "romaji": "yama", "meaning": "mountain", "req_stage": 2},
    {"word": "ゆき", "romaji": "yuki", "meaning": "snow", "req_stage": 2},
    {"word": "そら", "romaji": "sora", "meaning": "sky", "req_stage": 2},
    {"word": "アイス", "romaji": "aisu", "meaning": "ice cream", "req_stage": 4},
    {"word": "ケーキ", "romaji": "keeki", "meaning": "cake", "req_stage": 4},
    {"word": "カメラ", "romaji": "kamera", "meaning": "camera", "req_stage": 6}
]

# Memory cues (Mnemonics) shown during flashcards
MNEMONICS = {
    "あ": "Looks like an Apple with a stem on top.",
    "い": "Two eels swimming side by side (ii).",
    "う": "A boxer getting punched in the stomach: 'Ugh!'",
    "え": "An exotic bird with a long crest.",
    "お": "A golf ball on a tee — 'Oh, nice shot!'",
    "か": "A sharp blade cutting a stick ('ka-t').",
    "き": "Looks like an old-fashioned Key.",
    "く": "The open beak of a Cuckoo bird.",
    "け": "A wooden Keg of juice.",
    "こ": "Two koi fish swimming in a circle.",
    "さ": "A samurai's face with a funny smile.",
    "し": "A fishing hook catching a 'she'-fish.",
    "す": "A swing doing a loop-de-loop ('suuu').",
    "せ": "A mouth saying 'Say something!'",
    "そ": "A zigzag stitching motion ('sew').",
    "た": "Looks just like the letters 't' and 'a'.",
    "ち": "A cheerleader doing a high kick ('chi').",
    "つ": "A huge Tsunami wave curling over.",
    "て": "A dog's wagging Tail.",
    "と": "A splinter stuck in a Toe.",
    "な": "A nun kneeling by a cross ('na').",
    "に": "Looks like a human Knee.",
    "ぬ": "Chopsticks swirling curly Noodles.",
    "ね": "A cat ('neko') curled up sleeping.",
    "の": "A 'No Smoking' sign.",
    "は": "Looks like the letter 'H' + 'a' ('ha!').",
    "ひ": "A big smiling mouth saying 'Hee-hee!'",
    "ふ": "Mount Fuji with clouds at the base.",
    "へ": "Points up to Heaven.",
    "ほ": "A happy santa saying 'Ho ho ho!'"
}

# Real Japanese N5 words unlocked as you complete stages
WORD_CHALLENGES = [
    # Stage 0 (a-so)
    {"word": "あい", "romaji": "ai", "meaning": "love", "type": "hiragana", "req_stage": 0},
    {"word": "あお", "romaji": "ao", "meaning": "blue", "type": "hiragana", "req_stage": 0},
    {"word": "いえ", "romaji": "ie", "meaning": "house", "type": "hiragana", "req_stage": 0},
    {"word": "うえ", "romaji": "ue", "meaning": "up / above", "type": "hiragana", "req_stage": 0},
    {"word": "えき", "romaji": "eki", "meaning": "train station", "type": "hiragana", "req_stage": 0},
    {"word": "かお", "romaji": "kao", "meaning": "face", "type": "hiragana", "req_stage": 0},
    {"word": "いけ", "romaji": "ike", "meaning": "pond", "type": "hiragana", "req_stage": 0},
    {"word": "こえ", "romaji": "koe", "meaning": "voice", "type": "hiragana", "req_stage": 0},
    {"word": "かさ", "romaji": "kasa", "meaning": "umbrella", "type": "hiragana", "req_stage": 0},
    {"word": "すし", "romaji": "sushi", "meaning": "sushi", "type": "hiragana", "req_stage": 0},
    {"word": "うし", "romaji": "ushi", "meaning": "cow", "type": "hiragana", "req_stage": 0},
    {"word": "あさ", "romaji": "asa", "meaning": "morning", "type": "hiragana", "req_stage": 0},
    {"word": "あし", "romaji": "ashi", "meaning": "foot / leg", "type": "hiragana", "req_stage": 0},
    {"word": "いす", "romaji": "isu", "meaning": "chair", "type": "hiragana", "req_stage": 0},
    {"word": "うそ", "romaji": "uso", "meaning": "lie", "type": "hiragana", "req_stage": 0},
    {"word": "おかし", "romaji": "okashi", "meaning": "sweets / snack", "type": "hiragana", "req_stage": 0},
    {"word": "せかい", "romaji": "sekai", "meaning": "world", "type": "hiragana", "req_stage": 0},

    # Stage 1 (ta-ho)
    {"word": "くつ", "romaji": "kutsu", "meaning": "shoes", "type": "hiragana", "req_stage": 1},
    {"word": "ねこ", "romaji": "neko", "meaning": "cat", "type": "hiragana", "req_stage": 1},
    {"word": "いぬ", "romaji": "inu", "meaning": "dog", "type": "hiragana", "req_stage": 1},
    {"word": "ほし", "romaji": "hoshi", "meaning": "star", "type": "hiragana", "req_stage": 1},
    {"word": "はな", "romaji": "hana", "meaning": "flower / nose", "type": "hiragana", "req_stage": 1},
    {"word": "くち", "romaji": "kuchi", "meaning": "mouth", "type": "hiragana", "req_stage": 1},
    {"word": "ひと", "romaji": "hito", "meaning": "person", "type": "hiragana", "req_stage": 1},
    {"word": "なつ", "romaji": "natsu", "meaning": "summer", "type": "hiragana", "req_stage": 1},
    {"word": "にく", "romaji": "niku", "meaning": "meat", "type": "hiragana", "req_stage": 1},
    {"word": "ふね", "romaji": "fune", "meaning": "ship / boat", "type": "hiragana", "req_stage": 1},
    {"word": "つき", "romaji": "tsuki", "meaning": "moon", "type": "hiragana", "req_stage": 1},
    {"word": "とけい", "romaji": "tokei", "meaning": "clock / watch", "type": "hiragana", "req_stage": 1},
    {"word": "さかな", "romaji": "sakana", "meaning": "fish", "type": "hiragana", "req_stage": 1},

    # Stage 2 (ma-n)
    {"word": "やま", "romaji": "yama", "meaning": "mountain", "type": "hiragana", "req_stage": 2},
    {"word": "ゆき", "romaji": "yuki", "meaning": "snow", "type": "hiragana", "req_stage": 2},
    {"word": "そら", "romaji": "sora", "meaning": "sky", "type": "hiragana", "req_stage": 2},
    {"word": "うみ", "romaji": "umi", "meaning": "sea / ocean", "type": "hiragana", "req_stage": 2},
    {"word": "あめ", "romaji": "ame", "meaning": "rain / candy", "type": "hiragana", "req_stage": 2},
    {"word": "みみ", "romaji": "mimi", "meaning": "ear", "type": "hiragana", "req_stage": 2},
    {"word": "くるま", "romaji": "kuruma", "meaning": "car", "type": "hiragana", "req_stage": 2},
    {"word": "ほん", "romaji": "hon", "meaning": "book", "type": "hiragana", "req_stage": 2},
    {"word": "さくら", "romaji": "sakura", "meaning": "cherry blossom", "type": "hiragana", "req_stage": 2},

    # Stage 3 (Dakuten & Combos)
    {"word": "みず", "romaji": "mizu", "meaning": "water", "type": "hiragana", "req_stage": 3},
    {"word": "かぜ", "romaji": "kaze", "meaning": "wind", "type": "hiragana", "req_stage": 3},
    {"word": "まど", "romaji": "mado", "meaning": "window", "type": "hiragana", "req_stage": 3},
    {"word": "でんわ", "romaji": "denwa", "meaning": "telephone", "type": "hiragana", "req_stage": 3},
    {"word": "おちゃ", "romaji": "ocha", "meaning": "green tea", "type": "hiragana", "req_stage": 3},
    {"word": "でんしゃ", "romaji": "densha", "meaning": "train", "type": "hiragana", "req_stage": 3},

    # Katakana Words (Only unlock once Katakana stages are progressed!)
    {"word": "アイス", "romaji": "aisu", "meaning": "ice cream", "type": "katakana", "req_stage": 5},
    {"word": "ケーキ", "romaji": "keeki", "meaning": "cake", "type": "katakana", "req_stage": 5},
    {"word": "スキー", "romaji": "sukii", "meaning": "skiing", "type": "katakana", "req_stage": 5},
    {"word": "テスト", "romaji": "tesuto", "meaning": "test", "type": "katakana", "req_stage": 6},
    {"word": "ノート", "romaji": "nooto", "meaning": "notebook", "type": "katakana", "req_stage": 6},
    {"word": "コーヒー", "romaji": "koohii", "meaning": "coffee", "type": "katakana", "req_stage": 6},
    {"word": "カメラ", "romaji": "kamera", "meaning": "camera", "type": "katakana", "req_stage": 7},
    {"word": "テレビ", "romaji": "terebi", "meaning": "television", "type": "katakana", "req_stage": 7},
    {"word": "パン", "romaji": "pan", "meaning": "bread", "type": "katakana", "req_stage": 7}
]