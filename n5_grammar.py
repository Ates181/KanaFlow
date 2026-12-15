# n5_grammar.py
# Complete Zero-to-JLPT N5 Grammar, Particles & Conjugation Curriculum

N5_GRAMMAR_STAGES = [
    {
        "id": 0,
        "title": "Grammar 1: Core Particles (は・が・を・の・も)",
        "items": [
            {
                "pattern": "A は B です",
                "title": "Topic Marker は (pronounced 'wa')",
                "explanation": "は marks the topic of the sentence ('As for A, it is B'). Note that the hiragana は is always pronounced 'wa' when used as a particle.",
                "example_jp": "[私|わたし]は [学生|がくせい] です。",
                "example_romaji": "Watashi wa gakusei desu.",
                "example_en": "I am a student.",
                "tip": "Never pronounce the topic particle は as 'ha' — always say 'wa'!"
            },
            {
                "pattern": "が (ga)",
                "title": "Subject & New Info Marker が",
                "explanation": "が marks the grammatical subject, new/specific information, likes/abilities (すき / じょうず / わかります), and existence (います / あります).",
                "example_jp": "[部屋|へや]に [猫|ねこ]が います。",
                "example_romaji": "Heya ni neko ga imasu.",
                "example_en": "There is a cat in the room.",
                "tip": "Question words (だれが, なにが, どれが) ALWAYS take が, never は!"
            },
            {
                "pattern": "を (pronounced 'o')",
                "title": "Direct Object Marker を",
                "explanation": "を marks the direct object that receives an action (eating, drinking, reading, buying, watching).",
                "example_jp": "[毎日|まいにち] コーヒーを [飲|の]みます。",
                "example_romaji": "Mainichi koohii o nomimasu.",
                "example_en": "I drink coffee every day.",
                "tip": "を is also used with movement verbs when passing through/leaving a place (公園を歩く, 家を出る)."
            },
            {
                "pattern": "の (no)",
                "title": "Possession & Noun Connector の",
                "explanation": "Connects two nouns: A の B means 'A's B' or 'B belonging to / about A'.",
                "example_jp": "これは [日本語|にほんご]の [本|ほん]です。",
                "example_romaji": "Kore wa Nihongo no hon desu.",
                "example_en": "This is a Japanese book.",
                "tip": "Notice the order is reversed from English: Owner/Modifier comes BEFORE の!"
            },
            {
                "pattern": "も (mo) & と (to)",
                "title": "'Also / Too' (も) & 'And / With' (と)",
                "explanation": "も replaces は/が/を to mean 'also / too'. と links nouns exhaustively ('A and B') or marks who you do an action with.",
                "example_jp": "[友達|ともだち]と [映画|えいが]を [見|み]ました。[兄|あに]も [来|き]ました。",
                "example_romaji": "Tomodachi to eiga o mimashita. Ani mo kimashita.",
                "example_en": "I watched a movie with my friend. My older brother came too.",
                "tip": "Do not stack はも together — も replaces は completely!"
            }
        ]
    },
    {
        "id": 1,
        "title": "Grammar 2: Location, Time & Direction (に・で・へ・から・まで)",
        "items": [
            {
                "pattern": "に (ni) — Specific Time & Existence",
                "title": "Time Point & Static Location に",
                "explanation": "に marks specific clock times/days/dates (七時に, 日曜日に) and the static location where something exists (います / あります / すんでいます).",
                "example_jp": "[七時|しちじ]に [起|お]きます。[東京|とうきょう]に [住|す]んでいます。",
                "example_romaji": "Shichi-ji ni okimasu. Toukyou ni sunde imasu.",
                "example_en": "I wake up at 7 o'clock. I live in Tokyo.",
                "tip": "Relative words like きょう, あした, まいにち, いつ NEVER take に!"
            },
            {
                "pattern": "で (de) — Action Place & Tool/Means",
                "title": "Action Location & Means で",
                "explanation": "で marks WHERE an action happens (図書館で勉強する) and BY WHAT tool/transport/language you do it (電車で, 日本語で).",
                "example_jp": "[駅|えき]で [新聞|しんぶん]を [買|か]って、[電車|でんしゃ]で [帰|かえ]ります。",
                "example_romaji": "Eki de shinbun o katte, densha de kaerimasu.",
                "example_en": "I buy a newspaper at the station and go home by train.",
                "tip": "Exam Trap: Static existence (います/あります) uses に; active verbs (食べる/勉強する) use で!"
            },
            {
                "pattern": "へ (e) vs に (ni) — Destination",
                "title": "Direction Marker へ (pronounced 'e')",
                "explanation": "へ indicates direction toward a destination with movement verbs (行く, 来る, 帰る). に can also mark destination.",
                "example_jp": "[明日|あした] [京都|きょうと]へ [行|い]きます。",
                "example_romaji": "Ashita Kyouto e ikimasu.",
                "example_en": "Tomorrow I will go to Kyoto.",
                "tip": "へ as a particle is ALWAYS pronounced 'e', never 'he'."
            },
            {
                "pattern": "から (kara) ～ まで (made)",
                "title": "'From ... Until / To ...'",
                "explanation": "から marks a starting point in time or space ('from'); まで marks an ending limit ('until / to').",
                "example_jp": "[九時|くじ]から [五時|ごじ]まで [働|はたら]きます。",
                "example_romaji": "Ku-ji kara go-ji made hatarakimasu.",
                "example_en": "I work from 9 o'clock until 5 o'clock.",
                "tip": "At the end of a clause, から also means 'because' (雨が降っていますから)."
            }
        ]
    },
    {
        "id": 2,
        "title": "Grammar 3: Politeness, Tense & Sentence Endings",
        "items": [
            {
                "pattern": "です / ではありません / でした",
                "title": "Noun & な-Adj Copula Tense",
                "explanation": "Present: です | Negative: ではありません (or じゃありません) | Past: でした | Past Negative: ではありませんでした.",
                "example_jp": "[昨日|きのう]は [雨|あめ] でした。[休|やす]みでは ありませんでした。",
                "example_romaji": "Kinou wa ame deshita. Yasumi dewa arimasen deshita.",
                "example_en": "Yesterday was rainy. It was not a holiday.",
                "tip": "Remember: Past negative combines ではありません + でした!"
            },
            {
                "pattern": "～ます / ～ません / ～ました / ～ませんでした",
                "title": "Polite Verb Tenses",
                "explanation": "Polite verbs share one clean suffix pattern: ～ます (present/future), ～ません (negative), ～ました (past), ～ませんでした (past negative).",
                "example_jp": "[今朝|けさ] パンを [食|た]べませんでした。",
                "example_romaji": "Kesa pan o tabemasen deshita.",
                "example_en": "I did not eat bread this morning.",
                "tip": "Present ～ます covers both habitual actions and future plans!"
            },
            {
                "pattern": "～ませんか / ～ましょう / ～ましょうか",
                "title": "Invitations & Offers",
                "explanation": "～ませんか gently invites ('Won't you...?'). ～ましょう suggests ('Let's...'). ～ましょうか offers help ('Shall I...?').",
                "example_jp": "[一緒|いっしょ]に [帰|かえ]りませんか。 — ええ、[帰|かえ]りましょう！",
                "example_romaji": "Issho ni kaerimasen ka? — Ee, kaerimashou!",
                "example_en": "Won't you go home together? — Yes, let's go home!",
                "tip": "Declining ～ませんか politely uses ちょっと… ('That's a bit...') instead of a blunt 'No'."
            },
            {
                "pattern": "か (ka) ・ ね (ne) ・ よ (yo)",
                "title": "Question & Nuance Endings",
                "explanation": "か turns a sentence into a question. ね seeks agreement ('right? / isn't it?'). よ gives new information ('you know!').",
                "example_jp": "この [町|まち]は [静|しず]か ですね。",
                "example_romaji": "Kono machi wa shizuka desu ne.",
                "example_en": "This town is quiet, isn't it?",
                "tip": "Japanese questions ending in か usually end with a period 。 in print, not ?"
            }
        ]
    },
    {
        "id": 3,
        "title": "Grammar 4: Adjectives (い-Adj & な-Adj Inflections)",
        "items": [
            {
                "pattern": "い-Adjectives (くない / かった / くなかった)",
                "title": "い-Adjective Negatives & Past",
                "explanation": "Drop the final い and add: くないです (negative), かったです (past), くなかったです (past negative). Exception: いい → よくない / よかった!",
                "example_jp": "[昨日|きのう]の テストは [難|むずか]しくなかったです。",
                "example_romaji": "Kinou no tesuto wa muzukashikunakatta desu.",
                "example_en": "Yesterday's test was not difficult.",
                "tip": "Watch out for いい (good) — it ALWAYS conjugates from よ- (よくない, よかった)!"
            },
            {
                "pattern": "な-Adjectives (な + Noun / で Connect)",
                "title": "な-Adjectives Before Nouns & Clauses",
                "explanation": "な-adjectives (きれい, しずか, ゆうめい, すき, じょうず) require な before a noun (きれいな花) and conjugate like nouns with です/ではありません.",
                "example_jp": "[奈良|なら]は [静|しず]かで [有名|ゆうめい]な [町|まち]です。",
                "example_romaji": "Nara wa shizuka de yuumei na machi desu.",
                "example_en": "Nara is a quiet and famous town.",
                "tip": "きれい and きらい end in 'i', but they are な-adjectives! Say きれいな (never きれいい)."
            },
            {
                "pattern": "～くて (い-Adj) vs ～で (な-Adj / Noun)",
                "title": "Connecting Two Adjectives ('...and...')",
                "explanation": "To say 'A and B', い-adjectives drop い and add くて (安くておいしい). な-adjectives and nouns add で (元気で親切).",
                "example_jp": "この りんごは おいしくて [安|やす]いです。",
                "example_romaji": "Kono ringo wa oishikute yasui desu.",
                "example_en": "This apple is delicious and cheap.",
                "tip": "Never use と to connect two adjectives — と is strictly for nouns!"
            },
            {
                "pattern": "あまり ～ない / ぜんぜん ～ない",
                "title": "Negative Frequency Adverbs",
                "explanation": "あまり ('not very') and ぜんぜん ('not at all') MUST be paired with a negative verb or adjective at the end of the sentence.",
                "example_jp": "この [部屋|へや]は あまり [広|ひろ]くないです。",
                "example_romaji": "Kono heya wa amari hirokunai desu.",
                "example_en": "This room is not very spacious.",
                "tip": "In JLPT N5, seeing あまり or ぜんぜん immediately tells you to pick the negative ending!"
            }
        ]
    },
    {
        "id": 4,
        "title": "Grammar 5: Essential Verb Forms (て-Form & Desires)",
        "items": [
            {
                "pattern": "Verb て-Form + ください / います",
                "title": "Polite Requests & Ongoing Actions",
                "explanation": "て-form + ください means 'Please do...'. て-form + います describes an action happening right now or a current state (住んでいます, 知っています).",
                "example_jp": "[今|いま]、[雨|あめ]が [降|ふ]って います。[傘|かさ]を [持|も]って ください。",
                "example_romaji": "Ima, ame ga futte imasu. Kasa o motte kudasai.",
                "example_en": "It is raining right now. Please take an umbrella.",
                "tip": "Know your て-form endings: う/つ/る→って, む/ぶ/ぬ→んで, く→いて, ぐ→いで, す→して."
            },
            {
                "pattern": "て-Form + もいいですか / はいけません",
                "title": "Asking Permission & Prohibition",
                "explanation": "～てもいいですか asks 'May I...?'. ～てはいけません states a rule 'You must not...'.",
                "example_jp": "ここで [写真|しゃしん]を [撮|と]っては いけません。",
                "example_romaji": "Koko de shashin o totte wa ikemasen.",
                "example_en": "You must not take photos here.",
                "tip": "Notice the opposite pair: ～てもいいです (allowed) vs ～てはいけません (forbidden)."
            },
            {
                "pattern": "～ないでください / ～なければなりません",
                "title": "'Please Don't...' & 'Must Do...'",
                "explanation": "ない-form + でください means 'Please don't...'. Drop い from ない-form and add ければなりません for 'must / have to'. ～なくてもいいです means 'don't have to'.",
                "example_jp": "[明日|あした] [早|はや]く [起|お]きなければ なりません。",
                "example_romaji": "Ashita hayaku okinakereba narimasen.",
                "example_en": "Tomorrow I must wake up early.",
                "tip": "Look carefully at the difference: ～なくてもいい = don't have to; ～てはいけません = must not!"
            },
            {
                "pattern": "Verb stem + たいです / Noun + がほしいです",
                "title": "Expressing Wants (Action vs Object)",
                "explanation": "Use Verb stem (drop ます) + たいです for wanting to DO something. Use Noun + がほしいです for wanting a THING.",
                "example_jp": "[日本|にほん]へ [行|い]きたいです。[新|あたら]しい カメラが ほしいです。",
                "example_romaji": "Nihon e ikitai desu. Atarashii kamera ga hoshii desu.",
                "example_en": "I want to go to Japan. I want a new camera.",
                "tip": "たい and ほしい conjugate just like い-adjectives (行きたくない / ほしかった)!"
            }
        ]
    },
    {
        "id": 5,
        "title": "Grammar 6: Comparisons, Experience & Clauses",
        "items": [
            {
                "pattern": "A より B のほうが ～ / ～のなかで いちばん",
                "title": "Comparisons & Superlatives",
                "explanation": "A より B のほうが [Adj] compares two items ('B is more ... than A'). ～のなかで [Category] が いちばん asks/states the #1 choice.",
                "example_jp": "[バス|ばす]より [電車|でんしゃ]の ほうが [早|はや]いです。",
                "example_romaji": "Basu yori densha no hou ga hayai desu.",
                "example_en": "The train is faster than the bus.",
                "tip": "Think of より as 'than' attached to the lesser/baseline item."
            },
            {
                "pattern": "Dictionary Verb + ことができます / た-Form + ことがあります",
                "title": "Ability ('Can') vs Past Experience ('Have Done')",
                "explanation": "Dictionary verb + ことができます means 'can do'. Past た-form + ことがあります means 'have had the experience of doing'.",
                "example_jp": "[日本|にほん]へ [行|い]ったことが あります。",
                "example_romaji": "Nihon e itta koto ga arimasu.",
                "example_en": "I have been to Japan before.",
                "tip": "Watch the verb form before こと: Dictionary form = ability; た-form = past experience!"
            },
            {
                "pattern": "～たり ～たり します",
                "title": "Listing Representative Actions",
                "explanation": "Attach り to the た-form of verbs to list examples ('do things like A and B'). Conjugate the final します for tense.",
                "example_jp": "[週末|しゅうまつ]は [本|ほん]を [読|よ]んだり、[音楽|おんがく]を [聞|き]いたり します。",
                "example_romaji": "Shuumatsu wa hon o yondari, ongaku o kiitari shimasu.",
                "example_en": "On weekends, I do things like reading books and listening to music.",
                "tip": "The final します ALWAYS carries the tense (～たりしました = did things like...)."
            },
            {
                "pattern": "～まえに (Before) / ～あとで (After) / ～から (Because)",
                "title": "Sequence & Reason Clauses",
                "explanation": "Dictionary verb + まえに = before doing. Past た-form + あとで = after doing. Clause + から = because.",
                "example_jp": "[寝|ね]る [前|まえ]に、[本|ほん]を [読|よ]みます。",
                "example_romaji": "Neru mae ni, hon o yomimasu.",
                "example_en": "Before sleeping, I read a book.",
                "tip": "まえに ALWAYS uses dictionary form (even if the main sentence is past tense!)."
            }
        ]
    }
]

