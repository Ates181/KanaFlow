# n5_reading.py
# JLPT N5 Sentence Translations, Exam Dialogues, Context Pairs & Dokkai Passages

N5_SENTENCES = [
    {
        "jp": "[私|わたし]は [学生|がくせい] です。",
        "romaji": "Watashi wa gakusei desu.",
        "en": "I am a student.",
        "note": "は (wa) marks the topic; です (desu) is polite 'am/is/are'."
    },
    {
        "jp": "これは [私|わたし]の [本|ほん]です。",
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
        "jp": "[毎日|まいにち] [七時|しちじ]に [起|お]きます。",
        "romaji": "Mainichi shichi-ji ni okimasu.",
        "en": "I wake up at 7 o'clock every day.",
        "note": "に (ni) marks a specific point in time."
    },
    {
        "jp": "[昨日|きのう] [駅|えき]で [友達|ともだち]に [会|あ]いました。",
        "romaji": "Kinou eki de tomodachi ni aimashita.",
        "en": "Yesterday I met my friend at the station.",
        "note": "で (de) marks the location where an action happens; ～ました is past tense."
    },
    {
        "jp": "[明日|あした] [東京|とうきょう]へ [行|い]きます。",
        "romaji": "Ashita Toukyou e ikimasu.",
        "en": "Tomorrow I will go to Tokyo.",
        "note": "へ (pronounced 'e') indicates direction toward a destination."
    },
    {
        "jp": "[朝|あさ]ごはんを [食|た]べませんでした。",
        "romaji": "Asagohan o tabemasen deshita.",
        "en": "I did not eat breakfast.",
        "note": "を (o) marks the direct object; ～ませんでした is polite past negative."
    },
    {
        "jp": "この りんごは おいしくて [安|やす]いです。",
        "romaji": "Kono ringo wa oishikute yasui desu.",
        "en": "This apple is delicious and cheap.",
        "note": "i-adjectives drop い and add くて to connect with another adjective."
    },
    {
        "jp": "[日本語|にほんご]の [勉強|べんきょう]は おもしろいです。",
        "romaji": "Nihongo no benkyou wa omoshiroi desu.",
        "en": "Studying Japanese is interesting.",
        "note": "おもしろい (omoshiroi) means interesting or fun."
    },
    {
        "jp": "[今|いま] [何時|なんじ] ですか。 — [四時半|よじはん] です。",
        "romaji": "Ima nan-ji desu ka? — Yo-ji han desu.",
        "en": "What time is it now? — It is 4:30.",
        "note": "[半|はん] (han) means 'half past' (30 minutes)."
    },
    {
        "jp": "[机|つくえ]の [上|うえ]に [猫|ねこ]が います。",
        "romaji": "Tsukue no ue ni neko ga imasu.",
        "en": "There is a cat on top of the desk.",
        "note": "います (imasu) is used for living things (people/animals)."
    },
    {
        "jp": "[部屋|へや]の [中|なか]に テレビが あります。",
        "romaji": "Heya no naka ni terebi ga arimasu.",
        "en": "There is a TV inside the room.",
        "note": "あります (arimasu) is used for non-living objects."
    },
    {
        "jp": "[一緒|いっしょ]に コーヒーを [飲|の]みませんか。",
        "romaji": "Issho ni koohii o nomimasen ka?",
        "en": "Won't you drink coffee together with me?",
        "note": "～ませんか (masen ka) is a polite invitation ('Would you like to...?')."
    },
    {
        "jp": "ここで [写真|しゃしん]を [撮|と]っても いいですか。",
        "romaji": "Koko de shashin o tottemo ii desu ka?",
        "en": "May I take a photo here?",
        "note": "te-form + もいいですか asks for permission."
    },
    {
        "jp": "[病院|びょういん]へ [行|い]かなければ なりません。",
        "romaji": "Byouin e ikanakereba narimasen.",
        "en": "I must go to the hospital.",
        "note": "～なければなりません expresses obligation ('must / have to')."
    },
    {
        "jp": "[私|わたし]は ピアノを [弾|ひ]くことが できます。",
        "romaji": "Watashi wa piano o hiku koto ga dekimasu.",
        "en": "I can play the piano.",
        "note": "Dictionary verb + ことができます expresses ability ('can do')."
    },
    {
        "jp": "[日本|にほん]へ [行|い]ったことが あります。",
        "romaji": "Nihon e itta koto ga arimasu.",
        "en": "I have been to Japan before.",
        "note": "ta-form + ことがあります expresses past experience."
    },
    {
        "jp": "[雨|あめ]が [降|ふ]っていますから、[傘|かさ]を [持|も]って[行|い]きます。",
        "romaji": "Ame ga futte imasu kara, kasa o motte ikimasu.",
        "en": "Because it is raining, I will take an umbrella.",
        "note": "から (kara) means 'because'; ～ています shows ongoing action."
    },
    {
        "jp": "[昨日|きのう]より [今日|きょう]の ほうが [暑|あつ]いです。",
        "romaji": "Kinou yori kyou no hou ga atsui desu.",
        "en": "Today is hotter than yesterday.",
        "note": "A より B のほうが compares two things ('B is more ... than A')."
    },
    {
        "jp": "[週末|しゅうまつ]は [本|ほん]を [読|よ]んだり、[音楽|おんがく]を [聞|き]いたり します。",
        "romaji": "Shuumatsu wa hon o yondari, ongaku o kiitari shimasu.",
        "en": "On weekends, I do things like reading books and listening to music.",
        "note": "～たり～たりします lists representative actions."
    },
    {
        "jp": "この [部屋|へや]は あまり [広|ひろ]くないです。",
        "romaji": "Kono heya wa amari hirokunai desu.",
        "en": "This room is not very spacious.",
        "note": "あまり + negative verb/adjective means 'not very'."
    },
    {
        "jp": "[昨日|きのう]の テストは [難|むずか]しくなかったです。",
        "romaji": "Kinou no tesuto wa muzukashikunakatta desu.",
        "en": "Yesterday's test was not difficult.",
        "note": "i-adjectives drop い and add くなかったです for past negative."
    },
    {
        "jp": "この [町|まち]は とても [静|しず]かで きれいです。",
        "romaji": "Kono machi wa totemo shizuka de kirei desu.",
        "en": "This town is very quiet and clean.",
        "note": "na-adjectives add で (de) to connect with another adjective."
    },
    {
        "jp": "[今日|きょう]は [日曜日|にちようび]ですから、[銀行|ぎんこう]は [休|やす]みです。",
        "romaji": "Kyou wa nichiyoubi desu kara, ginkou wa yasumi desu.",
        "en": "Because today is Sunday, the bank is closed.",
        "note": "Noun + ですから explains a polite reason."
    },
    {
        "jp": "[私|わたし]は [毎晩|まいばん] [寝|ね]る [前|まえ]に、[本|ほん]を [読|よ]みます。",
        "romaji": "Watashi wa maiban neru mae ni, hon o yomimasu.",
        "en": "Every night before going to bed, I read a book.",
        "note": "Dictionary verb + まえに means 'before doing...'."
    },
    {
        "jp": "[仕事|しごと]が [終|お]わった [後|あと]で、[友達|ともだち]と ごはんを [食|た]べます。",
        "romaji": "Shigoto ga owatta ato de, tomodachi to gohan o tabemasu.",
        "en": "After work finishes, I will eat a meal with my friend.",
        "note": "ta-form verb + あとで means 'after doing...'."
    },
    {
        "jp": "ここで たばこを [吸|す]っては いけません。",
        "romaji": "Koko de tabako o sutte wa ikemasen.",
        "en": "You must not smoke here.",
        "note": "te-form + はいけません expresses prohibition ('must not')."
    },
    {
        "jp": "[明日|あした]は [休|やす]みですから、[早|はや]く [起|お]きなくても いいです。",
        "romaji": "Ashita wa yasumi desu kara, hayaku okinakutemo ii desu.",
        "en": "Because tomorrow is a holiday, you don't have to wake up early.",
        "note": "nai-form (drop い) + くてもいいです means 'don't have to'."
    },
    {
        "jp": "[荷物|にもつ]を [持|も]ちましょうか。 — ありがとうございます。",
        "romaji": "Nimotsu o mochimashou ka? — Arigatou gozaimasu.",
        "en": "Shall I carry your luggage? — Thank you very much.",
        "note": "～ましょうか (mashou ka) is used to offer help."
    },
    {
        "jp": "すみませんが、もう [一度|いちど] ゆっくり [言|い]って ください。",
        "romaji": "Sumimasen ga, mou ichido yukkuri itte kudasai.",
        "en": "Excuse me, please say that slowly one more time.",
        "note": "te-form + ください is a polite request ('Please do...')."
    },
    {
        "jp": "[私|わたし]の [誕生日|たんじょうび]は [十月|じゅうがつ] [二十日|はつか] です。",
        "romaji": "Watashi no tanjoubi wa juu-gatsu hatsuka desu.",
        "en": "My birthday is October 20th.",
        "note": "[二十日|はつか] (hatsuka) is the special reading for the 20th day of the month."
    },
    {
        "jp": "[駅|えき]から [家|うち]まで [歩|ある]いて [十五分|じゅうごふん] かかります。",
        "romaji": "Eki kara uchi made aruite juu-go-fun kakarimasu.",
        "en": "It takes 15 minutes on foot from the station to my house.",
        "note": "かかります (kakarimasu) means 'it takes (time/money)'."
    },
    {
        "jp": "[父|ちち]は [会社員|かいしゃいん]で、[母|はは]は [先生|せんせい]です。",
        "romaji": "Chichi wa kaishain de, haha wa sensei desu.",
        "en": "My father is a company employee, and my mother is a teacher.",
        "note": "Nouns use で (de) to connect two clauses."
    },
    {
        "jp": "[日本|にほん]の [料理|りょうり]の [中|なか]で、[何|なに]が [一番|いちばん] [好|す]きですか。",
        "romaji": "Nihon no ryouri no naka de, nani ga ichiban suki desu ka?",
        "en": "Among Japanese foods, what do you like the most?",
        "note": "～のなかで ... いちばん asks for the #1 choice in a group."
    },
    {
        "jp": "[新|あたら]しい パソコンが ほしいです。",
        "romaji": "Atarashii pasokon ga hoshii desu.",
        "en": "I want a new personal computer.",
        "note": "Object + がほしいです expresses wanting a thing."
    },
    {
        "jp": "[夏休|なつやす]みに [沖縄|おきなわ]へ [行|い]きたいです。",
        "romaji": "Natsuyasumi ni Okinawa e ikitai desu.",
        "en": "I want to go to Okinawa during summer vacation.",
        "note": "Verb stem + たいです expresses wanting to do an action."
    },
    {
        "jp": "その [角|かど]を [右|みぎ]へ [曲|ま]がると、[郵便局|ゆうびんきょく]が あります。",
        "romaji": "Sono kado o migi e magaru to, yuubinkyoku ga arimasu.",
        "en": "When you turn right at that corner, there is a post office.",
        "note": "Dictionary verb + と shows an automatic result ('If/When you do X, Y happens')."
    },
    {
        "jp": "[今日|きょう]は [風|かぜ]が [強|つよ]いですから、[窓|まど]を [閉|し]めてください。",
        "romaji": "Kyou wa kaze ga tsuyoi desu kara, mado o shimete kudasai.",
        "en": "Because the wind is strong today, please close the window.",
        "note": "[閉|し]める (shimeru) = to close; [開|あ]ける (akeru) = to open."
    },
    {
        "jp": "[山田|やまだ]さんは めがねを かけて います。",
        "romaji": "Yamada-san wa megane o kakete imasu.",
        "en": "Mr./Ms. Yamada is wearing glasses.",
        "note": "めがねをかける is the set phrase for wearing glasses."
    },
    {
        "jp": "[来年|らいねん]の [三月|さんがつ]に [大学|だいがく]を [卒業|そつぎょう] します。",
        "romaji": "Rainen no sangatsu ni daigaku o sotsugyou shimasu.",
        "en": "I will graduate from university in March next year.",
        "note": "[来年|らいねん] (rainen) = next year; [卒業|そつぎょう]します = graduate."
    }
]

