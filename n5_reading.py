# n5_reading.py
# JLPT N5 Sentence Translation & Exam-Style Dialogues Database

N5_SENTENCES = [
    {
        "jp": "わたしは がくせい です。",
        "romaji": "Watashi wa gakusei desu.",
        "en": "I am a student.",
        "note": "は (wa) marks the topic; です (desu) is polite 'am/is/are'."
    },
    {
        "jp": "これは わたしの ほんです。",
        "romaji": "Kore wa watashi no hon desu.",
        "en": "This is my book.",
        "note": "の (no) shows possession ('my')."
    },
    {
        "jp": "トイレは どこ ですか。",
        "romaji": "Toire wa doko desu ka?",
        "en": "Where is the restroom?",
        "note": "どこ (doko) means 'where'; か (ka) turns the sentence into a question."
    },
    {
        "jp": "まいにち しちじに おきます。",
        "romaji": "Mainichi shichi-ji ni okimasu.",
        "en": "I wake up at 7 o'clock every day.",
        "note": "に (ni) marks a specific point in time."
    },
    {
        "jp": "きのう えきで ともだちに あいました。",
        "romaji": "Kinou eki de tomodachi ni aimashita.",
        "en": "Yesterday I met my friend at the station.",
        "note": "で (de) marks the location where an action happens; ～ました is past tense."
    },
    {
        "jp": "あした とうきょうへ いきます。",
        "romaji": "Ashita Toukyou e ikimasu.",
        "en": "Tomorrow I will go to Tokyo.",
        "note": "へ (pronounced 'e') indicates direction toward a destination."
    },
    {
        "jp": "あさごはんを たべませんでした。",
        "romaji": "Asagohan o tabemasen deshita.",
        "en": "I did not eat breakfast.",
        "note": "を (o) marks the direct object; ～ませんでした is polite past negative."
    },
    {
        "jp": "この りんごは おいしくて やすいです。",
        "romaji": "Kono ringo wa oishikute yasui desu.",
        "en": "This apple is delicious and cheap.",
        "note": "i-adjectives drop い and add くて to connect with another adjective."
    },
    {
        "jp": "にほんごの べんきょうは おもしろいです。",
        "romaji": "Nihongo no benkyou wa omoshiroi desu.",
        "en": "Studying Japanese is interesting.",
        "note": "おもしろい (omoshiroi) means interesting or fun."
    },
    {
        "jp": "いま なんじ ですか。 — よじはん です。",
        "romaji": "Ima nan-ji desu ka? — Yo-ji han desu.",
        "en": "What time is it now? — It is 4:30.",
        "note": "はん (han) means 'half past' (30 minutes)."
    },
    {
        "jp": "つくえの うえに ねこが います。",
        "romaji": "Tsukue no ue ni neko ga imasu.",
        "en": "There is a cat on top of the desk.",
        "note": "います (imasu) is used for living things (people/animals)."
    },
    {
        "jp": "へやの なかに テレビが あります。",
        "romaji": "Heya no naka ni terebi ga arimasu.",
        "en": "There is a TV inside the room.",
        "note": "あります (arimasu) is used for non-living objects."
    },
    {
        "jp": "いっしょに コーヒーを のみませんか。",
        "romaji": "Issho ni koohii o nomimasen ka?",
        "en": "Won't you drink coffee together with me?",
        "note": "～ませんか (masen ka) is a polite invitation ('Would you like to...?')."
    },
    {
        "jp": "ここで しゃしんを とっても いいですか。",
        "romaji": "Koko de shashin o tottemo ii desu ka?",
        "en": "May I take a photo here?",
        "note": "te-form + もいいですか asks for permission."
    },
    {
        "jp": "びょういんへ いかなければ なりません。",
        "romaji": "Byouin e ikanakereba narimasen.",
        "en": "I must go to the hospital.",
        "note": "～なければなりません expresses obligation ('must / have to')."
    },
    {
        "jp": "わたしは ピアノを ひくことが できます。",
        "romaji": "Watashi wa piano o hiku koto ga dekimasu.",
        "en": "I can play the piano.",
        "note": "Dictionary verb + ことができます expresses ability ('can do')."
    },
    {
        "jp": "にほんへ いったことが あります。",
        "romaji": "Nihon e itta koto ga arimasu.",
        "en": "I have been to Japan before.",
        "note": "ta-form + ことがあります expresses past experience."
    },
    {
        "jp": "あめが ふっていますから、かさを もっていきます。",
        "romaji": "Ame ga futte imasu kara, kasa o motte ikimasu.",
        "en": "Because it is raining, I will take an umbrella.",
        "note": "から (kara) means 'because'; ～ています shows ongoing action."
    },
    {
        "jp": "きのうより きょうの ほうが あついです。",
        "romaji": "Kinou yori kyou no hou ga atsui desu.",
        "en": "Today is hotter than yesterday.",
        "note": "A より B のほうが compares two things ('B is more ... than A')."
    },
    {
        "jp": "しゅうまつは ほんを よんだり、おんがくを きいたり します。",
        "romaji": "Shuumatsu wa hon o yondari, ongaku o kiitari shimasu.",
        "en": "On weekends, I do things like reading books and listening to music.",
        "note": "～たり～たりします lists representative actions."
    }
]

