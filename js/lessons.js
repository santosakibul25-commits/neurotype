/**
 * Content Library for novatype
 * - Beginner: 22-step curriculum (18 progressive lessons + 4 interactive mini-games) for English, Bangla Avro, Bangla Bijoy 52
 * - Medium: 12 unique themed dynamic lessons (freshly shuffled words on every refresh) + timed challenge pools
 * - High Config: Hardest mixed-case, multi-length, symbol/number Gauntlet + full Monkeytype suite
 */

const BEGINNER_LESSONS = {
  english: [
    { id: "en-b1", section: "1. Home Row", kind: "speed", title: "Home Row Intro", hint: "Place your fingers on A S D F (left) and J K L ; (right) and keep your eyes on the screen.", text: "f j f j d k d k s l s l a ; a ;" },
    { id: "en-b2", section: "1. Home Row", kind: "keys", badgeKeys: "fj", title: "Keys f & j", hint: "Place left index on F and right index on J (feel the bumps).", text: "f j f j ff jj fff jjj fj jf fjf jfj" },
    { id: "en-b3", section: "1. Home Row", kind: "keys", badgeKeys: "␣", title: "Space Bar", hint: "Tap Spacebar smoothly with your thumb after each group.", text: "f j ff jj fj jf fff jjj fjf jfj f j" },
    { id: "en-b4", section: "1. Home Row", kind: "keys", badgeKeys: "dk", title: "Keys d & k", hint: "Use left middle finger for D and right middle finger for K.", text: "d k d k dd kk ddd kkk dk kd dkd kdk" },
    { id: "en-b5", section: "1. Home Row", kind: "review", title: "Practice: f j d k", hint: "Combine F, J, D, and K smoothly without looking down.", text: "fd jk df kj fjdk kdfj ff dd jj kk dfjk" },
    { id: "en-g1", section: "1. Home Row", kind: "game", type: "game", gameType: "knockback", scene: "dojo", goalWords: 15, title: "Game: Fighter Duel", hint: "Strike the challenger back using F, J, D, K!", words: ["fj", "dk", "fd", "jk", "df", "kj", "ff", "dd", "jj", "kk", "fjdk", "kdfj", "dfjk", "jfdk"] },
    { id: "en-b6", section: "1. Home Row", kind: "keys", badgeKeys: "sl", title: "Keys s & l", hint: "Use left ring finger for S and right ring finger for L.", text: "s l s l ss ll sss lll sl ls fds jkl" },
    { id: "en-b7", section: "1. Home Row", kind: "keys", badgeKeys: "a;", title: "Keys a & ;", hint: "Use left pinky for A and right pinky for semicolon (;).", text: "a ; a ; aa ;; a; ;a asdf jkl; ask lad" },
    { id: "en-b8", section: "1. Home Row", kind: "practice", title: "8 Keys Review", hint: "Master all 8 resting Home Row keys: A S D F J K L ;", text: "asdf jkl; sad dad ask lad fall flask salad" },
    { id: "en-g2", section: "1. Home Row", kind: "game", type: "game", gameType: "sprint", scene: "dojo", goalWords: 15, title: "Game: Dragon Chase", hint: "Outrun the dragon using the first 8 Home Row keys!", words: ["sad", "dad", "lad", "ask", "all", "fall", "flask", "salad", "asdf", "jkl;", "fjdk", "sldk", "a;sl", "lask", "dask"] },
    { id: "en-b9", section: "1. Home Row", kind: "keys", badgeKeys: "gh", title: "Keys g & h", hint: "Reach inward with index fingers for G (left) and H (right).", text: "g h g h fg jh fgh jhg glad half flag hall" },
    { id: "en-b10", section: "1. Home Row", kind: "practice", title: "Home Row Mastery", hint: "Build steady rhythm across all 10 Home Row keys.", text: "dad sad lad ask fall flask glass salad dash flash shall glad half" },
    { id: "en-g3", section: "1. Home Row", kind: "game", type: "game", gameType: "meteor", scene: "dojo", goalWords: 15, title: "Game: Train Rescue", hint: "Rescue the cliff train using the entire Home Row!", words: ["glad", "half", "flag", "hall", "dash", "flash", "shall", "glass", "salad", "flask", "fall", "dad", "sad", "lad", "ask", "ash"] },
    { id: "en-b11", section: "2. Top Row", kind: "keys", badgeKeys: "ru", title: "Keys r & u", hint: "Reach up from F/J for R (left index) and U (right index).", text: "fr ju fr ju ru ur fur rug jug jar run" },
    { id: "en-b12", section: "2. Top Row", kind: "keys", badgeKeys: "ei", title: "Keys e & i", hint: "Reach up from D/K for E (left middle) and I (right middle).", text: "de ki de ki ei ie like side ride life" },
    { id: "en-b13", section: "2. Top Row", kind: "review", title: "Practice: r u e i", hint: "Combine Home Row with R, U, E, and I.", text: "fire like side ride life sure dear idea dark rush" },
    { id: "en-g4", section: "2. Top Row", kind: "game", type: "game", gameType: "knockback", scene: "sky", goalWords: 15, title: "Game: Fighter Duel", hint: "Sunset Canyon Duel! Strike using Home + R U E I words!", words: ["fire", "like", "side", "ride", "life", "sure", "dear", "idea", "dark", "rush", "full", "guard", "sugar", "laugh", "field", "red"] },
    { id: "en-b14", section: "2. Top Row", kind: "keys", badgeKeys: "wo", title: "Keys w & o", hint: "Reach up from S/L for W (left ring) and O (right ring).", text: "sw lo sw lo wo ow word work wood look" },
    { id: "en-b15", section: "2. Top Row", kind: "keys", badgeKeys: "qy", title: "Keys q & y", hint: "Reach up with left pinky for Q and right index for Y.", text: "qa jy qa jy qy yq quit day say why" },
    { id: "en-b16", section: "2. Top Row", kind: "practice", title: "Practice: w o q y", hint: "Type smooth words mixing W, O, Q, and Y.", text: "word work wood look slow flow quit day say why stay" },
    { id: "en-g5", section: "2. Top Row", kind: "game", type: "game", gameType: "sprint", scene: "sky", goalWords: 15, title: "Game: Dragon Chase", hint: "Golden Canyon Chase! Outrun the dragon using Home + r u e i w o q y!", words: ["word", "work", "wood", "look", "slow", "flow", "glow", "show", "world", "owl", "your", "year", "gold", "hold", "wool", "wire"] },
    { id: "en-b17", section: "2. Top Row", kind: "keys", badgeKeys: "tp", title: "Keys t & p", hint: "Reach up with left index for T and right pinky for P.", text: "ft p; ft p; tp pt top pot part put" },
    { id: "en-b18", section: "2. Top Row", kind: "practice", title: "Top Row Mastery", hint: "Flow smoothly across Home Row and all Top Row keys.", text: "tree type write quiet power great light work world study" },
    { id: "en-g6", section: "2. Top Row", kind: "game", type: "game", gameType: "meteor", scene: "sky", goalWords: 15, title: "Game: Train Rescue", hint: "Sunset Canyon Train! Rescue the train with Home + Top Row words!", words: ["tree", "type", "write", "quiet", "power", "great", "light", "work", "world", "study", "word", "look", "part", "quit", "today", "story", "paper", "water"] },
    { id: "en-b19", section: "3. Bottom Row", kind: "keys", badgeKeys: "vm", title: "Keys v & m", hint: "Reach down from F/J for V (left index) and M (right index).", text: "fv jm fv jm vm mv move mind home time" },
    { id: "en-b20", section: "3. Bottom Row", kind: "keys", badgeKeys: "c,", title: "Keys c & ,", hint: "Reach down from D/K for C (left middle) and comma (right middle).", text: "dc k, dc k, call, come, cool, music," },
    { id: "en-b21", section: "3. Bottom Row", kind: "review", title: "Practice: v m c ,", hint: "Combine V, M, C, and comma smoothly.", text: "move mind home time call, come, cool, music, calm," },
    { id: "en-g7", section: "3. Bottom Row", kind: "game", type: "game", gameType: "knockback", scene: "ocean", goalWords: 15, title: "Game: Fighter Duel", hint: "Moonlight Forest Duel! Defeat the rival with V M C , words!", words: ["move", "make", "home", "time", "call", "come", "cool", "music", "calm", "team", "room", "game", "magic", "smile", "voice"] },
    { id: "en-b22", section: "3. Bottom Row", kind: "keys", badgeKeys: "x.", title: "Keys x & .", hint: "Reach down from S/L for X (left ring) and period (right ring).", text: "sx l. sx l. box. six. mix. next. text." },
    { id: "en-b23", section: "3. Bottom Row", kind: "keys", badgeKeys: "z/", title: "Keys z & /", hint: "Reach down gently with pinkies for Z and slash (/).", text: "za /; z/ /z zoo zero size jazz lazy zone" },
    { id: "en-b24", section: "3. Bottom Row", kind: "practice", title: "Practice: x . z /", hint: "Type X, Z, period, and slash with confidence.", text: "box. six. next. zoo zero size jazz lazy zone /" },
    { id: "en-g8", section: "3. Bottom Row", kind: "game", type: "game", gameType: "sprint", scene: "ocean", goalWords: 15, title: "Game: Dragon Chase", hint: "Moonlight Forest Chase! Outrun the dragon using Bottom Row keys!", words: ["six", "mix", "text", "zoo", "zero", "size", "jazz", "lazy", "calm", "quick", "fox", "wax", "exit", "axis", "quiz"] },
    { id: "en-b25", section: "3. Bottom Row", kind: "keys", badgeKeys: "bn", title: "Keys b & n", hint: "Reach down with index fingers for B (left) and N (right).", text: "fb jn fb jn bn nb bun sun fun learn" },
    { id: "en-b26", section: "3. Bottom Row", kind: "practice", title: "Bottom Row Mastery", hint: "Mix all 26 letters smoothly across all three rows.", text: "the quick brown fox jumps over the lazy dog" },
    { id: "en-g9", section: "3. Bottom Row", kind: "game", type: "game", gameType: "meteor", scene: "ocean", goalWords: 15, title: "Game: Train Rescue", hint: "Moonlight Forest Train! Rescue the train with 3-row mastery!", words: ["zebra", "brave", "exact", "voice", "banana", "cabin", "noble", "shine", "brain", "climb", "cloud", "music", "learn", "magic", "smile", "dream"] },
    { id: "en-b27", section: "4. Number Row", kind: "keys", badgeKeys: "12", title: "Numbers 1–5", hint: "Reach up with left hand fingers for 1, 2, 3, 4, 5.", text: "1 2 3 4 5 12 23 34 45 15 24 35 123 45" },
    { id: "en-b28", section: "4. Number Row", kind: "keys", badgeKeys: "67", title: "Numbers 6–0", hint: "Reach up with right hand fingers for 6, 7, 8, 9, 0.", text: "6 7 8 9 0 67 78 89 90 60 79 80 678 90" },
    { id: "en-b29", section: "4. Number Row", kind: "review", title: "All Digits (1–0)", hint: "Combine all ten digits smoothly without looking down.", text: "10 29 38 47 56 123 456 789 2026 100 365" },
    { id: "en-g10", section: "4. Number Row", kind: "game", type: "game", gameType: "knockback", scene: "cyber", goalWords: 15, title: "Game: Fighter Duel", hint: "Cyber City Duel! Strike using digits 0-9 quickly!", words: ["12", "34", "56", "78", "90", "10", "25", "48", "63", "79", "100", "2026", "365", "404", "777", "999"] },
    { id: "en-b30", section: "4. Number Row", kind: "keys", badgeKeys: "-=", title: "Keys - & =", hint: "Reach with right pinky for hyphen (-) and equals (=).", text: "- = - = -- == 1-2 3-4 5=5 10-5=5 20-10=10" },
    { id: "en-b31", section: "4. Number Row", kind: "practice", title: "Numbers & Words", hint: "Switch cleanly between letters and the Number Row.", text: "room 101 page 45 year 2026 day 365 code 404 top 10" },
    { id: "en-g11", section: "4. Number Row", kind: "game", type: "game", gameType: "sprint", scene: "cyber", goalWords: 15, title: "Game: Dragon Chase", hint: "Cyber City Chase! Outrun the dragon using numbers & words!", words: ["top1", "room2", "page5", "10-5", "code9", "box10", "win99", "5=5", "level4", "step8", "score50", "time30", "12-3", "rank3"] },
    { id: "en-b32", section: "4. Number Row", kind: "speed", title: "Number Speed Drill", hint: "Build speed and accuracy across the entire Number Row.", text: "1990 2005 2018 2026 12-34 56-78 90=90 100%" },
    { id: "en-g12", section: "4. Number Row", kind: "game", type: "game", gameType: "meteor", scene: "cyber", goalWords: 15, title: "Game: Train Rescue", hint: "Cyber City Train! Rescue the train using Number Row combos!", words: ["101", "202", "303", "404", "505", "606", "707", "808", "909", "1000", "2026", "12-34", "56-78", "90-10", "99=99"] },
    { id: "en-b33", section: "5. Symbols & Punctuation", kind: "keys", badgeKeys: ",.", title: "Marks: , < . > / ?", hint: "Use Shift with comma, period, and slash for < > ?.", text: ", . / < > ? hi, yes. why? <tag> 1<2 5>3" },
    { id: "en-b34", section: "5. Symbols & Punctuation", kind: "keys", badgeKeys: ";:", title: "Quotes: ; : ' \"", hint: "Use right pinky for ; : and apostrophe/quotes ' \".", text: "; : ' \" it's \"hello\" note: a; b: \"yes\"" },
    { id: "en-b35", section: "5. Symbols & Punctuation", kind: "review", title: "Brackets: [ ] { } \\ |", hint: "Reach with right pinky for [ ] { } \\ and |.", text: "[1] {a} (ok) a\\b x|y [code] {key: \"val\"}" },
    { id: "en-g13", section: "5. Symbols & Punctuation", kind: "game", type: "game", gameType: "knockback", scene: "volcano", goalWords: 15, title: "Game: Fighter Duel", hint: "Volcano Fortress Duel! Strike with punctuation & brackets!", words: ["hi,", "yes.", "why?", "a:b", "[1]", "{ok}", "[go]", "x|y", "\"hi\"", "it's", "<up>", "a\\b", "go;", "no."] },
    { id: "en-b36", section: "5. Symbols & Punctuation", kind: "keys", badgeKeys: "!@", title: "Symbols: ! @ # $ %", hint: "Hold right Shift for ! @ # $ % on keys 1-5.", text: "! @ # $ % wow! @user #1 $50 100%" },
    { id: "en-b37", section: "5. Symbols & Punctuation", kind: "keys", badgeKeys: "^&", title: "Symbols: ^ & * ( ) _ +", hint: "Hold left Shift for ^ & * ( ) _ + on keys 6-0, -, =.", text: "^ & * ( ) _ + a&b (1+2) x*y user_id ~`" },
    { id: "en-b38", section: "5. Symbols & Punctuation", kind: "practice", title: "Code & Symbols Mix", hint: "Practice real programming & writing symbols smoothly.", text: "const x = (a + b) * 2; // 100% @home #dev" },
    { id: "en-g14", section: "5. Symbols & Punctuation", kind: "game", type: "game", gameType: "sprint", scene: "volcano", goalWords: 15, title: "Game: Dragon Chase", hint: "Volcano Fortress Chase! Outrun the dragon with symbol mastery!", words: ["!ok", "@dev", "#1", "$99", "50%", "a&b", "(go)", "x+y", "a_b", "[0]", "{hi}", "why?", "yes!", "no.", "code;"] },
    { id: "en-b39", section: "5. Symbols & Punctuation", kind: "speed", title: "Master Graduation", hint: "Combine capitals, numbers, and all punctuation smoothly.", text: "Hello! Practice 15-30 mins daily (100% focus): speed & accuracy grow fast." },
    { id: "en-g15", section: "5. Symbols & Punctuation", kind: "game", type: "game", gameType: "boss", scene: "volcano", goalWords: 15, title: "Game: Dragon Boss", hint: "Final Showdown! Fight the Giant Dragon Boss using all rows, numbers & symbols!", words: ["Hello!", "Type#1", "@Neuro", "$100", "100%", "(Win)", "{Pro}", "A+B=C", "2026!", "Focus?", "Power_9", "Dragon*", "Brave/", "Shield:", "Master!"] }
  ],

  avro: [
    { id: "av-b1", section: "স্বরবর্ণ (Vowels)", kind: "keys", badgeKeys: "অআ", title: "স্বরবর্ণ ১: অ, আ (o, a)", hint: "o = অ, a = আ", text: "অ আ অ আ আ অ অ আ" },
    { id: "av-b2", section: "স্বরবর্ণ (Vowels)", kind: "keys", badgeKeys: "ইঈ", title: "স্বরবর্ণ ২: ই, ঈ, উ, ঊ (i, I, u, U)", hint: "i = ই, I = ঈ, u = উ, U = ঊ (বড় হাতের জন্য Shift চাপুন)", text: "ই ঈ উ ঊ ই ঈ উ ঊ উ ই" },
    { id: "av-b3", section: "স্বরবর্ণ (Vowels)", kind: "keys", badgeKeys: "এঐ", title: "স্বরবর্ণ ৩: ঋ, এ, ঐ, ও, ঔ", hint: "rri = ঋ, e = এ, oi = ঐ, O = ও, ou = ঔ", text: "ঋ এ ঐ ও ঔ এ ঐ ও ঔ ঋ" },
    { id: "av-b4", section: "স্বরবর্ণ (Vowels)", kind: "review", title: "সম্পূর্ণ স্বরবর্ণ অনুশীলন", hint: "o a i I u U rri e oi O ou", text: "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ" },
    {
      id: "av-g1", section: "স্বরবর্ণ (Vowels)", kind: "game", type: "game", gameType: "snake", goalWords: 15,
      title: "গেম ১: স্নেক গেম (স্বরবর্ণ)",
      hint: "স্বরবর্ণ টাইপ করে আপেল খান ও সাপ বড় করুন!",
      words: ["অ", "আ", "ই", "ঈ", "উ", "ঊ", "ঋ", "এ", "ঐ", "ও", "ঔ", "আ", "ই", "উ", "এ", "ও"]
    },
    { id: "av-b5", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "কা", title: "কার-চিহ্ন ১: আ-কার ও ই-কার", hint: "ka = কা, ki = কি, ma = মা, mi = মি", text: "ক কা কি গ গা গি ম মা মি" },
    { id: "av-b6", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "কী", title: "কার-চিহ্ন ২: ঈ, উ, ঊ, ঋ-কার", hint: "kI = কী, ku = কু, kU = কূ, krri = কৃ", text: "কী কু কূ কৃ গী গু গূ গৃ" },
    { id: "av-b7", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "review", title: "কার-চিহ্ন ৩: এ, ঐ, ও, ঔ-কার", hint: "ke = কে, koi = কৈ, kO = কো, kou = কৌ", text: "কে কৈ কো কৌ গে গৈ গো গৌ" },
    { id: "av-b8", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "কখ", title: "ব্যঞ্জনবর্ণ ১: ক-বর্গ (ক খ গ ঘ ঙ)", hint: "k = ক, kh = খ, g = গ, gh = ঘ, Ng = ঙ", text: "ক খ গ ঘ ঙ ক খ গ ঘ ঙ" },
    { id: "av-b9", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "চছ", title: "ব্যঞ্জনবর্ণ ২: চ-বর্গ (চ ছ জ ঝ ঞ)", hint: "c = চ, ch = ছ, j = জ, jh = ঝ, NG = ঞ", text: "চ ছ জ ঝ ঞ চ ছ জ ঝ ঞ" },
    {
      id: "av-g2", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "game", type: "game", gameType: "meteor", goalWords: 16,
      title: "গেম ২: খাদ থেকে ট্রেন বাঁচাও",
      hint: "ট্রেন খাদের দিকে পড়ে যাচ্ছে! টাইপ করতে থাকলে এটি ধাপে ধাপে উপরের নিরাপদ স্টেশনে উঠে আসবে।",
      words: ["কা", "কি", "কী", "কু", "কূ", "কে", "কৈ", "কো", "খ", "গ", "ঘ", "চ", "ছ", "জ", "ঝ", "মা", "মি", "গে"]
    },
    { id: "av-b10", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "টঠ", title: "ব্যঞ্জনবর্ণ ৩: ট-বর্গ (ট ঠ ড ঢ ণ)", hint: "T = ট, Th = ঠ, D = ড, Dh = ঢ, N = ণ (সব বড় হাতের)", text: "ট ঠ ড ঢ ণ ট ঠ ড ঢ ণ" },
    { id: "av-b11", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "তথ", title: "ব্যঞ্জনবর্ণ ৪: ত-বর্গ (ত থ দ ধ ন)", hint: "t = ত, th = থ, d = দ, dh = ধ, n = ন (সব ছোট হাতের)", text: "ত থ দ ধ ন ত থ দ ধ ন" },
    { id: "av-b12", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "পফ", title: "ব্যঞ্জনবর্ণ ৫: প-বর্গ (প ফ ব ভ ম)", hint: "p = প, f = ফ, b = ব, v = ভ, m = ম", text: "প ফ ব ভ ম প ফ ব ভ ম" },
    { id: "av-b13", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "practice", title: "ব্যঞ্জনবর্ণ ৬: য র ল শ ষ স হ", hint: "z = য, r = র, l = ল, sh = শ, Sh = ষ, s = স, h = হ", text: "য র ল শ ষ স হ য র ল শ ষ স হ" },
    { id: "av-b14", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "review", title: "বিশেষ বর্ণ: ড়, ঢ়, য়, ৎ, ং, ঃ, ঁ", hint: "R=ড়, Rh=ঢ়, y=য়, sot``=সৎ, rong=রং, du:kho=দুঃখ, ca^d=চাঁদ", text: "পাড় গাঢ় ভয় সৎ রং দুঃখ চাঁদ" },
    {
      id: "av-g3", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "game", type: "game", gameType: "sprint", goalWords: 18,
      title: "গেম ৩: ড্রাগনের তাড়া থেকে বাঁচো",
      hint: "পিছনে ক্ষুধার্ত ড্রাগন তাড়া করছে! টাইপ করার সাথে সাথে দৌড়ে নিরাপদ গেটে পৌঁছান।",
      words: ["ট", "ঠ", "ড", "ত", "থ", "দ", "ধ", "ন", "প", "ফ", "ব", "ভ", "ম", "য", "র", "ল", "শ", "সৎ", "রং", "ভয়", "চাঁদ", "পাড়"]
    },
    { id: "av-b15", section: "শব্দ ও বাক্য অনুশীলন", kind: "practice", title: "সহজ শব্দ ১ (২-৩ অক্ষরের শব্দ)", hint: "যেমন: ma = মা, baba = বাবা, boi = বই, ful = ফুল", text: "মা বাবা ভাই বোন বই কলম ফুল জল ফল পথ" },
    { id: "av-b16", section: "শব্দ ও বাক্য অনুশীলন", kind: "practice", title: "সহজ শব্দ ২ (কার-চিহ্নসহ শব্দ)", hint: "যেমন: nodi = নদী, akash = আকাশ, pakhi = পাখি, hasi = হাসি", text: "নদী আকাশ পাখি আলো হাসি গান সকাল বাতাস পানি সবুজ" },
    { id: "av-b17", section: "শব্দ ও বাক্য অনুশীলন", kind: "speed", title: "যুক্তবর্ণ অনুশীলন (অভ্র)", hint: "দুটি ব্যঞ্জনবর্ণ পরপর লিখলে যুক্তাক্ষর হয়: kt=ক্ত, nt=ন্ত, nd=ন্দ, kkh=ক্ষ, jNG=জ্ঞ", text: "রক্ত শান্ত বন্ধু প্রথম শিক্ষা বিজ্ঞান স্কুল স্বপ্ন সত্য" },
    { id: "av-b18", section: "শব্দ ও বাক্য অনুশীলন", kind: "speed", title: "বিগিনার সমাপনী ছোট বাক্য (অভ্র)", hint: "দাঁড়ি লিখতে ফুলস্টপ (.) চাপুন। ধীরে ও নির্ভুলভাবে লিখুন।", text: "আমি বাংলা লিখতে পারি। আমাদের দেশ বাংলাদেশ। প্রতিদিন অনুশীলন করি।" },
    {
      id: "av-g4", section: "শব্দ ও বাক্য অনুশীলন", kind: "game", type: "game", gameType: "boss", goalWords: 20,
      title: "ফাইনাল বস: ড্রাগন বস লড়াই",
      hint: "যুক্তবর্ণ ও পূর্ণ শব্দ টাইপ করে বিশাল ড্রাগন বসকে পরাজিত করুন!",
      words: ["নদী", "আকাশ", "পাখি", "রক্ত", "শান্ত", "বন্ধু", "শিক্ষা", "বিজ্ঞান", "স্কুল", "স্বপ্ন", "সকাল", "বাতাস", "সবুজ", "বাংলা", "সত্য", "প্রথম", "আলোক", "উন্নতি", "নতুন", "সাফল্য"]
    }
  ],

  bijoy: [
    { id: "bj-b1", section: "স্বরবর্ণ (বিজয় ৫২)", kind: "keys", badgeKeys: "অআ", title: "স্বরবর্ণ ১: অ, আ (বিজয় ৫২)", hint: "Shift+F = অ, G + F = আ (আগে G তারপর F)", text: "অ আ অ আ আ অ অ আ" },
    { id: "bj-b2", section: "স্বরবর্ণ (বিজয় ৫২)", kind: "keys", badgeKeys: "ইঈ", title: "স্বরবর্ণ ২: ই, ঈ, উ, ঊ", hint: "G+D = ই, G+Shift+D = ঈ, G+S = উ, G+Shift+S = ঊ", text: "ই ঈ উ ঊ ই ঈ উ ঊ" },
    { id: "bj-b3", section: "স্বরবর্ণ (বিজয় ৫২)", kind: "keys", badgeKeys: "এঐ", title: "স্বরবর্ণ ৩: ঋ, এ, ঐ, ও, ঔ", hint: "G+A = ঋ, G+C = এ, G+Shift+C = ঐ, X = ও, G+Shift+X = ঔ", text: "ঋ এ ঐ ও ঔ এ ঐ ও ঔ" },
    { id: "bj-b4", section: "স্বরবর্ণ (বিজয় ৫২)", kind: "review", title: "সম্পূর্ণ স্বরবর্ণ অনুশীলন", hint: "Shift+F, G+F, G+D, G+Shift+D, G+S, G+Shift+S, G+A, G+C, G+Shift+C, X, G+Shift+X", text: "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ" },
    {
      id: "bj-g1", section: "স্বরবর্ণ (বিজয় ৫২)", kind: "game", type: "game", gameType: "snake", goalWords: 15,
      title: "গেম ১: স্নেক গেম (স্বরবর্ণ)",
      hint: "স্বরবর্ণ টাইপ করে আপেল খান ও সাপ বড় করুন!",
      words: ["অ", "আ", "ই", "ঈ", "উ", "ঊ", "ঋ", "এ", "ঐ", "ও", "ঔ", "আ", "ই", "উ", "এ", "ও"]
    },
    { id: "bj-b5", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "কা", title: "কার-চিহ্ন ১: আ-কার ও ই-কার", hint: "J = ক, F = া, D = ি (আগে D তারপর J চাপুন = কি)", text: "ক কা কি গ গা গি ম মা মি" },
    { id: "bj-b6", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "কী", title: "কার-চিহ্ন ২: ঈ, উ, ঊ, ঋ-কার", hint: "Shift+D = ী (আগে চাপুন), S = ু, Shift+S = ূ, A = ৃ", text: "কী কু কূ কৃ গী গু গূ গৃ" },
    { id: "bj-b7", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "review", title: "কার-চিহ্ন ৩: এ, ঐ, ও, ঔ-কার", hint: "C = ে (আগে চাপুন), Shift+C = ৈ, C+বর্ণ+F = ো, C+বর্ণ+Shift+X = ৌ", text: "কে কৈ কো কৌ গে গৈ গো গৌ" },
    { id: "bj-b8", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "কখ", title: "ব্যঞ্জনবর্ণ ১: ক-বর্গ (ক খ গ ঘ ঙ)", hint: "J = ক, Shift+J = খ, O = গ, Shift+O = ঘ, Q = ঙ", text: "ক খ গ ঘ ঙ ক খ গ ঘ ঙ" },
    { id: "bj-b9", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "চছ", title: "ব্যঞ্জনবর্ণ ২: চ-বর্গ (চ ছ জ ঝ ঞ)", hint: "Y = চ, Shift+Y = ছ, U = জ, Shift+U = ঝ, Shift+I = ঞ", text: "চ ছ জ ঝ ঞ চ ছ জ ঝ ঞ" },
    {
      id: "bj-g2", section: "কার-চিহ্ন ও ব্যঞ্জনবর্ণ", kind: "game", type: "game", gameType: "meteor", goalWords: 16,
      title: "গেম ২: খাদ থেকে ট্রেন বাঁচাও",
      hint: "ট্রেন খাদের দিকে পড়ে যাচ্ছে! টাইপ করতে থাকলে এটি ধাপে ধাপে উপরের নিরাপদ স্টেশনে উঠে আসবে।",
      words: ["কা", "কি", "কী", "কু", "কূ", "কে", "কৈ", "কো", "খ", "গ", "ঘ", "চ", "ছ", "জ", "ঝ", "মা", "মি", "গে"]
    },
    { id: "bj-b10", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "টঠ", title: "ব্যঞ্জনবর্ণ ৩: ট-বর্গ (ট ঠ ড ঢ ণ)", hint: "T = ট, Shift+T = ঠ, E = ড, Shift+E = ঢ, Shift+B = ণ", text: "ট ঠ ড ঢ ণ ট ঠ ড ঢ ণ" },
    { id: "bj-b11", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "তথ", title: "ব্যঞ্জনবর্ণ ৪: ত-বর্গ (ত থ দ ধ ন)", hint: "K = ত, Shift+K = থ, L = দ, Shift+L = ধ, B = ন", text: "ত থ দ ধ ন ত থ দ ধ ন" },
    { id: "bj-b12", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "keys", badgeKeys: "পফ", title: "ব্যঞ্জনবর্ণ ৫: প-বর্গ (প ফ ব ভ ম)", hint: "R = প, Shift+R = ফ, H = ব, Shift+H = ভ, M = ম", text: "প ফ ব ভ ম প ফ ব ভ ম" },
    { id: "bj-b13", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "practice", title: "ব্যঞ্জনবর্ণ ৬: য র ল শ ষ স হ", hint: "W = য, V = র, Shift+V = ল, Shift+M = শ, Shift+N = ষ, N = স, I = হ", text: "য র ল শ ষ স হ য র ল শ ষ স হ" },
    { id: "bj-b14", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "review", title: "বিশেষ বর্ণ: ড়, ঢ়, য়, ৎ, ং, ঃ, ঁ", hint: "P = ড়, Shift+P = ঢ়, Shift+W = য়, \\ = ৎ, Shift+Q = ং, | = ঃ, & = ঁ", text: "পাড় গাঢ় ভয় সৎ রং দুঃখ চাঁদ" },
    {
      id: "bj-g3", section: "পূর্ণ ব্যঞ্জনবর্ণ", kind: "game", type: "game", gameType: "sprint", goalWords: 18,
      title: "গেম ৩: ড্রাগনের তাড়া থেকে বাঁচো",
      hint: "পিছনে ক্ষুধার্ত ড্রাগন তাড়া করছে! টাইপ করার সাথে সাথে দৌড়ে নিরাপদ গেটে পৌঁছান।",
      words: ["ট", "ঠ", "ড", "ত", "থ", "দ", "ধ", "ন", "প", "ফ", "ব", "ভ", "ম", "য", "র", "ল", "শ", "সৎ", "রং", "ভয়", "চাঁদ", "পাড়"]
    },
    { id: "bj-b15", section: "শব্দ ও বাক্য অনুশীলন", kind: "practice", title: "সহজ বাংলা শব্দ ১ (বিজয় ৫২)", hint: "মা = M+F, বাবা = H+F+H+F, বই = H+G+D", text: "মা বাবা ভাই বোন বই কলম ফুল জল ফল পথ" },
    { id: "bj-b16", section: "শব্দ ও বাক্য অনুশীলন", kind: "practice", title: "সহজ বাংলা শব্দ ২ (কার-চিহ্নসহ)", hint: "ই-কার (D) ও এ-কার (C) ব্যঞ্জনবর্ণের আগে চাপুন।", text: "নদী আকাশ পাখি আলো হাসি গান সকাল বাতাস পানি সবুজ" },
    { id: "bj-b17", section: "শব্দ ও বাক্য অনুশীলন", kind: "speed", title: "যুক্তবর্ণ অনুশীলন (বিজয় ৫২)", hint: "যুক্তবর্ণে প্রথম ব্যঞ্জনের পর G (্) ও দ্বিতীয় ব্যঞ্জন চাপুন; ্র = Z, ্য = Shift+Z, র্ = Shift+A", text: "রক্ত শান্ত বন্ধু প্রথম শিক্ষা বিজ্ঞান স্কুল স্বপ্ন সত্য" },
    { id: "bj-b18", section: "শব্দ ও বাক্য অনুশীলন", kind: "speed", title: "বিগিনার সমাপনী ছোট বাক্য (বিজয় ৫২)", hint: "দাঁড়ি (।) লিখতে Shift+G চাপুন। ধীরে ও নির্ভুলভাবে লিখুন।", text: "আমি বাংলা লিখতে পারি। আমাদের দেশ বাংলাদেশ। প্রতিদিন অনুশীলন করি।" },
    {
      id: "bj-g4", section: "শব্দ ও বাক্য অনুশীলন", kind: "game", type: "game", gameType: "boss", goalWords: 20,
      title: "ফাইনাল বস: ড্রাগন বস লড়াই",
      hint: "যুক্তবর্ণ ও পূর্ণ শব্দ টাইপ করে বিশাল ড্রাগন বসকে পরাজিত করুন!",
      words: ["নদী", "আকাশ", "পাখি", "রক্ত", "শান্ত", "বন্ধু", "শিক্ষা", "বিজ্ঞান", "স্কুল", "স্বপ্ন", "সকাল", "বাতাস", "সবুজ", "বাংলা", "সত্য", "প্রথম", "আলোক", "উন্নতি", "নতুন", "সাফল্য"]
    }
  ]
};