N5_DIALOGUES = [
    {
        "title": "Dialogue 1: At a Restaurant (レストランで)",
        "lines": [
            "[店員|てんいん] (Staff): いらっしゃいませ。[何名様|なんめいさま] ですか。",
            "[客|きゃく] (Guest): [二人|ふたり] です。",
            "[店員|てんいん] (Staff): こちらへ どうぞ。ご[注文|ちゅうもん]は？",
            "[客|きゃく] (Guest): カレーを [二|ふた]つと、お[水|みず]を ください。"
        ],
        "romaji": "Irasshaimase. Nan-mei-sama desu ka? / Futari desu. / Kochira e douzo. Go-chuumon wa? / Karee o futatsu to, o-mizu o kudasai.",
        "en": "Staff: Welcome. How many people? | Guest: Two people. | Staff: This way please. Your order? | Guest: Two curries and water, please.",
        "question": "Question: What did the guest order? -> Answer: 2 curries and water."
    },
    {
        "title": "Dialogue 2: Buying a Train Ticket ([駅|えき]で)",
        "lines": [
            "[男|おとこ] (Man): すみません、[新宿|しんじゅく]まで いくら ですか。",
            "[駅員|えきいん] (Station Staff): [二百円|にひゃくえん] です。",
            "[男|おとこ] (Man): どの [電車|でんしゃ]に [乗|の]りますか。",
            "[駅員|えきいん] (Station Staff): [三番線|さんばんせん]の [電車|でんしゃ]に [乗|の]ってください。"
        ],
        "romaji": "Sumimasen, Shinjuku made ikura desu ka? / Ni-hyaku-en desu. / Dono densha ni norimasu ka? / San-ban-sen no densha ni notte kudasai.",
        "en": "Man: Excuse me, how much to Shinjuku? | Staff: 200 yen. | Man: Which train do I take? | Staff: Please take the train on Platform 3.",
        "question": "Question: Which platform should the man go to? -> Answer: Platform 3 (3ばんせん)."
    },
    {
        "title": "Dialogue 3: Weekend Plans ([週末|しゅうまつ]の [予定|よてい])",
        "lines": [
            "[女|おんな] (Woman): [田中|たなか]さん、[日曜日|にちようび]に [一緒|いっしょ]に [映画|えいが]を [見|み]ませんか。",
            "[男|おとこ] (Man): いいですね。[何時|なんじ]に [会|あ]いますか。",
            "[女|おんな] (Woman): [午後|ごご] [二時|にじ]に [駅|えき]の [前|まえ]で [会|あ]いましょう。",
            "[男|おとこ] (Man): わかりました。じゃ、また [日曜日|にちようび]に。"
        ],
        "romaji": "Tanaka-san, nichiyoubi ni issho ni eiga o mimasen ka? / Ii desu ne. Nan-ji ni aimasu ka? / Gogo ni-ji ni eki no mae de aimashou. / Wakarimashita. Ja, mata nichiyoubi ni.",
        "en": "Woman: Tanaka-san, won't you watch a movie together on Sunday? | Man: Sounds good! What time shall we meet? | Woman: Let's meet in front of the station at 2 PM. | Man: Understood. See you Sunday!",
        "question": "Question: Where and when will they meet? -> Answer: In front of the station at 2:00 PM."
    },
    {
        "title": "Dialogue 4: Shopping for Clothes (デパートで)",
        "lines": [
            "[客|きゃく] (Customer): この [白|しろ]い シャツを [見|み]せて ください。",
            "[店員|てんいん] (Clerk): はい、どうぞ。",
            "[客|きゃく] (Customer): ちょっと [大|おお]きいですね。もっと [小|ちい]さいのは ありますか。",
            "[店員|てんいん] (Clerk): はい、こちらが Mサイズ です。"
        ],
        "romaji": "Kono shiroi shatsu o misete kudasai. / Hai, douzo. / Chotto ookii desu ne. Motto chiisai no wa arimasu ka? / Hai, kochira ga M-saizu desu.",
        "en": "Customer: Please show me this white shirt. | Clerk: Here you go. | Customer: It's a bit big. Do you have a smaller one? | Clerk: Yes, here is size M.",
        "question": "Question: Why didn't the customer want the first shirt? -> Answer: Because it was too big (おおきい)."
    },
    {
        "title": "Dialogue 5: Asking About a Hobby ([趣味|しゅみ])",
        "lines": [
            "[女|おんな] (Woman): リーさんの [趣味|しゅみ]は [何|なん]ですか。",
            "[男|おとこ] (Man): [写真|しゃしん]を [撮|と]ることです。[毎週|まいしゅう] [山|やま]へ [行|い]きます。",
            "[女|おんな] (Woman): すごいですね。どんな [写真|しゃしん]を [撮|と]りますか。",
            "[男|おとこ] (Man): [花|はな]や [鳥|とり]の [写真|しゃしん]を [撮|と]ります。"
        ],
        "romaji": "Rii-san no shumi wa nan desu ka? / Shashin o toru koto desu. Maishuu yama e ikimasu. / Sugoi desu ne. Donna shashin o torimasu ka? / Hana ya tori no shashin o torimasu.",
        "en": "Woman: What is your hobby, Lee? | Man: Taking photos. Every week I go to the mountains. | Woman: That's great! What kind of photos do you take? | Man: I take photos of flowers and birds.",
        "question": "Question: Where does Lee go every week? -> Answer: To the mountains (やま)."
    },
    {
        "title": "Dialogue 6: Feeling Sick ([病院|びょういん]で)",
        "lines": [
            "[医者|いしゃ] (Doctor): [今日|きょう]は どう しましたか。",
            "[患者|かんじゃ] (Patient): [昨日|きのう]の [夜|よる]から [頭|あたま]が [痛|いた]くて、[熱|ねつ]が あります。",
            "[医者|いしゃ] (Doctor): そうですか。この [薬|くすり]を [飲|の]んで、[今日|きょう]は ゆっくり [休|やす]んで ください。",
            "[患者|かんじゃ] (Patient): ありがとうございました。"
        ],
        "romaji": "Kyou wa dou shimashita ka? / Kinou no yoru kara atama ga itakute, netsu ga arimasu. / Sou desu ka. Kono kusuri o nonde, kyou wa yukkuri yasunde kudasai. / Arigatou gozaimashita.",
        "en": "Doctor: What's wrong today? | Patient: Since last night I have a headache and a fever. | Doctor: I see. Please take this medicine and rest well today. | Patient: Thank you very much.",
        "question": "Question: What symptoms does the patient have? -> Answer: Headache (あたまがいたい) and fever (ねつ)."
    },
    {
        "title": "Dialogue 7: Asking for Directions ([道|みち]を [聞|き]く)",
        "lines": [
            "[男|おとこ] (Man): すみません、[図書館|としょかん]は どこ ですか。",
            "[女|おんな] (Woman): この [道|みち]を まっすぐ [行|い]って、[二|ふた]つめの [信号|しんごう]を [左|ひだり]へ [曲|ま]がってください。",
            "[男|おとこ] (Man): [二|ふた]つめの [信号|しんごう]ですね。",
            "[女|おんな] (Woman): はい。[右側|みぎがわ]に [大|おお]きい [建物|たてもの]が あります。それが [図書館|としょかん]です。"
        ],
        "romaji": "Sumimasen, toshokan wa doko desu ka? / Kono michi o massugu itte, futatsu-me no shingou o hidari e magatte kudasai. / Futatsu-me no shingou desu ne. / Hai. Migigawa ni ookii tatemono ga arimasu. Sore ga toshokan desu.",
        "en": "Man: Excuse me, where is the library? | Woman: Go straight down this road and turn left at the second traffic light. | Man: The second traffic light, right? | Woman: Yes. There is a big building on the right side. That is the library.",
        "question": "Question: Where should the man turn left? -> Answer: At the second traffic light (ふたつめの しんごう)."
    },
    {
        "title": "Dialogue 8: At the Post Office ([郵便局|ゆうびんきょく]で)",
        "lines": [
            "[客|きゃく] (Customer): この [手紙|てがみ]を アメリカまで [送|おく]りたいんですが。",
            "[局員|きょくいん] (Clerk): [封筒|ふうとう]ですか、はがきですか。",
            "[客|きゃく] (Customer): [封筒|ふうとう]です。いくら かかりますか。",
            "[局員|きょくいん] (Clerk): [百十円|ひゃくじゅうえん] です。[切手|きって]を ここに はってください。"
        ],
        "romaji": "Kono tegami o Amerika made okuritai n desu ga. / Fuutou desu ka, hagaki desu ka? / Fuutou desu. Ikura kakarimasu ka? / Hyaku-juu-en desu. Kitte o koko ni hatte kudasai.",
        "en": "Customer: I'd like to send this letter to America. | Clerk: Is it an envelope or a postcard? | Customer: An envelope. How much does it cost? | Clerk: 110 yen. Please stick the stamp here.",
        "question": "Question: How much does sending the envelope cost? -> Answer: 110 yen (110えん)."
    },
    {
        "title": "Dialogue 9: At the Library ([図書館|としょかん]で)",
        "lines": [
            "[学生|がくせい] (Student): すみません、この [本|ほん]を [借|か]りたいです。",
            "[係員|かかりいん] (Librarian): はい、[図書館|としょかん]の カードを [見|み]せて ください。",
            "[学生|がくせい] (Student): はい、どうぞ。いつまでに [返|かえ]しますか。",
            "[係員|かかりいん] (Librarian): [二週間|にしゅうかん] [以内|いない]に [返|かえ]して ください。"
        ],
        "romaji": "Sumimasen, kono hon o karitai desu. / Hai, toshokan no kaado o misete kudasai. / Hai, douzo. Itsu made ni kaeshimasu ka? / Ni-shuukan inai ni kaeshite kudasai.",
        "en": "Student: Excuse me, I want to borrow this book. | Librarian: Yes, please show your library card. | Student: Here you go. By when do I return it? | Librarian: Please return it within two weeks.",
        "question": "Question: How long can the student keep the book? -> Answer: Two weeks (にしゅうかん)."
    },
    {
        "title": "Dialogue 10: Phone Call at the Office ([電話|でんわ]で)",
        "lines": [
            "[男|おとこ] (Man): もしもし、[佐藤|さとう]さんは いらっしゃいますか。",
            "[女|おんな] (Woman): すみません、[佐藤|さとう]は [今|いま] [出|で]かけて います。",
            "[男|おとこ] (Man): そうですか。[何時|なんじ]ごろ [戻|もど]りますか。",
            "[女|おんな] (Woman): [三時|さんじ]ごろ [戻|もど]ると [思|おも]います。"
        ],
        "romaji": "Moshi moshi, Satou-san wa irasshaimasu ka? / Sumimasen, Satou wa ima dekakete imasu. / Sou desu ka. Nan-ji goro modorimasu ka? / San-ji goro modoru to omoimasu.",
        "en": "Man: Hello, is Mr. Satou there? | Woman: Sorry, Satou is out right now. | Man: I see. Around what time will he return? | Woman: I think he will return around 3 o'clock.",
        "question": "Question: When will Mr. Satou come back? -> Answer: Around 3:00 (さんじごろ)."
    },
    {
        "title": "Dialogue 11: Hotel Check-in (ホテルで)",
        "lines": [
            "[客|きゃく] (Guest): [予約|よやく]した スミス です。",
            "フロント (Front Desk): スミスさまですね。[一泊|いっぱく] ですね。",
            "[客|きゃく] (Guest): はい。[朝|あさ]ごはんは [何時|なんじ]から ですか。",
            "フロント (Front Desk): [七時|しちじ]から [九時|くじ]まで [一階|いっかい]の レストランで どうぞ。"
        ],
        "romaji": "Yoyaku shita Sumisu desu. / Sumisu-sama desu ne. Ippaku desu ne. / Hai. Asagohan wa nan-ji kara desu ka? / Shichi-ji kara ku-ji made ikkai no resutoran de douzo.",
        "en": "Guest: I'm Smith, I have a reservation. | Front Desk: Mr. Smith, one night, right? | Guest: Yes. From what time is breakfast? | Front Desk: From 7:00 to 9:00 at the 1st-floor restaurant, please.",
        "question": "Question: Where and when is breakfast served? -> Answer: 1st floor restaurant, 7:00 to 9:00."
    },
    {
        "title": "Dialogue 12: Talking About Weather ([天気|てんき])",
        "lines": [
            "[女|おんな] (Woman): [今日|きょう]は いい [天気|てんき]ですね。とても [暖|あたた]かいです。",
            "[男|おとこ] (Man): そうですね。でも、[天気予報|てんきよほう]に よると、[夜|よる]は [雨|あめ]が [降|ふ]るそうです。",
            "[女|おんな] (Woman): えっ、[本当|ほんとう]ですか。[傘|かさ]を [持|も]って [来|き]て よかったです。"
        ],
        "romaji": "Kyou wa ii tenki desu ne. Totemo atatakai desu. / Sou desu ne. Demo, tenkiyohou ni yoru to, yoru wa ame ga furu sou desu. / Ee, hontou desu ka. Kasa o motte kite yokatta desu.",
        "en": "Woman: Nice weather today, isn't it? It's very warm. | Man: Yes, it is. However, according to the weather forecast, it will rain tonight. | Woman: Oh really? I'm glad I brought my umbrella.",
        "question": "Question: What will the weather be like tonight? -> Answer: It will rain (あめが ふる)."
    }
]

