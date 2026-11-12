import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m05: MissionDef = {
  id: "m05-secret-of-conics",
  chapter: 5,
  title: t("Koniklerin Sırrı", "Secret of the Conics"),
  synopsis: t(
    "Programdaki eğriyi okuyabilecek tek kişi, Perge'nin yanında yaşayan emekli bir matematikçi. Ama Prof. İlker cevap vermez; yalnızca soru sordurur.",
    "The only person who can read the curve in the programme is a retired mathematician living beside Perge. But Prof. İlker gives no answers; he only makes you ask.",
  ),
  premise: t(
    "Fener Bekçileri üçüncü parçanın yerini, Pergeli Apollonios'a selam olsun diye bir konik eğrisiyle tarif etmiş. Eğrinin odağı, sütunlu cadde üzerindeki herkese açık bir noktayı gösteriyor. Tarif ve parça kurgudur.",
    "As a salute to Apollonius of Perga, the Lantern Keepers described the third fragment's place with a conic curve. Its focus marks a public spot on the colonnaded street. The description and the fragment are fictional.",
  ),
  locationId: "perge",
  characterIds: ["ilker", "defne", "teoman"],
  difficulty: 3,
  durationMin: 25,
  startScene: "intro",
  fieldEvidenceId: "m05-field",
  evidence: [
    { id: "m05-conic-notebook", kind: "document", name: t("Profesörün defteri", "The professor's notebook"), description: t("Üç eğri yan yana çizilmiş: elips, parabol, hiperbol. Kenarda: “Hangisi uzaktan geleni tek noktada toplar?”", "Three curves drawn side by side: ellipse, parabola, hyperbola. In the margin: “Which gathers what comes from afar into one point?”") },
    { id: "m05-chalk-lecture", kind: "testimony", name: t("Tebeşir dersi", "The chalk lecture"), description: t("İlker Hoca'nın bahçe duvarındaki dersi: aynalar, odaklar ve Apollonios'un sekiz kitabı.", "İlker's lecture on his garden wall: mirrors, foci and the eight books of Apollonius.") },
    { id: "m05-gate-towers", kind: "observation", factId: "perge-walls", name: t("İki kule", "Two towers"), description: t("Güney kapısının iki yuvarlak kulesi. Programdaki eğri, iki kule arasına çizilmiş.", "The two round towers of the south gate. The curve in the programme is drawn between two towers.") },
    { id: "m05-plancia-note", kind: "document", factId: "perge-plancia", name: t("Plancia Magna notu", "Note on Plancia Magna"), description: t("Defne'nin notu: kapıyı anıtsal bir avluya dönüştüren hayırsever. Bekçiler “kentine veren” kişileri örnek almış.", "Defne's note: the benefactor who turned the gate into a monumental court. The Keepers took as their model those who “gave to their city”.") },
    { id: "m05-focus-point", kind: "observation", name: t("Odak noktası", "The focus point"), description: t("Eğrinin odağı, sütunlu caddede ziyaretçi yolunun kenarındaki bilgi panosuna denk geliyor.", "The focus of the curve falls on the information board beside the visitor path on the colonnaded street.") },
    { id: "m05-fragment-3", kind: "object", name: t("Pusula parçası “3/7”", "Compass fragment “3/7”"), description: t("Ören yeri bürosunun kayıp eşya dolabında, 1970'lerden kalma bir ölçümcü kutusunun içinde duran tunç dilim.", "A bronze segment lying in a 1970s surveyor's tin in the site office's lost-property cupboard.") },
    { id: "m05-field", kind: "observation", name: t("Saha notu: cadde ekseni", "Field note: the street axis"), description: t("Kapıdan caddeye doğru adımladığın mesafeler ve kulelerin arasındaki açıklık.", "The distances you paced from the gate along the street and the span between the towers.") },
  ],
  links: [
    { a: "m05-conic-notebook", b: "m05-focus-point", relation: t("Doğru eğrinin tek bir odağı var ve o odak caddede bir noktaya düşüyor.", "The right curve has a single focus, and that focus falls on a point in the street.") },
    { a: "m05-gate-towers", b: "m05-focus-point", relation: t("Eğrinin kolları iki kuleye dayanıyor; odağı caddenin ekseninde.", "The arms of the curve rest on the two towers; its focus lies on the axis of the street.") },
    { a: "m05-plancia-note", b: "m05-fragment-3", relation: t("Bekçiler parçayı satmadı, sakladı: “kentine vermek” için.", "The Keepers did not sell the fragment; they kept it, in order to “give to their city”.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Bahçe Duvarı", "The Garden Wall"),
      body: t(
        "Prof. İlker'in evi ören yerine giden yolun üstünde. Bahçe duvarı bir kara tahta gibi tebeşirle dolu. Programdaki eğriyi görünce gözleri parlıyor. “Ah,” diyor, “biri ödevini yapmış. Otur, anlatayım.”",
        "Prof. İlker's house is on the road to the site. His garden wall is covered in chalk like a blackboard. His eyes light up at the curve in the programme. “Ah,” he says, “someone did their homework. Sit, let me explain.”",
      ),
      characterId: "ilker",
      onEnter: { grantEvidence: ["m05-conic-notebook"] },
      choices: go("lecture"),
    },
    {
      key: "lecture",
      kind: "decision",
      title: t("Ders", "The Lecture"),
      body: t("Profesör tebeşiri eline alıyor. Bu, kısa süreceğe benzemiyor. Güneş yükseliyor ve ören yerinin kapanış saati aklında.", "The professor picks up the chalk. This does not look like it will be brief. The sun is climbing and the site's closing time is on your mind."),
      characterId: "ilker",
      hint: t("İlker Hoca sabredene daha çok şey söyler. Ama cevabı yine de vermez.", "İlker tells more to those who are patient. He still will not give the answer."),
      choices: [
        { key: "listen", label: t("Dersi sonuna kadar dinle", "Hear the lecture to the end"), effects: { grantEvidence: ["m05-chalk-lecture"], trust: { ilker: 2 }, setFlags: ["patient"], score: 20 }, next: "site" },
        { key: "cut", label: t("Kibarca sözünü kes: hangi eğri?", "Politely interrupt: which curve?"), effects: { trust: { ilker: -1 }, setFlags: ["hurried"] }, next: "site" },
        { key: "question", label: t("Bir soru sor: odak ne demek?", "Ask a question: what is a focus?"), effects: { grantEvidence: ["m05-chalk-lecture"], trust: { ilker: 1 }, score: 15 }, next: "site" },
      ],
    },
    {
      key: "site",
      kind: "narrative",
      title: t("İki Kule", "Two Towers"),
      body: t(
        "Ören yerinde güney kapısının iki yuvarlak kulesi karşında. Defne telefonda: “Kapıyı büyüten Plancia Magna'ydı; bunu yazıtlardan biliyoruz. Bekçilerin oyunu ise bizim tahminimiz. İkisini ayrı tut.” Profesör eğriyi iki kulenin arasına hayalî bir tebeşirle çiziyor.",
        "On site the two round towers of the south gate stand before you. Defne is on the phone: “It was Plancia Magna who enlarged the gate; we know that from inscriptions. The Keepers' game is our guess. Keep the two apart.” The professor draws the curve between the towers with imaginary chalk.",
      ),
      onEnter: { grantEvidence: ["m05-gate-towers", "m05-plancia-note"] },
      choices: go("curve"),
    },
    {
      key: "curve",
      kind: "decision",
      title: t("Hangi Eğri?", "Which Curve?"),
      body: t(
        "“Üç adayımız var,” diyor profesör. “Biri iki odaklıdır ve kapalıdır. Biri tek odaklıdır; uzaktan gelen her şeyi oraya toplar. Biri iki kolludur ve birbirinden kaçar. Programdaki not ‘fısıltı’ diyordu. Seç.”",
        "“We have three candidates,” says the professor. “One has two foci and is closed. One has a single focus and gathers everything arriving from afar. One has two branches that flee each other. The note in the programme said ‘whisper’. Choose.”",
      ),
      characterId: "ilker",
      hint: t("Aspendos'ta fısıltı uzaktan gelip tek bir sıraya toplanıyordu. Bir ayna gibi düşün.", "At Aspendos the whisper came from afar and gathered in a single row. Think of it as a mirror."),
      choices: [
        { key: "parabola", label: t("Parabol: tek odak", "Parabola: a single focus"), effects: { grantEvidence: ["m05-focus-point"], setFlags: ["solved"], score: 30 }, next: "office" },
        { key: "ellipse", label: t("Elips: iki odak", "Ellipse: two foci"), effects: { setFlags: ["wrong"], score: 0 }, next: "office" },
        { key: "hyperbola", label: t("Hiperbol: iki kol", "Hyperbola: two branches"), effects: { setFlags: ["wrong"], score: 0 }, next: "office" },
        { key: "pace", label: t("Saha notundaki ölçülerle odağı adımla", "Pace out the focus using the measurements in your field note"), requires: { evidence: ["m05-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { grantEvidence: ["m05-focus-point"], setFlags: ["solved"], score: 35 }, next: "office" },
      ],
    },
    {
      key: "office",
      kind: "narrative",
      title: t("Kayıp Eşya Dolabı", "The Lost-Property Cupboard"),
      body: t(
        "Odak, ziyaretçi yolunun kenarındaki bilgi panosuna düşüyor. Panoda eski bir not: “Kayıp eşyalar ören yeri bürosundadır.” Bürodaki görevli, yıllardır kimsenin sormadığı paslı bir ölçümcü kutusunu çıkarıyor. İçinde, yağlı kâğıda sarılı tunç bir dilim: 3/7. Hiçbir şey kazılmadı; hiçbir taş yerinden oynamadı.",
        "The focus falls on the information board beside the visitor path. An old notice on it reads: “Lost property is kept at the site office.” The attendant in the office brings out a rusty surveyor's tin that no one has asked after in years. Inside, wrapped in oiled paper, a bronze segment: 3/7. Nothing was dug; no stone was moved.",
      ),
      variants: [
        {
          requires: { flags: ["wrong"] },
          body: t(
            "Seçtiğin eğrinin odağı seni cadde boyunca yanlış yere götürüyor; orada yalnızca kertenkeleler var. Profesör sabırla bekliyor, sonra eğriyi yeniden çiziyor ve seni bilgi panosuna yürütüyor. Panodaki eski not büroyu gösteriyor. Görevli paslı bir ölçümcü kutusu çıkarıyor: içinde 3/7.",
            "The focus of the curve you chose leads you along the street to the wrong place; there are only lizards there. The professor waits patiently, then redraws the curve and walks you to the information board. An old notice on it points to the office. The attendant brings out a rusty surveyor's tin: inside, 3/7.",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m05-fragment-3"] },
      choices: go("handover"),
    },
    {
      key: "handover",
      kind: "decision",
      title: t("Üçüncü Parça", "The Third Fragment"),
      body: t(
        "Görevli tereddütlü: “Bu kutu kimin, bilmiyorum. Deftere yazmam gerek.” Telefonun titriyor; arayan Teoman. Profesör omzunun üstünden bakıyor: “Güzel bir problem. Çözümü de güzel olsun.”",
        "The attendant hesitates: “I do not know whose tin this is. I have to enter it in the book.” Your phone buzzes; it is Teoman. The professor looks over your shoulder: “A fine problem. Let the solution be fine too.”",
      ),
      hint: t("Ören yerinde bulunan her şey, önce ören yerinin kaydına girer. Kestirme yol, parçayı kayıtsız bırakır.", "Anything found on a site goes into the site's record first. A shortcut leaves the fragment unrecorded."),
      choices: [
        { key: "record", label: t("Büro defterine yazdır ve müze müdürlüğüne bildir", "Have it entered in the office book and notify the museum directorate"), effects: { setFlags: ["recorded"], trust: { defne: 1, ilker: 1 }, score: 25 }, next: "resolve" },
        { key: "defne", label: t("Kutuyu alıp doğrudan Defne'ye götür", "Take the tin straight to Defne"), effects: { setFlags: ["carried"], score: 5 }, next: "resolve" },
        { key: "answer", label: t("Telefonu aç: Teoman ne teklif ediyor?", "Answer the phone: what is Teoman offering?"), effects: { setFlags: ["answered"], trust: { teoman: 1, ilker: -1 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Kapanış Saati", "Closing Time"),
      body: t("Bekçi düdüğünü çalıyor; ziyaretçiler kapıya yürüyor.", "The guard blows his whistle; visitors walk toward the gate."),
      routes: [
        { requires: { flags: ["recorded", "solved"] }, next: "end-proof" },
        { requires: { flags: ["answered"] }, next: "end-call" },
        { next: "end-approx" },
      ],
    },
    {
      key: "end-proof",
      kind: "ending",
      title: t("İspat", "The Proof"),
      body: t(
        "Parça kayıtta, eğri defterde, profesör keyifli. “İspat tamam,” diyor. Üç parçayı yan yana koyduğunuzda dişler birbirine oturuyor ve kenarda bir kelime tamamlanıyor: SOLYMOS. Defne haritayı açıyor. “Dağa çıkıyoruz. Ama korucuya haber vermeden asla.”",
        "The fragment is on record, the curve in the notebook, the professor delighted. “The proof is complete,” he says. When you lay the three fragments side by side the teeth mesh and a word along the rim is completed: SOLYMOS. Defne opens the map. “We go up the mountain. But never without telling the ranger.”",
      ),
      ending: { key: "proof", tone: "triumph", title: t("İspat", "The Proof") },
      onEnter: { score: 30 },
    },
    {
      key: "end-approx",
      kind: "ending",
      title: t("Yaklaşık Çözüm", "An Approximate Solution"),
      body: t(
        "Parça elinizde ama ya kaydı eksik ya da yolu dolambaçlı oldu. Profesör omuz silkiyor: “Yaklaşık çözüm de çözümdür, ama kimse ona ispat demez.” Kenardaki kelime yine de okunuyor: SOLYMOS.",
        "You have the fragment, but its record is incomplete or the road to it was crooked. The professor shrugs: “An approximate solution is still a solution, but nobody calls it a proof.” The word on the rim can be read all the same: SOLYMOS.",
      ),
      ending: { key: "approx", tone: "bittersweet", title: t("Yaklaşık Çözüm", "An Approximate Solution") },
      onEnter: { score: 10 },
    },
    {
      key: "end-call",
      kind: "ending",
      title: t("Açılan Telefon", "The Call You Took"),
      body: t(
        "“Tebrik ederim,” diyor Teoman, “kutuyu bulmuşsunuz.” Nereden bildiğini sormuyorsun. Sen konuşurken görevli kutuyu deftere yazıyor, profesör arkasını dönüp eve yürüyor. Parça güvende; ama artık Teoman da dağın adını biliyor.",
        "“Congratulations,” says Teoman, “you found the tin.” You do not ask how he knows. While you talk the attendant enters the tin in the book and the professor turns and walks home. The fragment is safe; but now Teoman, too, knows the name of the mountain.",
      ),
      ending: { key: "call", tone: "shadow", title: t("Açılan Telefon", "The Call You Took") },
    },
  ],
};