/**
 * 12 Unique Medium Lessons (words shuffle & resample cleanly on every refresh!)
 */
const MEDIUM_LESSONS = {
  english: [
    { id: "em-1", title: "Daily Essentials", pool: ["morning", "coffee", "window", "clock", "wallet", "mirror", "kitchen", "bottle", "pillow", "jacket", "bread", "street", "market", "garden", "family", "dinner", "friend", "letter", "carpet", "candle", "bucket", "chair", "table", "blanket"] },
    { id: "em-2", title: "Nature & Seasons", pool: ["forest", "meadow", "breeze", "thunder", "autumn", "spring", "glacier", "stream", "valley", "canyon", "horizon", "sunrise", "sunset", "rainbow", "blossom", "feather", "pebble", "shadow", "harvest", "willow", "summit", "island", "coastal", "cascade"] },
    { id: "em-3", title: "Tech & Digital", pool: ["browser", "server", "network", "packet", "syntax", "cursor", "module", "upload", "backup", "folder", "widget", "kernel", "branch", "commit", "socket", "buffer", "signal", "laptop", "screen", "hotkey", "script", "plugin", "portal", "router"] },
    { id: "em-4", title: "Speed Pairs & Rhythm", pool: ["quick", "quiet", "bright", "smooth", "steady", "swift", "sharp", "clean", "clear", "fresh", "smart", "rapid", "fluid", "crisp", "agile", "nimble", "light", "plain", "solid", "alive", "alert", "active", "ready", "focus"] },
    { id: "em-5", title: "Travel & Places", pool: ["airport", "station", "harbor", "ticket", "luggage", "compass", "bridge", "avenue", "tunnel", "village", "capital", "border", "customs", "ferry", "subway", "highway", "beacon", "museum", "temple", "market", "square", "cabin", "voyage", "route"] },
    { id: "em-6", title: "Science & Space", pool: ["planet", "galaxy", "orbit", "proton", "photon", "magnet", "gravity", "oxygen", "carbon", "fusion", "nebula", "cosmos", "crater", "sensor", "prism", "optics", "vacuum", "helium", "energy", "matter", "eclipse", "meteor", "quasar", "radius"] },
    { id: "em-7", title: "Study & Work", pool: ["journal", "outline", "chapter", "lecture", "project", "budget", "report", "review", "margin", "agenda", "client", "mentor", "draft", "summary", "schedule", "metric", "target", "method", "manual", "office", "meeting", "policy", "archive", "record"] },
    { id: "em-8", title: "Sound & Music", pool: ["melody", "rhythm", "chorus", "octave", "guitar", "violin", "trumpet", "cymbal", "ballad", "tempo", "treble", "accord", "lyric", "sonata", "echoes", "whisper", "humble", "chime", "hum", "cadence", "groove", "solo", "tuning", "acoustic"] },
    { id: "em-9", title: "Action Verbs Flow", pool: ["build", "create", "launch", "design", "refine", "explore", "deliver", "collect", "arrange", "measure", "adjust", "expand", "connect", "protect", "resolve", "capture", "balance", "improve", "inspire", "achieve", "unlock", "master", "advance", "adapt"] },
    { id: "em-10", title: "Food & Flavors", pool: ["mango", "orange", "pepper", "ginger", "garlic", "cinnamon", "almond", "walnut", "honey", "butter", "noodle", "cheese", "salad", "olive", "lemon", "coconut", "vanilla", "cookie", "muffin", "berry", "papaya", "tomato", "spinach", "raisin"] },
    { id: "em-11", title: "Punctuation Rhythm", pool: ["Wait,", "listen!", "Today:", "calmly,", "steady;", "ready?", "always.", "however,", "surely!", "indeed,", "note:", "done.", "ahead,", "first:", "next,", "almost!", "clear;", "true.", "why?", "yes!", "well,", "right."] },
    { id: "em-12", title: "Mixed Challenge", pool: ["crystal", "journey", "pattern", "lantern", "beacon", "shelter", "anchor", "feather", "puzzle", "venture", "canvas", "whisper", "meadow", "kinetic", "verdict", "harvest", "diamond", "horizon", "thunder", "summit", "compass", "velvet", "cascade", "quantum"] }
  ],
  bangla: [
    { id: "bm-1", title: "দৈনন্দিন সহজ শব্দ", pool: ["সকাল", "দুপুর", "বিকেল", "বাড়ি", "ঘর", "দরজা", "টেবিল", "ঘড়ি", "চাবি", "খাতা", "কলম", "বই", "ব্যাগ", "কাপড়", "জুতা", "বাজার", "দোকান", "টাকা", "হিসাব", "পানি", "আলো", "ছায়া", "দিন", "রাত"] },
    { id: "bm-2", title: "প্রকৃতি ও ঋতু", pool: ["আকাশ", "মেঘ", "রোদ", "বাতাস", "নদী", "সাগর", "পাহাড়", "বন", "গাছ", "পাতা", "ফুল", "ফল", "পাখি", "তারা", "চাঁদ", "ভোর", "বর্ষা", "শীত", "মাঠ", "বাগান", "পুকুর", "ঢেউ", "নৌকা", "তীর"] },
    { id: "bm-3", title: "প্রযুক্তি ও ডিজিটাল", pool: ["ফোন", "মাউস", "কোড", "ফাইল", "ডাটা", "লিংক", "ক্লিক", "টাইপ", "সাইট", "পেজ", "নাম", "নম্বর", "ভিডিও", "অডিও", "ছবি", "গান", "গেম", "ম্যাপ", "চার্জ", "নেট", "ইউজার", "লগইন", "হোম", "সেভ"] },
    { id: "bm-4", title: "দেশ ও ভ্রমণ", pool: ["দেশ", "ঢাকা", "খুলনা", "সিলেট", "বরিশাল", "পাবনা", "বগুড়া", "ফেনী", "কুমিল্লা", "পদ্মা", "মেঘনা", "যমুনা", "নৌকা", "গাড়ি", "বিমান", "সেতু", "রাস্তা", "গ্রাম", "শহর", "মাঠ", "বাগান", "মেলা", "হাট", "পথ"] },
    { id: "bm-5", title: "খাবার ও ফলমূল", pool: ["ভাত", "ডাল", "মাছ", "শাক", "সবজি", "রুটি", "ডিম", "দুধ", "দই", "পিঠা", "আম", "জাম", "লিচু", "কলা", "পেঁপে", "পেয়ারা", "কমলা", "আঙুর", "পানি", "চা", "চিনি", "লবণ", "তেল", "মধু"] },
    { id: "bm-6", title: "শিক্ষা ও পড়াশোনা", pool: ["বই", "খাতা", "কলম", "পাঠ", "পড়া", "লেখা", "ছাত্র", "গুরু", "গণিত", "কবিতা", "গল্প", "রচনা", "শব্দ", "অর্থ", "মেধা", "জ্ঞান", "কাগজ", "দোয়াত", "কালি", "শ্রেণি", "পরীক্ষা", "ফল", "পাশ", "সফল"] },
    { id: "bm-7", title: "সম্পর্ক ও পরিবার", pool: ["মা", "বাবা", "ভাই", "বোন", "দাদা", "দাদি", "নানা", "নানি", "চাচা", "মামা", "খালা", "ফুফু", "বন্ধু", "মানুষ", "সম্মান", "স্নেহ", "মায়া", "দয়া", "ক্ষমা", "একতা", "সুখ", "হাসি", "সাথী", "আপন"] },
    { id: "bm-8", title: "রং ও অনুভূতি", pool: ["সবুজ", "লাল", "নীল", "হলুদ", "সাদা", "কালো", "কমলা", "বেগুনি", "সোনালি", "রুপালি", "আনন্দ", "হাসি", "শান্তি", "আশা", "সাহস", "আগ্রহ", "মমতা", "খুশি", "ভালো", "মন্দ", "নরম", "গরম", "ঠান্ডা", "তাজা"] },
    { id: "bm-9", title: "ক্রিয়াপদ ও কাজ", pool: ["লেখা", "পড়া", "বলা", "শোনা", "দেখা", "চলা", "হাসা", "ভাবা", "শেখা", "জানা", "বোঝা", "খোঁজা", "পাওয়া", "দেওয়া", "নেওয়া", "গড়া", "সাজানো", "আসা", "যাওয়া", "থাকা", "খাওয়া", "ঘুম", "কাজ", "চেষ্টা"] },
    { id: "bm-10", title: "সময় ও সংখ্যা", pool: ["এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়", "দশ", "বিশ", "শত", "হাজার", "মিনিট", "ঘণ্টা", "মাস", "বছর", "আজ", "কাল", "এখন", "সকাল", "বিকেল", "রাত", "দিন"] },
    { id: "bm-11", title: "শিল্প ও সংস্কৃতি", pool: ["গান", "সুর", "তাল", "ছন্দ", "নাচ", "ছবি", "নাটক", "সিনেমা", "মেলা", "বৈশাখ", "একুশে", "শহিদ", "মিনার", "পতাকা", "কবি", "লেখক", "গায়ক", "কথা", "ভাষা", "বাংলা", "দেশ", "মাটি", "মান", "রূপ"] },
    { id: "bm-12", title: "গতি ও অনুশীলন", pool: ["গতি", "সহজ", "দ্রুত", "সময়", "শক্তি", "নতুন", "শুরু", "লক্ষ্য", "উন্নতি", "সুন্দর", "প্রকাশ", "দক্ষ", "সঠিক", "ভুল", "ঠিক", "মন", "হাত", "আঙুল", "অভ্যাস", "ধৈর্য", "সফল", "জয়", "পথ", "চলা"] }
  ]
};