N5_DIALOGUES = [
    {
        "title": "Dialogue 1: At a Restaurant (レストランで)",
        "lines": [
            "店員 (Staff): いらっしゃいませ。なんめいさま ですか。",
            "客 (Guest): ふたり です。",
            "店員 (Staff): こちらへ どうぞ。ごちゅうもんは？",
            "客 (Guest): カレーを ふたつと、おみずを ください。"
        ],
        "romaji": "Irasshaimase. Nan-mei-sama desu ka? / Futari desu. / Kochira e douzo. Go-chuumon wa? / Karee o futatsu to, o-mizu o kudasai.",
        "en": "Staff: Welcome. How many people? | Guest: Two people. | Staff: This way please. Your order? | Guest: Two curries and water, please.",
        "question": "Question: What did the guest order? -> Answer: 2 curries and water."
    },
    {
        "title": "Dialogue 2: Buying a Train Ticket (えきで)",
        "lines": [
            "男 (Man): すみません、しんじゅくまで いくら ですか。",
            "駅員 (Station Staff): にひゃくえん です。",
            "男 (Man): どの でんしゃに のりますか。",
            "駅員 (Station Staff): さんばんせんの でんしゃに のってください。"
        ],
        "romaji": "Sumimasen, Shinjuku made ikura desu ka? / Ni-hyaku-en desu. / Dono densha ni norimasu ka? / San-ban-sen no densha ni notte kudasai.",
        "en": "Man: Excuse me, how much to Shinjuku? | Staff: 200 yen. | Man: Which train do I take? | Staff: Please take the train on Platform 3.",
        "question": "Question: Which platform should the man go to? -> Answer: Platform 3 (3ばんせん)."
    },
    {
        "title": "Dialogue 3: Weekend Plans (しゅうまつの よてい)",
        "lines": [
            "女 (Woman): たなかさん、にちようびに いっしょに えいがを みませんか。",
            "男 (Man): いいですね。なんじに あいますか。",
            "女 (Woman): ごご にじに えきの まえで あいましょう。",
            "男 (Man): わかりました。じゃ、また にちようびに。"
        ],
        "romaji": "Tanaka-san, nichiyoubi ni issho ni eiga o mimasen ka? / Ii desu ne. Nan-ji ni aimasu ka? / Gogo ni-ji ni eki no mae de aimashou. / Wakarimashita. Ja, mata nichiyoubi ni.",
        "en": "Woman: Tanaka-san, won't you watch a movie together on Sunday? | Man: Sounds good! What time shall we meet? | Woman: Let's meet in front of the station at 2 PM. | Man: Understood. See you Sunday!",
        "question": "Question: Where and when will they meet? -> Answer: In front of the station at 2:00 PM."
    },
    {
        "title": "Dialogue 4: Shopping for Clothes (デパートで)",
        "lines": [
            "客 (Customer): この しろい シャツを みせて ください。",
            "店員 (Clerk): はい、どうぞ。",
            "客 (Customer): ちょっと おおきいですね。もっと ちいさいのは ありますか。",
            "店員 (Clerk): はい、こちらが Mサイズ です。"
        ],
        "romaji": "Kono shiroi shatsu o misete kudasai. / Hai, douzo. / Chotto ookii desu ne. Motto chiisai no wa arimasu ka? / Hai, kochira ga M-saizu desu.",
        "en": "Customer: Please show me this white shirt. | Clerk: Here you go. | Customer: It's a bit big. Do you have a smaller one? | Clerk: Yes, here is size M.",
        "question": "Question: Why didn't the customer want the first shirt? -> Answer: Because it was too big (おおきい)."
    },
    {
        "title": "Dialogue 5: Asking About a Hobby (しゅみ)",
        "lines": [
            "女 (Woman): リーさんの しゅみは なんですか。",
            "男 (Man): しゃしんを とることです。まいしゅう やまへ いきます。",
            "女 (Woman): すごいですね。どんな しゃしんを とりますか。",
            "男 (Man): はなや とりの しゃしんを とります。"
        ],
        "romaji": "Rii-san no shumi wa nan desu ka? / Shashin o toru koto desu. Maishuu yama e ikimasu. / Sugoi desu ne. Donna shashin o torimasu ka? / Hana ya tori no shashin o torimasu.",
        "en": "Woman: What is your hobby, Lee? | Man: Taking photos. Every week I go to the mountains. | Woman: That's great! What kind of photos do you take? | Man: I take photos of flowers and birds.",
        "question": "Question: Where does Lee go every week? -> Answer: To the mountains (やま)."
    },
    {
        "title": "Dialogue 6: Feeling Sick (びょういんで)",
        "lines": [
            "医者 (Doctor): きょうは どう しましたか。",
            "患者 (Patient): きのうの よるから あたまが いたくて、ねつが あります。",
            "医者 (Doctor): そうですか。この くすりを のんで、きょうは ゆっくり やすんで ください。",
            "患者 (Patient): ありがとうございました。"
        ],
        "romaji": "Kyou wa dou shimashita ka? / Kinou no yoru kara atama ga itakute, netsu ga arimasu. / Sou desu ka. Kono kusuri o nonde, kyou wa yukkuri yasunde kudasai. / Arigatou gozaimashita.",
        "en": "Doctor: What's wrong today? | Patient: Since last night I have a headache and a fever. | Doctor: I see. Please take this medicine and rest well today. | Patient: Thank you very much.",
        "question": "Question: What symptoms does the patient have? -> Answer: Headache (あたまがいたい) and fever (ねつ)."
    }
]