N5_GRAMMAR_QUIZ = [
    {"jp": "[私|わたし]（　）[学生|がくせい] です。", "en": "I am a student.", "options": ["は", "を", "に", "で"], "answer": "は", "explain": "は (wa) marks the topic of the sentence."},
    {"jp": "[毎日|まいにち] [駅|えき]（　）[新聞|しんぶん]を [買|か]います。", "en": "Every day I buy a newspaper at the station.", "options": ["で", "に", "へ", "が"], "answer": "で", "explain": "で marks the location where an action (buying) takes place."},
    {"jp": "[机|つくえ]の [上|うえ]（　）[猫|ねこ]が います。", "en": "There is a cat on the desk.", "options": ["に", "で", "を", "へ"], "answer": "に", "explain": "Static existence (います / あります) uses に to mark location."},
    {"jp": "[昨日|きのう] [友達|ともだち]（　）[映画|えいが]を [見|み]ました。", "en": "Yesterday I watched a movie with my friend.", "options": ["と", "を", "に", "で"], "answer": "と", "explain": "と means 'together with (someone)'."},
    {"jp": "[朝|あさ] [七時|しちじ]（　）[起|お]きます。", "en": "I wake up at 7 o'clock in the morning.", "options": ["に", "で", "を", "は"], "answer": "に", "explain": "に marks specific clock times like 7 o'clock."},
    {"jp": "[今日|きょう]（　）[学校|がっこう]へ [行|い]きます。", "en": "Today I will go to school.", "options": ["は", "に", "で", "を"], "answer": "は", "explain": "Relative time words like きょう, あした, きのう do NOT take に."},
    {"jp": "[電車|でんしゃ]（　）[会社|かいしゃ]へ [行|い]きます。", "en": "I go to the company by train.", "options": ["で", "に", "を", "が"], "answer": "で", "explain": "で marks the means of transportation ('by train')."},
    {"jp": "[日本|にほん]（　）[料理|りょうり]は おいしいです。", "en": "Japanese food is delicious.", "options": ["の", "を", "に", "で"], "answer": "の", "explain": "の connects two nouns ('food of Japan')."},
    {"jp": "[音楽|おんがく]（　）[聞|き]きます。", "en": "I listen to music.", "options": ["を", "に", "で", "へ"], "answer": "を", "explain": "を marks the direct object of 聞きます (to listen to)."},
    {"jp": "わたしは [英語|えいご]（　）[少|すこ]し わかります。", "en": "I understand English a little.", "options": ["が", "を", "で", "へ"], "answer": "が", "explain": "Verbs of understanding/ability/desire (わかります, すき) take が."},
    {"jp": "[九時|くじ]（　）[五時|ごじ]まで [働|はたら]きます。", "en": "I work from 9 until 5.", "options": ["から", "より", "ほど", "まで"], "answer": "から", "explain": "から ... まで means 'from ... until ...'."},
    {"jp": "バス（　）[電車|でんしゃ]の ほうが [速|はや]いです。", "en": "The train is faster than the bus.", "options": ["より", "から", "まで", "ほど"], "answer": "より", "explain": "A より B のほうが compares B to A ('faster than A')."},
    {"jp": "[教室|きょうしつ]に [誰|だれ]（　）いますか。", "en": "Who is in the classroom?", "options": ["が", "は", "を", "で"], "answer": "が", "explain": "Question words (だれ, なに, どこ) as subjects always take が, never は."},
    {"jp": "この [町|まち]は とても（　）きれいです。", "en": "This town is very quiet and clean.", "options": ["しずかで", "しずかくて", "しずかな", "しずかに"], "answer": "しずかで", "explain": "な-adjectives add で (not くて) when connecting to another adjective."},
    {"jp": "この りんごは（　）[安|やす]いです。", "en": "This apple is delicious and cheap.", "options": ["おいしくて", "おいしいで", "おいしく", "おいしいく"], "answer": "おいしくて", "explain": "い-adjectives drop い and add くて to connect to another adjective."},
    {"jp": "[昨日|きのう]の [映画|えいが]は あまり（　）。", "en": "Yesterday's movie was not very interesting.", "options": ["おもしろくなかったです", "おもしろかったです", "おもしろくないです", "おもしろいです"], "answer": "おもしろくなかったです", "explain": "昨日 (past) + あまり (not very) requires past negative ～くなかったです."},
    {"jp": "[天気|てんき]が（　）ですね。", "en": "The weather is nice, isn't it?", "options": ["いい", "よく", "よかった", "いく"], "answer": "いい", "explain": "Present positive of 'good' before です is いい (never よい/よく here)."},
    {"jp": "[昨日|きのう]の パーティーは とても（　）。", "en": "Yesterday's party was very good.", "options": ["よかったです", "いいでした", "いかったです", "よくないです"], "answer": "よかったです", "explain": "いい conjugates irregularly from よ-: past positive is よかったです!"},
    {"jp": "ここで たばこを（　）いけません。", "en": "You must not smoke here.", "options": ["すっては", "すっても", "すって", "すわないで"], "answer": "すっては", "explain": "て-form + はいけません expresses prohibition ('must not')."},
    {"jp": "ここで [写真|しゃしん]を（　）いいですか。", "en": "May I take a photo here?", "options": ["とっても", "とっては", "とって", "とらないで"], "answer": "とっても", "explain": "て-form + もいいですか asks for permission ('May I...?')."},
    {"jp": "[明日|あした]は [休|やす]みですから、[早|はや]く（　）いいです。", "en": "Because tomorrow is a holiday, you don't have to wake up early.", "options": ["おきなくても", "おきては", "おきなければ", "おきて"], "answer": "おきなくても", "explain": "～なくてもいいです means 'don't have to do ...'."},
    {"jp": "[日本|にほん]の [音楽|おんがく]を [聞|き]く（　）あります。", "en": "Sometimes I listen to Japanese music (I can / have occasions).", "options": ["ことが", "ものを", "ところが", "ほうが"], "answer": "ことが", "explain": "Dictionary verb + ことがあります/できます uses こと."},
    {"jp": "ふじさんに [登|のぼ]った（　）が ありますか。", "en": "Have you ever climbed Mt. Fuji?", "options": ["こと", "とき", "もの", "ほう"], "answer": "こと", "explain": "た-form + ことがあります asks about past experience."},
    {"jp": "[週末|しゅうまつ]は [本|ほん]を（　）、テレビを [見|み]たり します。", "en": "On weekends I do things like reading books and watching TV.", "options": ["よんだり", "よんで", "よむと", "よみ"], "answer": "よんだり", "explain": "～たり ～たり します lists representative activities."},
    {"jp": "[寝|ね]る（　）、[歯|は]を みがきます。", "en": "Before going to sleep, I brush my teeth.", "options": ["まえに", "あとで", "ながら", "あいだ"], "answer": "まえに", "explain": "Dictionary verb + まえに means 'before doing...'."},
    {"jp": "[仕事|しごと]が [終|お]わった（　）、ごはんを [食|た]べます。", "en": "After work finishes, I eat a meal.", "options": ["あとで", "まえに", "から", "まで"], "answer": "あとで", "explain": "た-form + あとで means 'after doing...'."},
    {"jp": "[夏休|なつやす]みに [海|うみ]へ（　）です。", "en": "I want to go to the sea during summer vacation.", "options": ["いきたい", "いくたい", "いきた", "いくほしい"], "answer": "いきたい", "explain": "Verb stem (いき) + たいです expresses wanting to do an action."},
    {"jp": "[誕生日|たんじょうび]に [新|あたら]しい カメラ（　）ほしいです。", "en": "I want a new camera for my birthday.", "options": ["が", "を", "に", "で"], "answer": "が", "explain": "Noun + がほしいです expresses wanting an object."},
    {"jp": "すみません、もう [一度|いちど] ゆっくり（　）ください。", "en": "Excuse me, please say that slowly one more time.", "options": ["いって", "いうて", "いて", "いい"], "answer": "いって", "explain": "いう (to say) has the irregular/u-verb て-form いって."},
    {"jp": "[雨|あめ]が [降|ふ]っています（　）、[傘|かさ]を [持|も]っていきます。", "en": "Because it is raining, I will take an umbrella.", "options": ["から", "より", "まで", "でも"], "answer": "から", "explain": "から after a clause gives a reason ('because')."},
    {"jp": "[私|わたし]は りんごが [好|す]きです。[田中|たなか]さん（　）[好|す]きです。", "en": "I like apples. Tanaka-san likes them too.", "options": ["も", "は", "を", "に"], "answer": "も", "explain": "も replaces は to mean 'also / too'."},
    {"jp": "[部屋|へや]が [暑|あつ]いですから、[窓|まど]を（　）ください。", "en": "Because the room is hot, please open the window.", "options": ["あけて", "あいて", "しめて", "きえて"], "answer": "あけて", "explain": "Transitive verb あける (to open) → て-form あけてください."},
    {"jp": "[一緒|いっしょ]に [コーヒー|こーひー]を（　）か。", "en": "Won't you drink coffee together?", "options": ["のみません", "のみました", "のんで", "のみたい"], "answer": "のみません", "explain": "～ませんか is the standard polite invitation ('Would you like to...?')."},
    {"jp": "ここには [誰|だれ]（　）いません。", "en": "There is nobody here.", "options": ["も", "が", "は", "か"], "answer": "も", "explain": "Question word + も + negative verb means 'no one / nothing / nowhere'."},
    {"jp": "[部屋|へや]は [きれい|きれい]（　）ですが、[狭|せま]いです。", "en": "The room is clean, but it is narrow.", "options": ["な (omit: きれい)", "だった", "く", "くて"], "answer": "な (omit: きれい)", "explain": "Wait: before です, な-adjectives drop な! (きれい + です)."}
]

# Clean last item so option is exact Japanese grammar token
N5_GRAMMAR_QUIZ[-1] = {
    "jp": "ここは とても（　）[公園|こうえん] です。",
    "en": "This is a very clean/pretty park.",
    "options": ["きれいな", "きれいだ", "きれい", "きれいくて"],
    "answer": "きれいな",
    "explain": "な-adjectives (like きれい) MUST keep な directly before a noun (きれいな公園)."
}
