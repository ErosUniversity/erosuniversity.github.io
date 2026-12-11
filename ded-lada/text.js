// Ded Lada: all words of the book, in three languages.
export const UI = {
  en: { open: "Tap to open the book", turn: "Tap the page to turn it", close: "Tap to close the book", subtitle: "The Kind Face in the Water", tale: "A tale from the forest", end: "The End" },
  de: { open: "Tippen, um das Buch zu öffnen", turn: "Zum Umblättern auf die Seite tippen", close: "Tippen, um das Buch zu schließen", subtitle: "Das freundliche Gesicht im Wasser", tale: "Ein Märchen aus dem Wald", end: "Ende" },
  hu: { open: "Koppints a könyvre, hogy kinyisd", turn: "Koppints a lapra a lapozáshoz", close: "Koppints a könyvre, hogy becsukd", subtitle: "A kedves arc a vízben", tale: "Mese az erdőből", end: "Vége" },
  ru: { open: "Нажми, чтобы открыть книгу", turn: "Нажми на страницу, чтобы перевернуть", close: "Нажми, чтобы закрыть книгу", subtitle: "Доброе лицо в воде", tale: "Сказка из леса", end: "Конец" },
};

// each text page: an old Russian heading (always shown), its translation, and the body
export const PAGES = [
  { head: "Деревня", t: { en: "The Village", de: "Das Dorf", hu: "A falu" }, body: {
    en: "In a village at the edge of the forest lived a young man who wanted more than the village could give. He packed bread, a knife and his mother's blessing, and set out for the big town. “Don't stop in the forest,” his mother said. “Whatever is kind there is kind for a reason.”",
    de: "In einem Dorf am Waldrand lebte ein junger Mann, der mehr wollte, als das Dorf ihm geben konnte. Er packte Brot, ein Messer und den Segen seiner Mutter ein und machte sich auf in die große Stadt. „Bleib nicht stehen im Wald“, sagte seine Mutter. „Was dort freundlich ist, ist es aus einem Grund.“",
    hu: "Egy faluban, az erdő szélén élt egy ifjú, aki többet akart, mint amennyit a falu adhatott neki. Kenyeret, kést és anyja áldását vette magához, és elindult a nagyvárosba. Az anyja így szólt: „Az erdőben meg ne állj. Ami ott kedves, az nem ok nélkül kedves.”",
    ru: "В деревне на краю леса жил молодец, которому хотелось большего, чем могла дать деревня. Он взял хлеба, нож и материнское благословение и отправился в большой город. Мать сказала ему: «В лесу не останавливайся. Что там ласково, то ласково неспроста.»" } },
  { head: "Ручей", t: { en: "The Stream", de: "Der Bach", hu: "A patak" }, body: {
    en: "On the third day he reached a stream. An old man in a white shirt with red stitching stood in the water, smiling as if he had been expecting him. “Tired?” said Ded Lada. “Rest. The town will still be there tomorrow.”",
    de: "Am dritten Tag kam er an einen Bach. Im Wasser stand ein alter Mann in einem weißen Hemd mit roter Stickerei und lächelte, als hätte er ihn erwartet. „Müde?“, sagte Ded Lada. „Ruh dich aus. Die Stadt ist morgen auch noch da.“",
    hu: "A harmadik napon egy patakhoz ért. A vízben egy öregember állt, fehér ingben, piros hímzéssel, és úgy mosolygott, mintha már régóta várta volna. Ded Lada így szólt: „Fáradt vagy? Pihenj meg. A város holnap is ott lesz.”",
    ru: "На третий день он вышел к ручью. В воде стоял старик в белой рубахе с красной вышивкой и улыбался так, будто давно его ждал. Дед Лада сказал: «Устал? Отдохни. Город и завтра никуда не денется.»" } },
  { head: "Изба", t: { en: "The Hut", de: "Die Hütte", hu: "A kunyhó" }, body: {
    en: "His hut stood just behind the birches. The soup on the stove was always warm, the bed by the stove was always made, and nobody asked the young man for anything. He slept as he had not slept since he was a child.",
    de: "Seine Hütte stand gleich hinter den Birken. Die Suppe auf dem Ofen war immer warm, das Bett am Ofen immer gemacht, und niemand verlangte etwas von dem jungen Mann. Er schlief, wie er seit seiner Kindheit nicht mehr geschlafen hatte.",
    hu: "Kunyhója közvetlenül a nyírfák mögött állt. A kemencén mindig meleg volt a leves, a kemence melletti ágy mindig meg volt vetve, és senki semmit nem kért az ifjútól. Úgy aludt, ahogy gyerekkora óta nem.",
    ru: "Его изба стояла сразу за берёзами. Похлёбка в печи всегда была тёплой, постель у печи всегда постелена, и никто ничего не требовал от молодца. Он спал так, как не спал с самого детства." } },
  { head: "Просьбы", t: { en: "The Asking", de: "Die Bitten", hu: "A kérések" }, body: {
    en: "He asked for fresh bread, and there it was. He asked for his boots to be mended, and they were. He asked for a song, and the old man sang in his mother's voice. Once he asked, “What is in the town?” The old man asked back, “What do you need there that you don't have here?” He had no answer.",
    de: "Er bat um frisches Brot, und es war da. Er bat darum, dass seine Stiefel geflickt würden, und sie waren es. Er bat um ein Lied, und der Alte sang mit der Stimme seiner Mutter. Einmal fragte er: „Was gibt es in der Stadt?“ Der Alte fragte zurück: „Was brauchst du dort, das du hier nicht hast?“ Er wusste keine Antwort.",
    hu: "Friss kenyeret kért, és már ott is volt. Kérte, hogy foltozzák meg a csizmáját, és meg lett foltozva. Dalt kért, és az öreg az anyja hangján énekelt. Egyszer megkérdezte: „Mi van a városban?” Az öreg visszakérdezett: „Mire van ott szükséged, ami itt nincs meg?” Nem tudott mit felelni.",
    ru: "Он попросил свежего хлеба, и хлеб появился. Попросил починить сапоги, и сапоги стали как новые. Попросил песню, и старик запел голосом его матери. Однажды он спросил: «А что там, в городе?» Старик спросил в ответ: «А что тебе там нужно, чего нет здесь?» Молодец не нашёл ответа." } },
  { head: "Дорога", t: { en: "The Road", de: "Der Weg", hu: "Az út" }, body: {
    en: "Days became seasons. He stopped counting them. The road grew over with fern and birch. First he forgot the name of the town, then why he had wanted to go.",
    de: "Aus Tagen wurden Jahreszeiten. Er hörte auf, sie zu zählen. Der Weg wuchs zu mit Farn und Birken. Zuerst vergaß er den Namen der Stadt, dann, warum er hatte gehen wollen.",
    hu: "A napokból évszakok lettek. Abbahagyta a számolásukat. Az utat benőtte a páfrány és a nyír. Előbb a város nevét felejtette el, aztán azt is, miért akart odamenni.",
    ru: "Дни сложились во времена года. Он перестал их считать. Дорога заросла папоротником и берёзками. Сначала он забыл, как зовётся город, потом забыл, зачем туда шёл." } },
  { head: "Молодица", t: { en: "The Girl", de: "Das Mädchen", hu: "A lány" }, body: {
    en: "One morning a girl with a bundle on her back came along the stream. The old man was gone. The young man was standing in the water, and his beard was white. He heard himself say: “Tired? Rest. The town will still be there tomorrow.”",
    de: "Eines Morgens kam ein Mädchen mit einem Bündel auf dem Rücken den Bach entlang. Der Alte war fort. Im Wasser stand der junge Mann, und sein Bart war weiß. Er hörte sich sagen: „Müde? Ruh dich aus. Die Stadt ist morgen auch noch da.“",
    hu: "Egy reggel egy lány jött a patak mentén, batyuval a hátán. Az öreg nem volt sehol. A vízben az ifjú állt, és a szakálla fehér volt. Hallotta, ahogy a saját hangja mondja: „Fáradt vagy? Pihenj meg. A város holnap is ott lesz.”",
    ru: "Однажды утром вдоль ручья шла девушка с узелком за плечами. Старика больше не было. В воде стоял молодец, и борода его была белой. Он услышал собственный голос: «Устала? Отдохни. Город и завтра никуда не денется.»" } },
  { head: "Дедъ Лада", t: { en: "Ded Lada", de: "Ded Lada", hu: "Ded Lada" }, last: true, body: {
    en: "Ded Lada never kept anyone. He only let them stay.",
    de: "Ded Lada hat nie jemanden festgehalten. Er hat sie nur bleiben lassen.",
    hu: "Ded Lada soha senkit nem tartott vissza. Csak hagyta, hogy maradjanak.",
    ru: "Дед Лада никого не держал. Он только позволял остаться." } },
];