N5_SENTENCES.extend([
    {
        "jp": "この へやは あまり ひろくないです。",
        "romaji": "Kono heya wa amari hirokunai desu.",
        "en": "This room is not very spacious.",
        "note": "あまり + negative verb/adjective means 'not very'."
    },
    {
        "jp": "きのうの テストは むずかしくなかったです。",
        "romaji": "Kinou no tesuto wa muzukashikunakatta desu.",
        "en": "Yesterday's test was not difficult.",
        "note": "i-adjectives drop い and add くなかったです for past negative."
    },
    {
        "jp": "この まちは とても しずかで きれいです。",
        "romaji": "Kono machi wa totemo shizuka de kirei desu.",
        "en": "This town is very quiet and clean.",
        "note": "na-adjectives add で (de) to connect with another adjective."
    },
    {
        "jp": "きょうは にちようびですから、ぎんこうは やすみです。",
        "romaji": "Kyou wa nichiyoubi desu kara, ginkou wa yasumi desu.",
        "en": "Because today is Sunday, the bank is closed.",
        "note": "Noun + ですから explains a polite reason."
    },
    {
        "jp": "わたしは まいばん ねる まえに、ほんを よみます。",
        "romaji": "Watashi wa maiban neru mae ni, hon o yomimasu.",
        "en": "Every night before going to bed, I read a book.",
        "note": "Dictionary verb + まえに means 'before doing...'."
    },
    {
        "jp": "しごとが おわった あとで、ともだちと ごはんを たべます。",
        "romaji": "Shigoto ga owatta ato de, tomodachi to gohan o tabemasu.",
        "en": "After work finishes, I will eat a meal with my friend.",
        "note": "ta-form verb + あとで means 'after doing...'."
    },
    {
        "jp": "ここで たばこを すっては いけません。",
        "romaji": "Koko de tabako o sutte wa ikemasen.",
        "en": "You must not smoke here.",
        "note": "te-form + はいけません expresses prohibition ('must not')."
    },
    {
        "jp": "あしたは やすみですから、はやく おきなくても いいです。",
        "romaji": "Ashita wa yasumi desu kara, hayaku okinakutemo ii desu.",
        "en": "Because tomorrow is a holiday, you don't have to wake up early.",
        "note": "nai-form (drop い) + くてもいいです means 'don't have to'."
    },
    {
        "jp": "にもつを もちましょうか。 — ありがとうございます。",
        "romaji": "Nimotsu o mochimashou ka? — Arigatou gozaimasu.",
        "en": "Shall I carry your luggage? — Thank you very much.",
        "note": "～ましょうか (mashou ka) is used to offer help."
    },
    {
        "jp": "すみませんが、もう いちど ゆっくり いって ください。",
        "romaji": "Sumimasen ga, mou ichido yukkuri itte kudasai.",
        "en": "Excuse me, please say that slowly one more time.",
        "note": "te-form + ください is a polite request ('Please do...')."
    },
    {
        "jp": "わたしの たんじょうびは じゅうがつ はつか です。",
        "romaji": "Watashi no tanjoubi wa juu-gatsu hatsuka desu.",
        "en": "My birthday is October 20th.",
        "note": "はつか (hatsuka) is the special reading for the 20th day of the month."
    },
    {
        "jp": "えきから うちまで あるいて じゅうごふん かかります。",
        "romaji": "Eki kara uchi made aruite juu-go-fun kakarimasu.",
        "en": "It takes 15 minutes on foot from the station to my house.",
        "note": "かかります (kakarimasu) means 'it takes (time/money)'."
    },
    {
        "jp": "ちちは かいしゃいんで、ははは せんせいです。",
        "romaji": "Chichi wa kaishain de, haha wa sensei desu.",
        "en": "My father is a company employee, and my mother is a teacher.",
        "note": "Nouns use で (de) to connect two clauses."
    },
    {
        "jp": "にほんの りょうりの なかで、なにが いちばん すきですか。",
        "romaji": "Nihon no ryouri no naka de, nani ga ichiban suki desu ka?",
        "en": "Among Japanese foods, what do you like the most?",
        "note": "～のなかで ... いちばん asks for the #1 choice in a group."
    },
    {
        "jp": "あたらしい パソコンが ほしいです。",
        "romaji": "Atarashii pasokon ga hoshii desu.",
        "en": "I want a new personal computer.",
        "note": "Object + がほしいです expresses wanting a thing."
    },
    {
        "jp": "なつやすみに おきなわへ いきたいです。",
        "romaji": "Natsuyasumi ni Okinawa e ikitai desu.",
        "en": "I want to go to Okinawa during summer vacation.",
        "note": "Verb stem + たいです expresses wanting to do an action."
    },
    {
        "jp": "その かどを みぎへ まがると、ゆうびんきょくが あります。",
        "romaji": "Sono kado o migi e magaru to, yuubinkyoku ga arimasu.",
        "en": "When you turn right at that corner, there is a post office.",
        "note": "Dictionary verb + と shows an automatic result ('If/When you do X, Y happens')."
    },
    {
        "jp": "きょうは かぜが つよいですから、まどを しめてください。",
        "romaji": "Kyou wa kaze ga tsuyoi desu kara, mado o shimete kudasai.",
        "en": "Because the wind is strong today, please close the window.",
        "note": "しめる (shimeru) = to close; あける (akeru) = to open."
    },
    {
        "jp": "やまださんは めがねを かけて います。",
        "romaji": "Yamada-san wa megane o kakete imasu.",
        "en": "Mr./Ms. Yamada is wearing glasses.",
        "note": "めがねをかける is the set phrase for wearing glasses."
    },
    {
        "jp": "らいねんの さんにんが 大学を そつぎょう します。",
        "romaji": "Rainen no sangatsu ni daigaku o sotsugyou shimasu.",
        "en": "I will graduate from university in March next year.",
        "note": "らいねん (rainen) = next year; そつぎょうします = graduate."
    }
])