const WORD_POOLS = {
  english: [
    "the", "and", "for", "you", "that", "with", "have", "this", "will", "your",
    "from", "they", "know", "want", "been", "good", "much", "some", "time", "very",
    "when", "come", "here", "just", "like", "long", "make", "many", "more", "only",
    "over", "such", "take", "than", "them", "well", "were", "work", "year", "back",
    "book", "tree", "star", "moon", "rain", "bird", "wind", "fire", "blue", "open",
    "read", "play", "home", "hand", "life", "mind", "word", "line", "page", "fast",
    "slow", "easy", "hard", "keep", "find", "give", "tell", "look", "help", "show",
    "move", "live", "feel", "seem", "left", "next", "high", "near", "kind", "true",
    "type", "keys", "desk", "lamp", "note", "code", "idea", "goal", "step", "path",
    "water", "light", "sound", "focus", "learn", "write", "start", "clean", "clear", "smart"
  ],

  englishHard: [
    "algorithm", "architecture", "benchmark", "calibration", "chronicle", "cognitive", "complexity",
    "concurrency", "configuration", "consistent", "craftsmanship", "cybernetic", "deterministic",
    "discipline", "distributed", "documentation", "efficiency", "encryption", "engineering",
    "equilibrium", "evaluation", "evolution", "execution", "experience", "expression", "framework",
    "frequency", "fundamental", "generation", "gradient", "harmonic", "hierarchy", "hypothesis",
    "illuminate", "implementation", "independent", "infrastructure", "innovation", "integration",
    "interactive", "interface", "iteration", "knowledge", "latency", "lightweight", "maintenance",
    "mechanism", "methodology", "microsecond", "minimalist", "momentum", "navigation", "observation",
    "optimization", "orchestrate", "paradigm", "parameter", "performance", "persistence", "perspective",
    "phenomenon", "philosophy", "precision", "predictive", "probability", "procedure", "processing",
    "progression", "protocol", "prototype", "quantify", "recognition", "redundancy", "reflection",
    "reliability", "rendering", "resilience", "resolution", "responsive", "scalability", "semantic",
    "sequence", "simulation", "stability", "strategy", "structure", "sustainable", "synchrony",
    "synthesis", "technique", "technology", "telemetry", "threshold", "trajectory", "transform",
    "transition", "transparent", "typography", "uncertainty", "validation", "velocity", "versatile"
  ],

  englishGauntlet: [
    "Sync()", "v3.8", "100%", "Quantum-X", "zero-latency", "HTTP/2", "alpha@9", "Key#42",
    "Architecture;", "sub-millisecond", "O(logN)", "Cache-Control:", "7.5ms", "TypeCraft!",
    "UTF-8", "pipeline->next", "async/await", "[verified]", "4096px", "Ctrl+Shift",
    "throughput?", "$250k", "50/50", "Matrix[i][j]", "benchmark:", "128-bit", "High-Config",
    "precision!", "exact-match", "2026-11", "micro-step", "0.04s", "delta_x", "state=ok"
  ],

  bangla: [
    "আমি", "তুমি", "আমরা", "বাংলা", "দেশ", "মা", "বাবা", "ভাই", "বোন", "বাড়ি",
    "বই", "কলম", "খাতা", "স্কুল", "কলেজ", "শিক্ষা", "জ্ঞান", "আনন্দ", "হাসি", "গান",
    "ফুল", "নদী", "আকাশ", "পাখি", "আলো", "হাওয়া", "পানি", "মাটি", "সবুজ", "লাল",
    "সাদা", "নীল", "হলুদ", "সুন্দর", "শান্তি", "সকাল", "দুপুর", "বিকাল", "রাত", "তারা",
    "চাঁদ", "সূর্য", "বৃষ্টি", "মেঘ", "বাতাস", "গাছ", "পাতা", "ফল", "আম", "জাম",
    "কলা", "গোলাপ", "শাপলা", "কম্পিউটার", "কিবোর্ড", "মাউস", "সহজ", "দ্রুত", "নির্ভুল",
    "সময়", "কাজ", "চেষ্টা", "সফল", "জীবন", "স্বপ্ন", "ভবিষ্যৎ", "বন্ধু", "মানুষ", "কথা",
    "ভাষা", "মন", "চোখ", "হাত", "পথে", "নতুন", "ভালো", "বড়", "ছোট", "অনেক"
  ],

  banglaHard: [
    "বিশ্ববিদ্যালয়", "আত্মবিশ্বাস", "সৃজনশীলতা", "ধারাবাহিকতা", "প্রতিযোগিতা", "ব্যবস্থাপনা",
    "স্বাধীনতা", "মাতৃভাষা", "সংস্কৃতি", "ঐতিহ্য", "গবেষণা", "অর্থনীতি", "সচেতনতা", "দায়িত্বশীল",
    "প্রকৌশল", "সফটওয়্যার", "ইন্টারনেট", "অ্যালগরিদম", "তথ্যপ্রযুক্তি", "অধ্যবসায়", "শৃঙ্খলা",
    "বৈচিত্র্য", "সম্প্রীতি", "সহযোগিতা", "মানবিকতা", "নিরাপত্তা", "নিরবচ্ছিন্ন", "গতিশীল",
    "সমৃদ্ধি", "উদ্ভাবন", "প্রশিক্ষণ", "কার্যক্রম", "সম্মিলিত", "সাবলীলতা", "গতিবেগ", "পরিকল্পনা",
    "কিংকর্তব্যবিমূঢ়", "স্বতঃস্ফূর্ত", "অপরিহার্য", "বাস্তবায়ন", "পর্যালোচনা", "অনুসন্ধান", "প্রতিফলন"
  ],

  banglaGauntlet: [
    "২০২৬", "১০০%", "বিজ্ঞান-প্রযুক্তি", "দায়িত্বশীলতা!", "অধ্যবসায়;", "স্বতঃস্ফূর্ত", "নিরবচ্ছিন্ন?",
    "৫০-৫০", "তথ্যপ্রযুক্তি:", "বাংলা-৫২", "৯৯.৮%", "সৃজনশীলতা,", "ধারাবাহিকতা।", "অ্যালগরিদম",
    "কিংকর্তব্যবিমূঢ়", "বিশ্ববিদ্যালয়", "প্রকৌশল-বিভাগ", "ডিজিটাল-যুগ", "আত্মবিশ্বাস!", "সাবলীল-গতি"
  ]
};

