# n5_content.py
# Complete JLPT N5 Kanji (110 Essential Kanji) & Core N5 Vocabulary Database

N5_KANJI_STAGES = [
    {
        "id": 0, "title": "Kanji 1: Numbers & Time (22 Kanji)",
        "items": [
            {"kanji": "一", "romaji": "ichi / hito", "meaning": "one", "hint": "One horizontal stroke."},
            {"kanji": "二", "romaji": "ni / futa", "meaning": "two", "hint": "Two horizontal strokes."},
            {"kanji": "三", "romaji": "san / mit", "meaning": "three", "hint": "Three horizontal strokes."},
            {"kanji": "四", "romaji": "yon / shi", "meaning": "four", "hint": "A box with four corners inside."},
            {"kanji": "五", "romaji": "go / itsu", "meaning": "five", "hint": "Looks like a stylized number 5."},
            {"kanji": "六", "romaji": "roku / mut", "meaning": "six", "hint": "A person standing with arms/legs out (6 points)."},
            {"kanji": "七", "romaji": "nana / shichi", "meaning": "seven", "hint": "An upside-down number 7."},
            {"kanji": "八", "romaji": "hachi / yat", "meaning": "eight", "hint": "Two lines spreading apart like an umbrella."},
            {"kanji": "九", "romaji": "kyuu / kokono", "meaning": "nine", "hint": "Looks like a bent arm flexing."},
            {"kanji": "十", "romaji": "juu / too", "meaning": "ten", "hint": "A cross representing 10 fingers."},
            {"kanji": "百", "romaji": "hyaku", "meaning": "hundred", "hint": "One (一) over white (白) = 100."},
            {"kanji": "千", "romaji": "sen", "meaning": "thousand", "hint": "A slash on top of ten (十) = 1,000."},
            {"kanji": "万", "romaji": "man", "meaning": "ten thousand", "hint": "Looks like a walking person carrying 10,000."},
            {"kanji": "円", "romaji": "en", "meaning": "yen / circle", "hint": "A coin gate representing Japanese Yen."},
            {"kanji": "日", "romaji": "nichi / hi", "meaning": "day / sun", "hint": "A window frame with the sun inside."},
            {"kanji": "月", "romaji": "getsu / tsuki", "meaning": "month / moon", "hint": "A crescent moon with clouds across it."},
            {"kanji": "年", "romaji": "nen / toshi", "meaning": "year", "hint": "A plant growing over a full year."},
            {"kanji": "時", "romaji": "ji / toki", "meaning": "time / hour", "hint": "Sun (日) + temple (寺) bell ringing the hour."},
            {"kanji": "分", "romaji": "fun / wa", "meaning": "minute / divide", "hint": "A sword (刀) cutting eight (八) into minutes."},
            {"kanji": "半", "romaji": "han", "meaning": "half", "hint": "A line cutting a shape cleanly in half."},
            {"kanji": "今", "romaji": "ima / kon", "meaning": "now", "hint": "A roof pointing right at the present moment."},
            {"kanji": "何", "romaji": "nani / nan", "meaning": "what", "hint": "Person (亻) asking 'What can be carried?'"}
        ]
    },
    {
        "id": 1, "title": "Kanji 2: Nature, Elements & Seasons (22 Kanji)",
        "items": [
            {"kanji": "火", "romaji": "ka / hi", "meaning": "fire", "hint": "A campfire with sparks flying off both sides."},
            {"kanji": "水", "romaji": "sui / mizu", "meaning": "water", "hint": "A splashing stream of water."},
            {"kanji": "木", "romaji": "moku / ki", "meaning": "tree / wood", "hint": "A tree trunk with branches and roots."},
            {"kanji": "金", "romaji": "kin / kane", "meaning": "gold / money", "hint": "Gold nuggets buried under a mountain roof."},
            {"kanji": "土", "romaji": "do / tsuchi", "meaning": "earth / soil", "hint": "A cross planted firmly in the ground."},
            {"kanji": "山", "romaji": "san / yama", "meaning": "mountain", "hint": "Three mountain peaks rising up."},
            {"kanji": "川", "romaji": "kawa / gawa", "meaning": "river", "hint": "Three flowing streams of a river."},
            {"kanji": "田", "romaji": "ta / da", "meaning": "rice field", "hint": "Aerial view of a divided rice paddy."},
            {"kanji": "天", "romaji": "ten / ame", "meaning": "heaven / sky", "hint": "Above a big (大) person is the sky."},
            {"kanji": "気", "romaji": "ki", "meaning": "spirit / air", "hint": "Steam rising from boiling rice."},
            {"kanji": "雨", "romaji": "ame", "meaning": "rain", "hint": "Raindrops falling inside a window."},
            {"kanji": "花", "romaji": "hana / ka", "meaning": "flower", "hint": "Grass radical on top of a blooming shape."},
            {"kanji": "空", "romaji": "sora / kuu", "meaning": "sky / empty", "hint": "A wide open cave above the earth."},
            {"kanji": "電", "romaji": "den", "meaning": "electricity", "hint": "Rain (雨) clouds shooting lightning."},
            {"kanji": "車", "romaji": "kuruma / sha", "meaning": "car / vehicle", "hint": "Top-down view of a cart with two wheels."},
            {"kanji": "春", "romaji": "haru / shun", "meaning": "spring", "hint": "Three people enjoying the sun (日) in spring."},
            {"kanji": "夏", "romaji": "natsu / ka", "meaning": "summer", "hint": "A person walking slowly in the summer heat."},
            {"kanji": "秋", "romaji": "aki / shuu", "meaning": "autumn", "hint": "Grain (禾) + fire (火) = autumn harvest."},
            {"kanji": "冬", "romaji": "fuyu / tou", "meaning": "winter", "hint": "Two drops of ice freezing in winter."},
            {"kanji": "風", "romaji": "kaze / fuu", "meaning": "wind", "hint": "A sail catching the blowing wind."},
            {"kanji": "海", "romaji": "umi / kai", "meaning": "sea / ocean", "hint": "Water (氵) + every (毎) drop makes the ocean."},
            {"kanji": "魚", "romaji": "sakana / gyo", "meaning": "fish", "hint": "Head, scales, and tail of a swimming fish."}
        ]
    },
    {
        "id": 2, "title": "Kanji 3: People, Directions & Colors (22 Kanji)",
        "items": [
            {"kanji": "人", "romaji": "jin / hito", "meaning": "person", "hint": "A person walking on two legs."},
            {"kanji": "男", "romaji": "otoko / dan", "meaning": "man", "hint": "Strength (力) working in the rice field (田)."},
            {"kanji": "女", "romaji": "onna / jo", "meaning": "woman", "hint": "A graceful kneeling figure."},
            {"kanji": "子", "romaji": "ko / shi", "meaning": "child", "hint": "A baby wrapped with outstretched arms."},
            {"kanji": "父", "romaji": "chichi / fu", "meaning": "father", "hint": "Crossed axes held by a father."},
            {"kanji": "母", "romaji": "haha / bo", "meaning": "mother", "hint": "A caring mother embracing."},
            {"kanji": "友", "romaji": "tomo / yuu", "meaning": "friend", "hint": "Two hands reaching out together."},
            {"kanji": "目", "romaji": "me / moku", "meaning": "eye", "hint": "An eye turned vertically with iris inside."},
            {"kanji": "耳", "romaji": "mimi / ji", "meaning": "ear", "hint": "Shape of a human ear."},
            {"kanji": "口", "romaji": "kuchi / kou", "meaning": "mouth", "hint": "An open square mouth."},
            {"kanji": "手", "romaji": "te / shu", "meaning": "hand", "hint": "Fingers spreading from a palm."},
            {"kanji": "足", "romaji": "ashi / soku", "meaning": "foot / leg", "hint": "A kneecap over a walking foot."},
            {"kanji": "上", "romaji": "ue / jou", "meaning": "up / above", "hint": "A stem pointing UP above the ground line."},
            {"kanji": "下", "romaji": "shita / ka", "meaning": "down / below", "hint": "A root pointing DOWN below the ground line."},
            {"kanji": "中", "romaji": "naka / chuu", "meaning": "inside / middle", "hint": "A line piercing right through the middle of a box."},
            {"kanji": "外", "romaji": "soto / gai", "meaning": "outside", "hint": "Evening moon outside the house."},
            {"kanji": "右", "romaji": "migi / u", "meaning": "right", "hint": "Hand reaching to mouth (口) = right hand."},
            {"kanji": "左", "romaji": "hidari / sa", "meaning": "left", "hint": "Hand holding a tool (工) = left hand."},
            {"kanji": "前", "romaji": "mae / zen", "meaning": "front / before", "hint": "Moving forward ahead."},
            {"kanji": "後", "romaji": "ato / go", "meaning": "behind / after", "hint": "Footsteps trailing behind."},
            {"kanji": "東", "romaji": "higashi / tou", "meaning": "east", "hint": "The sun (日) rising behind a tree (木) in the East."},
            {"kanji": "西", "romaji": "nishi / sei", "meaning": "west", "hint": "Birds returning to their nest in the West."}
        ]
    }
]