N5_CONTEXT_PAIRS = [
    {
        "target": "一日",
        "sentence_a": "[今日|きょう]は [四月|しがつ][一日|ついたち] です。",
        "en_a": "Today is April 1st.",
        "reading_a": "ついたち (tsuitachi — 1st day of the month)",
        "sentence_b": "[一日|いちにち]だけ [休|やす]みます。",
        "en_b": "I will take just one day off.",
        "reading_b": "いちにち (ichinichi — duration of one full day)",
        "tip": "Dates of the month use special readings (ついたち), while counting days uses いちにち."
    },
    {
        "target": "何人",
        "sentence_a": "[教室|きょうしつ]に [学生|がくせい]が [何人|なんにん] いますか。",
        "en_a": "How many students are in the classroom?",
        "reading_a": "なんにん (nan-nin — how many people)",
        "sentence_b": "ミラーさんは [何人|なにじん] ですか。 — アメリカ[人|じん]です。",
        "en_b": "What nationality is Mr. Miller? — He is American.",
        "reading_b": "なにじん (nani-jin — what nationality)",
        "tip": "Counting people reads なんにん; asking nationality reads なにじん."
    },
    {
        "target": "大人",
        "sentence_a": "[大人|おとな] [二人|ふたり]と [子供|こども] [一人|ひとり] です。",
        "en_a": "Two adults and one child.",
        "reading_a": "おとな (otona — adult)",
        "sentence_b": "この [町|まち]は [人|ひと]が [多|おお]くて、[大変|たいへん]です。",
        "en_b": "This town has many people, so it's tough.",
        "reading_b": "ひと (hito — person/people)",
        "tip": "大人 is a special irregular reading: おとな (adult)."
    },
    {
        "target": "今日",
        "sentence_a": "[今日|きょう]は [日曜日|にちようび] です。",
        "en_a": "Today is Sunday.",
        "reading_a": "きょう (kyou — today)",
        "sentence_b": "[今月|こんげつ]の [十日|とおか]に [会|あ]います。",
        "en_b": "We will meet on the 10th of this month.",
        "reading_b": "こんげつ (kongetsu — this month)",
        "tip": "今 reads きょう in 今日 (today), but こん in 今月 (this month) and 今週 (this week)."
    },
    {
        "target": "明日",
        "sentence_a": "[明日|あした] [東京|とうきょう]へ [行|い]きます。",
        "en_a": "Tomorrow I will go to Tokyo.",
        "reading_a": "あした (ashita — tomorrow)",
        "sentence_b": "この [部屋|へや]は [明|あか]るくて きれいです。",
        "en_b": "This room is bright and clean.",
        "reading_b": "あかるい (akarui — bright)",
        "tip": "明 + 日 together reads あした (tomorrow); 明 + るい reads あかるい (bright)."
    },
    {
        "target": "下手 / 上手",
        "sentence_a": "[私|わたし]は ギターが [下手|へた] です。",
        "en_a": "I am bad at playing the guitar.",
        "reading_a": "へた (heta — unskillful / bad at)",
        "sentence_b": "[田中|たなか]さんは [料理|りょうり]が [上手|じょうず] です。",
        "en_b": "Mr. Tanaka is good at cooking.",
        "reading_b": "じょうず (jouzu — skillful / good at)",
        "tip": "下手 reads へた (bad at), while 上手 reads じょうず (good at)—neither uses うえ or した!"
    },
    {
        "target": "生",
        "sentence_a": "[私|わたし]は [大学|だいがく]の [学生|がくせい] です。",
        "en_a": "I am a university student.",
        "reading_a": "がくせい (gakusei — student)",
        "sentence_b": "[山田|やまだ]さんは [日本語|にほんご]の [先生|せんせい] です。",
        "en_b": "Mr. Yamada is a Japanese teacher.",
        "reading_b": "せんせい (sensei — teacher)",
        "tip": "In both 学生 and 先生, the kanji 生 reads せい (sei)."
    },
    {
        "target": "行",
        "sentence_a": "[毎日|まいにち] [学校|がっこう]へ [行|い]きます。",
        "en_a": "I go to school every day.",
        "reading_a": "いきます (ikimasu — to go)",
        "sentence_b": "[駅|えき]の [前|まえ]に [銀行|ぎんこう]が あります。",
        "en_b": "There is a bank in front of the station.",
        "reading_b": "ぎんこう (ginkou — bank)",
        "tip": "行 reads い when used as the verb 'to go', but こう in 銀行 (bank) and 旅行 (travel)."
    }
]