N5_DIALOGUES.extend([
    {
        "title": "Dialogue 7: Asking for Directions (みちを きく)",
        "lines": [
            "男 (Man): すみません、としょかんは どこ ですか。",
            "女 (Woman): この みちを まっすぐ いって、ふたつめの しんごうを ひだりへ まがってください。",
            "男 (Man): ふたつめの しんごうですね。",
            "女 (Woman): はい。みぎがわに おおきい たてものが あります。それが としょかんです。"
        ],
        "romaji": "Sumimasen, toshokan wa doko desu ka? / Kono michi o massugu itte, futatsu-me no shingou o hidari e magatte kudasai. / Futatsu-me no shingou desu ne. / Hai. Migigawa ni ookii tatemono ga arimasu. Sore ga toshokan desu.",
        "en": "Man: Excuse me, where is the library? | Woman: Go straight down this road and turn left at the second traffic light. | Man: The second traffic light, right? | Woman: Yes. There is a big building on the right side. That is the library.",
        "question": "Question: Where should the man turn left? -> Answer: At the second traffic light (ふたつめの しんごう)."
    },
    {
        "title": "Dialogue 8: At the Post Office (ゆうびんきょくで)",
        "lines": [
            "客 (Customer): この てがみを アメリカまで おくりたいんですが。",
            "局員 (Clerk): ふうとうですか、はがきですか。",
            "客 (Customer): ふうとうです。いくら かかりますか。",
            "局員 (Clerk): ひゃくじゅうえん です。きってを ここに はってください。"
        ],
        "romaji": "Kono tegami o Amerika made okuritai n desu ga. / Fuutou desu ka, hagaki desu ka? / Fuutou desu. Ikura kakarimasu ka? / Hyaku-juu-en desu. Kitte o koko ni hatte kudasai.",
        "en": "Customer: I'd like to send this letter to America. | Clerk: Is it an envelope or a postcard? | Customer: An envelope. How much does it cost? | Clerk: 110 yen. Please stick the stamp here.",
        "question": "Question: How much does sending the envelope cost? -> Answer: 110 yen (110えん)."
    },
    {
        "title": "Dialogue 9: At the Library (としょかんで)",
        "lines": [
            "学生 (Student): すみません、この ほんを かりたいです。",
            "係員 (Librarian): はい、としょかんの カードを みせて ください。",
            "学生 (Student): はい、どうぞ。いつまでに かえしますか。",
            "係員 (Librarian): にしゅうかん 以内（いない）に かえして ください。"
        ],
        "romaji": "Sumimasen, kono hon o karitai desu. / Hai, toshokan no kaado o misete kudasai. / Hai, douzo. Itsu made ni kaeshimasu ka? / Ni-shuukan inai ni kaeshite kudasai.",
        "en": "Student: Excuse me, I want to borrow this book. | Librarian: Yes, please show your library card. | Student: Here you go. By when do I return it? | Librarian: Please return it within two weeks.",
        "question": "Question: How long can the student keep the book? -> Answer: Two weeks (にしゅうかん)."
    },
    {
        "title": "Dialogue 10: Phone Call at the Office (でんわで)",
        "lines": [
            "男 (Man): もしもし、さとうさんは いらっしゃいますか。",
            "女 (Woman): すみません、さとうは いま でかけて います。",
            "男 (Man): そうですか。なんじごろ もどりますか。",
            "女 (Woman): さんじごろ もどると おもいます。"
        ],
        "romaji": "Moshi moshi, Satou-san wa irasshaimasu ka? / Sumimasen, Satou wa ima dekakete imasu. / Sou desu ka. Nan-ji goro modorimasu ka? / San-ji goro modoru to omoimasu.",
        "en": "Man: Hello, is Mr. Satou there? | Woman: Sorry, Satou is out right now. | Man: I see. Around what time will he return? | Woman: I think he will return around 3 o'clock.",
        "question": "Question: When will Mr. Satou come back? -> Answer: Around 3:00 (さんじごろ)."
    },
    {
        "title": "Dialogue 11: Hotel Check-in (ホテルで)",
        "lines": [
            "客 (Guest): よやくした スミス です。",
            "フロント (Front Desk): スミスさまですね。いっぱく ですね。",
            "客 (Guest): はい。あさごはんは なんじから ですか。",
            "フロント (Front Desk): しちじから くじまで いっかいの レストランで どうぞ。"
        ],
        "romaji": "Yoyaku shita Sumisu desu. / Sumisu-sama desu ne. Ippaku desu ne. / Hai. Asagohan wa nan-ji kara desu ka? / Shichi-ji kara ku-ji made ikkai no resutoran de douzo.",
        "en": "Guest: I'm Smith, I have a reservation. | Front Desk: Mr. Smith, one night, right? | Guest: Yes. From what time is breakfast? | Front Desk: From 7:00 to 9:00 at the 1st-floor restaurant, please.",
        "question": "Question: Where and when is breakfast served? -> Answer: 1st floor restaurant, 7:00 to 9:00."
    },
    {
        "title": "Dialogue 12: Talking About Weather (てんき)",
        "lines": [
            "女 (Woman): きょうは いい てんきですね。とても あたたかいです。",
            "男 (Man): そうですね。でも、てんきよほうに よると、よるは あめが ふるそうです。",
            "女 (Woman): えっ、ほんとうですか。かさを もって きて よかったです。"
        ],
        "romaji": "Kyou wa ii tenki desu ne. Totemo atatakai desu. / Sou desu ne. Demo, tenkiyohou ni yoru to, yoru wa ame ga furu sou desu. / Ee, hontou desu ka. Kasa o motte kite yokatta desu.",
        "en": "Woman: Nice weather today, isn't it? It's very warm. | Man: Yes, it is. However, according to the weather forecast, it will rain tonight. | Woman: Oh really? I'm glad I brought my umbrella.",
        "question": "Question: What will the weather be like tonight? -> Answer: It will rain (あめが ふる)."
    }
])