const QUOTES_POOL = {
  english: [
    "The quick brown fox jumps over the lazy dog. Learning to type smoothly on a computer is easy and fun when you practice a little bit every single day.",
    "Keep your hands relaxed, place your index fingers on F and J, and keep your eyes focused on the words ahead rather than looking down at the keys.",
    "Accuracy always comes before speed. Once your fingers build steady muscle memory, your typing speed will grow naturally without extra effort.",
    "Technology connects people across the entire world. Building clear computer skills opens doors to learning, creativity, and confident work."
  ],

  bangla: [
    "বাংলা আমাদের অহংকার। বিজয় কিবোর্ডের মাধ্যমে দ্রুত ও নির্ভুলভাবে বাংলা লেখা যায়। নতুনদের জন্য প্রথম প্রথম একটু নিয়ম শিখে নিলে পরে খুব সাবলীল গতিতে লেখা সম্ভব হয়।",
    "আমাদের মাতৃভাষা বাংলা। কম্পিউটার শেখা এখন আগের চেয়ে অনেক বেশি সহজ ও আনন্দের। প্রতিদিন নিয়মিত টাইপিং অনুশীলন করলে হাতের গতি দ্রুত বৃদ্ধি পায়।",
    "সোনার বাংলাদেশ আমাদের গর্বের দেশ। প্রযুক্তির যুগে কম্পিউটার ও ইন্টারনেটের সঠিক ব্যবহার জানা আমাদের জীবনের প্রতি পদক্ষেপে এগিয়ে রাখে।",
    "কোনো কাজই কঠিন নয় যদি প্রতিদিন একটু একটু করে ধৈর্য সহকারে চেষ্টা করা যায়। ভুল হলে চিন্তা না করে ধীরে ধীরে নির্ভুল লেখার অভ্যাস গড়ে তুলুন।"
  ]
};

window.LESSONS_DATA = {
  BEGINNER_LESSONS,
  MEDIUM_LESSONS,
  WORD_POOLS,
  QUOTES_POOL
};