N5_PASSAGES = [
    {
        "title": "Passage 1: My Daily Routine (マイニチの せいかつ)",
        "lines": [
            "[私|わたし]は [毎日|まいにち] [六時半|ろくじはん]に [起|お]きます。",
            "[朝|あさ]ごはんは いつも パンと たまごです。コーヒーは [飲|の]みません。",
            "[八時|はちじ]に [家|いえ]を [出|で]て、[電車|でんしゃ]で [大学|だいがく]へ [行|い]きます。",
            "[午後|ごご]は [図書館|としょかん]で [二時間|にじかん]ぐらい [日本語|にほんご]を [勉強|べんきょう]します。"
        ],
        "en": "Every day I wake up at 6:30. For breakfast I always have bread and eggs. I don't drink coffee. I leave home at 8:00 and go to university by train. In the afternoon, I study Japanese for about two hours at the library.",
        "questions": [
            {
                "q": "What does the writer eat and drink in the morning?",
                "options": ["Bread, eggs, and coffee", "Bread and eggs (no coffee)", "Rice and green tea", "Only coffee"],
                "answer": "Bread and eggs (no coffee)",
                "explain": "The passage says 'パンと たまごです。コーヒーは 飲みません' (no coffee)."
            },
            {
                "q": "Where does the writer study in the afternoon?",
                "options": ["At home", "At the station", "At the library", "At a coffee shop"],
                "answer": "At the library",
                "explain": "The last sentence states '午後は 図書館で ... 勉強します' (studies at the library)."
            }
        ]
    },
    {
        "title": "Passage 2: A Note from Yamada (やまださんからの メモ)",
        "lines": [
            "アンナさんへ",
            "[今日|きょう]は [午後|ごご]から [友達|ともだち]と [映画|えいが]を [見|み]に [行|い]きます。",
            "[晩|ばん]ごはんは [外|そと]で [食|た]べますから、つくらないで ください。",
            "[机|つくえ]の [上|うえ]に お[菓子|かし]が ありますから、[好|す]きなだけ [食|た]べて ください。",
            "[九時|くじ]ごろ [家|いえ]へ [帰|かえ]ります。　　　やまだ"
        ],
        "en": "To Anna: Today in the afternoon I am going out to see a movie with a friend. Since I will eat dinner outside, please don't make it. There are snacks on the desk, so please eat as much as you like. I will return home around 9 o'clock. — Yamada",
        "questions": [
            {
                "q": "Why doesn't Anna need to cook dinner?",
                "options": ["Yamada isn't hungry", "Yamada will eat dinner outside", "Yamada already ate dinner", "They are eating snacks for dinner"],
                "answer": "Yamada will eat dinner outside",
                "explain": "'晩ごはんは 外で 食べますから、つくらないで ください' — eating outside!"
            },
            {
                "q": "Where are the snacks?",
                "options": ["Inside the refrigerator", "In the kitchen", "On the desk", "In Anna's bag"],
                "answer": "On the desk",
                "explain": "'机の 上に お菓子が あります' = On top of the desk."
            }
        ]
    },
    {
        "title": "Passage 3: Store Sign — Bakery Hours (パンやの おしらせ)",
        "lines": [
            "「さくらパン」へ ようこそ！",
            "[あさ] [七時|しちじ]から [よる] [八時|はちじ]まで [開|あ]いて います。",
            "[毎週|まいしゅう] [水曜日|すいようび]は お[休|やす]み です。",
            "[金曜日|きんようび]は ケーキが [百円|ひゃくえん] [安|やす]く なります！"
        ],
        "en": "Welcome to Sakura Bakery! We are open from 7:00 AM until 8:00 PM. Every Wednesday is closed. On Fridays, cakes are 100 yen cheaper!",
        "questions": [
            {
                "q": "Which day of the week is the bakery closed?",
                "options": ["Monday", "Wednesday", "Friday", "Sunday"],
                "answer": "Wednesday",
                "explain": "'毎週 水曜日は お休み です' — closed every Wednesday."
            },
            {
                "q": "What happens on Fridays?",
                "options": ["The shop opens at 8 AM", "Bread is free", "Cakes are 100 yen cheaper", "The shop closes early"],
                "answer": "Cakes are 100 yen cheaper",
                "explain": "'金曜日は ケーキが 百円 安く なります' — cakes become 100 yen cheaper."
            }
        ]
    },
    {
        "title": "Passage 4: Last Weekend's Trip (せんしゅうの りょこう)",
        "lines": [
            "[先週|せんしゅう]の [土曜日|どようび]、[家族|かぞく]と [車|くるま]で [海|うみ]へ [行|い]きました。",
            "[天気|てんき]が とても よくて、あまり [暑|あつ]くなかったです。",
            "[海|うみ]で [泳|およ]いだり、おいしい [魚|さかな]を [食|た]べたり しました。",
            "[写真|しゃしん]も たくさん [撮|と]りました。とても [楽|たの]しかったです。"
        ],
        "en": "Last Saturday, I went to the sea by car with my family. The weather was very nice and it wasn't very hot. At the sea, we did things like swimming and eating delicious fish. We also took lots of photos. It was very fun.",
        "questions": [
            {
                "q": "How did the family travel to the sea?",
                "options": ["By train", "By bus", "By car", "On foot"],
                "answer": "By car",
                "explain": "'家族と 車で 海へ 行きました' — by car (車で)."
            },
            {
                "q": "How was the weather?",
                "options": ["Rainy and cold", "Nice and not very hot", "Very hot and windy", "Cloudy"],
                "answer": "Nice and not very hot",
                "explain": "'天気が とても よくて、あまり 暑くなかったです' — nice and not very hot."
            }
        ]
    },
    {
        "title": "Passage 5: Email About Meeting Time (メールの れんらく)",
        "lines": [
            "[佐藤|さとう]さん、おはようございます。",
            "[今日|きょう]の [午後|ごご] [二時|にじ]に [会|あ]う [約束|やくそく] でしたが、",
            "[電車|でんしゃ]が [遅|おく]れて いますから、[三十分|さんじゅっぷん] [遅|おそ]く なります。",
            "[二時半|にじはん]に [駅|えき]の [東口|ひがしぐち]で [会|あ]いましょう。すみません。"
        ],
        "en": "Good morning, Satou-san. We had an appointment to meet today at 2:00 PM, but because the train is delayed, I will be 30 minutes late. Let's meet at the station's East Exit at 2:30. Sorry.",
        "questions": [
            {
                "q": "Why will the sender be late?",
                "options": ["Overslept", "Train is delayed", "Forgot the time", "Lost their ticket"],
                "answer": "Train is delayed",
                "explain": "'電車が 遅れて いますから' = Because the train is delayed."
            },
            {
                "q": "When and where will they actually meet?",
                "options": ["2:00 at West Exit", "2:30 at East Exit", "3:00 at East Exit", "2:30 inside the train"],
                "answer": "2:30 at East Exit",
                "explain": "'二時半に 駅の 東口で 会いましょう' = 2:30 at the East Exit."
            }
        ]
    },
    {
        "title": "Passage 6: My New Apartment (あたらしい アパート)",
        "lines": [
            "[先月|せんげつ]、[新|あたら]しい アパートに [引|ひ]っ[越|こ]しました。",
            "[駅|えき]から [歩|ある]いて [五分|ごふん] ですから、とても [便利|べんり]です。",
            "[部屋|へや]は あまり [広|ひろ]くないですが、[明|あか]るくて [静|しず]かです。",
            "[近|ちか]くに [大|おお]きい スーパーと [病院|びょういん]も あります。"
        ],
        "en": "Last month, I moved to a new apartment. Since it is 5 minutes on foot from the station, it is very convenient. The room isn't very big, but it is bright and quiet. Nearby there is also a big supermarket and a hospital.",
        "questions": [
            {
                "q": "What is true about the apartment room?",
                "options": ["Big and noisy", "Not very big, but bright and quiet", "Far from the station", "Dark and inconvenient"],
                "answer": "Not very big, but bright and quiet",
                "explain": "'部屋は あまり 広くないですが、明るくて 静かです'."
            },
            {
                "q": "How long does it take to walk from the station?",
                "options": ["5 minutes", "10 minutes", "15 minutes", "20 minutes"],
                "answer": "5 minutes",
                "explain": "'駅から 歩いて 五分 です' = 5 minutes on foot."
            }
        ]
    }
]