// pictures between the words; labels in old Russian with translations
export const PICS = {
  derevnya: { head: "Деревня", t: { en: "The Village", de: "Das Dorf", hu: "A falu" } },
  izba: { head: "Изба", t: { en: "The Hut", de: "Die Hütte", hu: "A kunyhó" } },
  doroga: { head: "Дорога", t: { en: "The Road", de: "Der Weg", hu: "Az út" } },
  molodica: { head: "Молодица", t: { en: "The Girl", de: "Das Mädchen", hu: "A lány" } },
};

// --- chapter two: Ded Lada and the Stone ------------------------------------------------------------
export const CH = {
  en: ["Chapter I · The Kind Face in the Water", "Chapter II · Ded Lada and the Stone"],
  de: ["Kapitel I · Das freundliche Gesicht im Wasser", "Kapitel II · Ded Lada und der Stein"],
  hu: ["I. fejezet · A kedves arc a vízben", "II. fejezet · Ded Lada és a kő"],
  ru: ["Глава первая · Доброе лицо в воде", "Глава вторая · Дедъ Лада и камень"],
};
export const CH_SHORT = { en: ["Chapter I", "Chapter II"], de: ["Kapitel I", "Kapitel II"], hu: ["I. fejezet", "II. fejezet"], ru: ["Глава I", "Глава II"] };
export const CH2 = { sub: { en: "Ded Lada and the Stone", de: "Ded Lada und der Stein", hu: "Ded Lada és a kő", ru: "Сказка из леса" } };
export const PAGES2 = [
  { head: "Мёд", t: {"en": "The Honey", "de": "Der Honig", "hu": "A méz"}, body: {
    en: "Two people were carrying a jar of honey to the town. Whether they were brother and sister, friends or husband and wife, nobody remembers. It does not matter. The jar held the honey of a whole summer. Deep in the forest a fallen tree lay across the path. One wanted to climb over, the other to go around. “Give it here,” said one, and reached out. The jar was let go a little too early and caught a little too late. It fell right between their hands.",
    de: "Zwei trugen einen Krug Honig in die Stadt. Ob sie Geschwister waren, Freunde oder Mann und Frau, weiß keiner mehr. Es ist auch egal. In dem Krug war der Honig eines ganzen Sommers. Mitten im Wald lag ein umgestürzter Baum quer über dem Weg. Der eine wollte drüber, der andere drumherum. „Gib her“, sagte der eine und streckte die Hand aus. Der Krug wurde ein bisschen zu früh losgelassen und ein bisschen zu spät gefasst. Er fiel genau zwischen ihre Hände.",
    hu: "Ketten egy korsó mézet vittek a városba. Hogy testvérek voltak-e, barátok vagy férj és feleség, azt már senki sem tudja. Nem is számít. A korsóban egy egész nyár méze volt. Az erdő közepén egy kidőlt fa feküdt keresztben az úton. Az egyik át akart mászni rajta, a másik meg akarta kerülni. „Add ide”, mondta az egyik, és kinyújtotta a kezét. A korsót egy kicsit túl korán engedték el, és egy kicsit túl későn kapták el. Pont a kezeik közé esett.",
    ru: "Двое несли в город кувшин мёда. Кем они были друг другу, братом и сестрой, друзьями или мужем и женой, никто уже не помнит. Да это и неважно. В кувшине был мёд целого лета. Посреди леса поперёк дороги лежало упавшее дерево. Один хотел перелезть, другой обойти. «Дай сюда», сказал один и протянул руку. Кувшин отпустили чуть рано и подхватили чуть поздно. Он упал прямо между их руками." } },
  { head: "Ссора", t: {"en": "The Quarrel", "de": "Der Streit", "hu": "A veszekedés"}, body: {
    en: "“You let go too early,” said one. “You took hold too late,” said the other. Both were right. Both had honey on their hands, but each looked only at the other's hands. After that they walked on in silence, one step apart.",
    de: "„Du hast zu früh losgelassen“, sagte der eine. „Du hast zu spät zugegriffen“, sagte der andere. Beide hatten recht. Beide hatten Honig an den Händen, aber jeder sah nur die Hände des anderen. Danach gingen sie schweigend weiter, einen Schritt auseinander.",
    hu: "„Túl korán engedted el”, mondta az egyik. „Túl későn kaptál utána”, mondta a másik. Mindkettőjüknek igaza volt. Mindkettőjük keze mézes volt, de mindegyik csak a másik kezét nézte. Azután némán mentek tovább, egy lépésnyire egymástól.",
    ru: "«Из твоих рук он выпал», сказал один. «А в твои так и не попал», сказал другой. Оба были правы. У обоих руки были в мёде, но каждый смотрел только на руки другого. Дальше они шли молча, на шаг друг от друга." } },
  { head: "Ручей", t: {"en": "The Stream", "de": "Der Bach", "hu": "A patak"}, body: {
    en: "An old man stood in the stream, in a white shirt with red stitching. He smiled as if he had been expecting them. “A quarrel?” said Ded Lada. “Come, sit down. By tomorrow nobody will remember who started it.”",
    de: "Am Bach stand ein alter Mann im Wasser, in einem weißen Hemd mit roter Stickerei. Er lächelte, als hätte er sie erwartet. „Streit?“, sagte Ded Lada. „Kommt mit, setzt euch. Morgen weiß keiner mehr, wer angefangen hat.“",
    hu: "A patakban egy öregember állt, fehér ingben, piros hímzéssel. Úgy mosolygott, mintha már várta volna őket. Ded Lada így szólt: „Összevesztetek? Gyertek, üljetek le. Holnapra senki sem emlékszik, ki kezdte.”",
    ru: "У ручья в воде стоял старик в белой рубахе с красной вышивкой. Он улыбался так, будто давно их ждал. Дед Лада сказал: «Поссорились? Идёмте, садитесь. Завтра никто и не вспомнит, кто начал»." } },
  { head: "Изба", t: {"en": "The Hut", "de": "Die Hütte", "hu": "A kunyhó"}, body: {
    en: "In the hut the soup was warm. Between the two of them a stone lay on the table, grey and heavy. “Not today,” said one, and the other nodded. That was all right. They were tired, and some things take time. But each of them thought: the other should start. The old man ladled more soup and smiled: “Of course. Tomorrow.”",
    de: "In der Hütte war die Suppe warm. Zwischen den beiden lag ein Stein auf dem Tisch, grau und schwer. „Nicht heute“, sagte der eine, und der andere nickte. Das war in Ordnung. Sie waren müde, und manches braucht Zeit. Aber jeder dachte: Der andere soll anfangen. Der Alte schöpfte Suppe nach und lächelte: „Natürlich. Morgen.“",
    hu: "A kunyhóban meleg volt a leves. Kettejük között egy kő feküdt az asztalon, szürke és nehéz. „Ma ne”, mondta az egyik, és a másik bólintott. Ez rendben volt. Fáradtak voltak, és bizonyos dolgoknak idő kell. De mindegyik azt gondolta: kezdje a másik. Az öreg levest merített nekik, és elmosolyodott: „Persze. Holnap.”",
    ru: "В избе суп был тёплым. Между ними на столе лежал камень, серый и тяжёлый. «Не сегодня», сказал один, и другой кивнул. Так было можно. Они устали, а чему-то нужно время. Но каждый думал: пусть начнёт другой. Старик подлил им супа и улыбнулся: «Конечно. Завтра»." } },
  { head: "Забвение", t: {"en": "The Forgetting", "de": "Das Vergessen", "hu": "A felejtés"}, body: {
    en: "Every morning one waited for the other to start, and the other waited too. And every morning the old man said: “Tomorrow.” The soup was warm, the days were light, and at some point nobody knew any more what they had wanted to talk about. The stone stayed on the table and grew a little bigger every morning. They bumped into it and flinched away from each other without knowing why.",
    de: "Jeden Morgen wartete der eine darauf, dass der andere anfängt, und der andere wartete auch. Und jeden Morgen sagte der Alte: „Morgen.“ Die Suppe war warm, die Tage waren leicht, und irgendwann wusste keiner mehr, worüber sie reden wollten. Der Stein blieb liegen und wurde jeden Morgen ein bisschen größer. Sie stießen sich daran und zuckten voreinander zurück, ohne zu wissen, warum.",
    hu: "Minden reggel az egyik arra várt, hogy a másik kezdje, és a másik is várt. És minden reggel az öreg azt mondta: „Holnap.” A leves meleg volt, a napok könnyűek, és egyszer csak senki sem tudta már, miről akartak beszélni. A kő az asztalon maradt, és minden reggel egy kicsit nagyobb lett. Nekiütköztek, és összerezzentek egymás előtt, maguk sem tudták, miért.",
    ru: "Каждое утро один ждал, что начнёт другой, и другой ждал тоже. И каждое утро старик говорил: «Завтра». Суп был тёплым, дни были лёгкими, и однажды никто уже не помнил, о чём они хотели поговорить. Камень оставался на столе и каждое утро становился чуть больше. Они ударялись о него и отшатывались друг от друга, не зная почему." } },
  { head: "Камень", t: {"en": "The Stone", "de": "Der Stein", "hu": "A kő"}, body: {
    en: "One night one of them said: “We said: not yet. We never said: never.” The other said: “Every morning I waited for you to start.” “And I for you.” Then they both said: “I'm sorry for my part in it.” They laid their hands on the stone. The honey still clung to both. Neither of them had been able to lift it alone. Together it was light.",
    de: "Eines Nachts sagte der eine: „Wir haben gesagt: noch nicht. Wir haben nie gesagt: nie.“ Der andere sagte: „Jeden Morgen habe ich gewartet, dass du anfängst.“ „Und ich auf dich.“ Dann sagten beide: „Es tut mir leid, was ich dazu getan habe.“ Sie legten ihre Hände auf den Stein. An beiden klebte noch der Honig. Allein hatte ihn keiner heben können. Zu zweit war er leicht.",
    hu: "Egy éjjel az egyik azt mondta: „Azt mondtuk: még ne. Sosem mondtuk: soha.” A másik azt felelte: „Minden reggel arra vártam, hogy te kezdd.” „Én meg rád.” Aztán mindketten azt mondták: „Sajnálom a magam részét.” Rátették a kezüket a kőre. Mindkettőjükén ott ragadt még a méz. Egyedül egyikük sem tudta felemelni. Ketten könnyű volt.",
    ru: "Однажды ночью один сказал: «Мы говорили: ещё не время. Мы никогда не говорили: никогда». Другой ответил: «Каждое утро я жду, что начнёшь ты». «А я жду, что ты». Потом оба сказали: «Прости меня за мою часть». Они положили руки на камень. На руках у обоих ещё был мёд. В одиночку его никто не мог поднять. Вдвоём он был лёгким." } },
  { head: "Дорога", t: { en: "The Road", de: "Der Weg", hu: "Az út" }, body: {
    en: "In the morning they carried the stone out and laid it in the stream. The old man watched them and did not stop them. The road to the town had not grown over. They walked it side by side, without the step between them, and they remembered everything.",
    de: "Am Morgen trugen sie den Stein hinaus und legten ihn in den Bach. Der Alte sah ihnen zu und hielt sie nicht auf. Der Weg in die Stadt war nicht zugewachsen. Sie gingen ihn nebeneinander, ohne den Schritt Abstand, und sie erinnerten sich an alles.",
    hu: "Reggel kivitték a követ, és beletették a patakba. Az öreg nézte őket, és nem tartotta vissza őket. A városba vezető utat nem nőtte be a gaz. Egymás mellett mentek rajta, a lépésnyi távolság nélkül, és mindenre emlékeztek.",
    ru: "Утром они вынесли камень и опустили его в ручей. Старик смотрел на них и не удерживал. Дорога в город не заросла. Они шли по ней рядом, без шага между ними, и помнили всё." } },
  { head: "Дедъ Лада", t: { en: "Ded Lada", de: "Ded Lada", hu: "Ded Lada" }, last: true, body: {
    en: "Ded Lada never forbade them to talk about it. He only said: tomorrow.",
    de: "Ded Lada hat nie verboten, darüber zu reden. Er hat nur gesagt: morgen.",
    hu: "Ded Lada sosem tiltotta meg, hogy beszéljenek róla. Csak annyit mondott: holnap.",
    ru: "Дед Лада никогда не запрещал говорить об этом. Он только говорил: завтра." } },
];
export const PICS2 = {
  krug: { head: "Кувшинъ", t: { en: "The Jar", de: "Der Krug", hu: "A korsó" } },
  tisch: { head: "Столъ", t: { en: "The Table", de: "Der Tisch", hu: "Az asztal" } },
  stone: { head: "Завтра", t: { en: "Tomorrow", de: "Morgen", hu: "Holnap" } },
  haende: { head: "Руки", t: { en: "Hands", de: "Hände", hu: "Kezek" } },
  bach: { head: "Ручей", t: { en: "The Stream", de: "Der Bach", hu: "A patak" } },
  kerben: { head: "Зарубки", t: { en: "Notches", de: "Kerben", hu: "Rovások" } },
};
