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