N5_KANJI_STAGES.extend([
    {
        "id": 3, "title": "Kanji 4: Compass, Colors & Adjectives (22 Kanji)",
        "items": [
            {"kanji": "南", "romaji": "minami / nan", "meaning": "south", "hint": "Warm southern house with plants inside."},
            {"kanji": "北", "romaji": "kita / hoku", "meaning": "north", "hint": "Two people sitting back-to-back against the cold North wind."},
            {"kanji": "白", "romaji": "shiro / haku", "meaning": "white", "hint": "A pure white ray of light."},
            {"kanji": "黒", "romaji": "kuro / koku", "meaning": "black", "hint": "Soot from fire (灬) turning earth black."},
            {"kanji": "赤", "romaji": "aka / seki", "meaning": "red", "hint": "Earth (土) glowing red over fire."},
            {"kanji": "青", "romaji": "ao / sei", "meaning": "blue / green", "hint": "Fresh green plants growing under a clear blue moon."},
            {"kanji": "大", "romaji": "oo / dai", "meaning": "big", "hint": "A person stretching arms wide: 'It's THIS big!'"},
            {"kanji": "小", "romaji": "chii / shou", "meaning": "small", "hint": "A tiny dot pinched between two fingers."},
            {"kanji": "高", "romaji": "taka / kou", "meaning": "tall / expensive", "hint": "A tall pagoda tower."},
            {"kanji": "安", "romaji": "yasu / an", "meaning": "cheap / safe", "hint": "A woman (女) safe under a roof (宀)."},
            {"kanji": "新", "romaji": "atara / shin", "meaning": "new", "hint": "Freshly cut wood with an axe."},
            {"kanji": "古", "romaji": "furu / ko", "meaning": "old", "hint": "Ten (十) generations of mouths (口) telling old stories."},
            {"kanji": "長", "romaji": "naga / chou", "meaning": "long / leader", "hint": "Long flowing hair."},
            {"kanji": "多", "romaji": "oo / ta", "meaning": "many / much", "hint": "Two moons stacked = many nights."},
            {"kanji": "少", "romaji": "suku / shou", "meaning": "few / little", "hint": "Small (小) sliced even smaller."},
            {"kanji": "早", "romaji": "haya / sou", "meaning": "early / fast", "hint": "The sun (日) just rising over the ten-cross horizon."},
            {"kanji": "明", "romaji": "aka / mei", "meaning": "bright / clear", "hint": "Sun (日) + Moon (月) shining together = bright."},
            {"kanji": "広", "romaji": "hiro / kou", "meaning": "wide / spacious", "hint": "A wide open shelter."},
            {"kanji": "毎", "romaji": "mai", "meaning": "every", "hint": "Every single day repeating."},
            {"kanji": "週", "romaji": "shuu", "meaning": "week", "hint": "Going around a full 7-day week."},
            {"kanji": "午", "romaji": "go", "meaning": "noon", "hint": "Used in 午前 (AM) and 午後 (PM)."},
            {"kanji": "間", "romaji": "aida / kan", "meaning": "between / interval", "hint": "Sun (日) peeking through a gate (門)."}
        ]
    },
    {
        "id": 4, "title": "Kanji 5: Essential Verbs & Places (22 Kanji)",
        "items": [
            {"kanji": "行", "romaji": "i / kou", "meaning": "go", "hint": "A crossroads intersection to go through."},
            {"kanji": "来", "romaji": "ku / rai", "meaning": "come", "hint": "Wheat growing and coming up."},
            {"kanji": "入", "romaji": "hai / nyuu", "meaning": "enter", "hint": "An arrow pointing inward to enter."},
            {"kanji": "出", "romaji": "de / shutsu", "meaning": "exit / go out", "hint": "Two mountains stacked, emerging out."},
            {"kanji": "立", "romaji": "ta / ritsu", "meaning": "stand", "hint": "A person standing firmly on the ground."},
            {"kanji": "食", "romaji": "ta / shoku", "meaning": "eat / food", "hint": "A person under a roof eating from a bowl."},
            {"kanji": "飲", "romaji": "no / in", "meaning": "drink", "hint": "Food radical + yawning open mouth drinking."},
            {"kanji": "見", "romaji": "mi / ken", "meaning": "see / look", "hint": "An eye (目) on walking legs."},
            {"kanji": "聞", "romaji": "ki / bun", "meaning": "hear / ask", "hint": "An ear (耳) listening at a gate (門)."},
            {"kanji": "読", "romaji": "yo / doku", "meaning": "read", "hint": "Words (言) being sold/read."},
            {"kanji": "書", "romaji": "ka / sho", "meaning": "write", "hint": "A hand holding a brush writing on paper."},
            {"kanji": "話", "romaji": "hana / wa", "meaning": "speak / talk", "hint": "Words (言) spoken by the tongue (舌)."},
            {"kanji": "言", "romaji": "i / gen", "meaning": "say / word", "hint": "Sound waves coming out of a mouth (口)."},
            {"kanji": "買", "romaji": "ka / bai", "meaning": "buy", "hint": "A net full of shells (ancient money) to buy goods."},
            {"kanji": "売", "romaji": "u / bai", "meaning": "sell", "hint": "A merchant standing over legs selling goods."},
            {"kanji": "休", "romaji": "yasu / kyuu", "meaning": "rest", "hint": "A person (亻) leaning against a tree (木) resting."},
            {"kanji": "学", "romaji": "mana / gaku", "meaning": "study / school", "hint": "A child (子) studying under a school roof."},
            {"kanji": "校", "romaji": "kou", "meaning": "school", "hint": "Tree (木) + crossing paths at a school."},
            {"kanji": "生", "romaji": "i / sei", "meaning": "life / student", "hint": "A sprout emerging from the earth."},
            {"kanji": "先", "romaji": "saki / sen", "meaning": "ahead / previous", "hint": "Legs stepping ahead first."},
            {"kanji": "国", "romaji": "kuni / koku", "meaning": "country", "hint": "Treasure (玉) protected inside borders (囗)."},
            {"kanji": "語", "romaji": "go / kata", "meaning": "language", "hint": "Words (言) spoken by five (五) mouths."}
        ]
    }
])