import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m09: MissionDef = {
  id: "m09-three-harbours",
  chapter: 9,
  title: t("Üç Limanın Rüzgârı", "Wind of Three Harbours"),
  synopsis: t(
    "Teoman “tarafsız bir yerde” buluşmak istiyor: Phaselis. Üç limandan hangisinde bekleyeceğini söylemiyor; yalnızca bir bilmece bırakıyor.",
    "Teoman wants to meet “on neutral ground”: Phaselis. He does not say at which of the three harbours he will wait; he leaves only a riddle.",
  ),
  premise: t(
    "Teoman işten çıkmak istiyor. Elinde altıncı parça ve Koleksiyoncu'nun ödemelerini gösteren bir defter var; karşılığında güvence istiyor. Buluşma, defter ve parça kurgudur.",
    "Teoman wants out. He holds the sixth fragment and a ledger of the Collector's payments, and in exchange he wants assurances. The meeting, the ledger and the fragment are fictional.",
  ),
  locationId: "phaselis",
  characterIds: ["teoman", "mira", "selin"],
  difficulty: 3,
  durationMin: 25,
  startScene: "intro",
  fieldEvidenceId: "m09-field",
  evidence: [
    { id: "m09-voice-message", kind: "testimony", name: t("Sesli mesaj", "Voice message"), description: t("“Yoruldum. Güneşi tutan limanda, öğleden sonra. Yalnız gelmeyin; ben de gelmeyeceğim sanırsınız diye söylüyorum.”", "“I am tired. The harbour that keeps the sun, in the afternoon. Do not come alone; I say so in case you think I will not.”") },
    { id: "m09-harbour-plan", kind: "document", factId: "phaselis-harbours", name: t("Liman planı", "Harbour plan"), description: t("Girişteki panodan çizdiğin plan: Kuzey Limanı, Savaş Limanı ve Korunaklı (Güneş) Limanı.", "The plan you drew from the entrance board: the Northern Harbour, the Battle Harbour and the Protected (Sun) Harbour.") },
    { id: "m09-wind-note", kind: "observation", name: t("Rüzgâr notu", "Wind note"), description: t("Öğleden sonra rüzgâr kuzeyden esiyor; iki koy çırpıntılı, biri ayna gibi.", "In the afternoon the wind blows from the north; two coves are choppy, one is like a mirror.") },
    { id: "m09-mira-form", kind: "document", name: t("Teslim tutanağı taslağı", "Draft handover record"), description: t("Mira'nın hazırladığı form: teslim eden, teslim alan, tanık. “Tanığın gizliliği yetkili merci kararıyla korunabilir.”", "The form Mira prepared: handed over by, received by, witness. “A witness's identity may be protected by decision of the competent authority.”") },
    { id: "m09-teoman-ledger", kind: "document", name: t("Teoman'ın defteri", "Teoman's ledger"), description: t("Tarihler, tutarlar ve tek bir gönderen: Meridyen Danışmanlık. Son satır: “Lot 14, eksik: 7.”", "Dates, sums and a single sender: Meridyen Consulting. The last line: “Lot 14, missing: 7.”") },
    { id: "m09-fragment-6", kind: "object", name: t("Pusula parçası “6/7”", "Compass fragment “6/7”"), description: t("Teoman'ın bir yıl önce bir mirasçıdan satın alıp Koleksiyoncu'ya hiç teslim etmediği tunç dilim.", "The bronze segment Teoman bought from an heir a year ago and never delivered to the Collector.") },
    { id: "m09-field", kind: "observation", name: t("Saha notu: ana cadde", "Field note: the main street"), description: t("Ana caddenin iki limanı nasıl bağladığını ve hangi koyun rüzgâr almadığını yerinde not ettin.", "On site you noted how the main street joins two harbours and which cove is sheltered from the wind.") },
  ],
  links: [
    { a: "m09-voice-message", b: "m09-harbour-plan", relation: t("“Güneşi tutan liman”: planda adı Güneş Limanı olan koy.", "“The harbour that keeps the sun”: the cove named Sun Harbour on the plan.") },
    { a: "m09-wind-note", b: "m09-harbour-plan", relation: t("Rüzgârdan korunan tek koy, Korunaklı Liman.", "The one cove sheltered from the wind is the Protected Harbour.") },
    { a: "m09-teoman-ledger", b: "m09-fragment-6", relation: t("Defterdeki “eksik: 7” satırı, Koleksiyoncu'nun altı parçayı elinde saydığını gösteriyor; altıncısı hiç ona ulaşmadı.", "The line “missing: 7” shows the Collector counted six fragments in hand; the sixth never reached them.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Sesli Mesaj", "The Voice Message"),
      body: t(
        "Mesajı üç kez dinliyorsun. Teoman'ın sesi ilk kez pürüzlü: “Yoruldum. Güneşi tutan limanda, öğleden sonra. Yalnız gelmeyin.” Mira tutanak taslağını hazırlamış bile. Selin ise şimdiden arabada.",
        "You listen to the message three times. For the first time Teoman's voice is rough: “I am tired. The harbour that keeps the sun, in the afternoon. Do not come alone.” Mira has already drafted a handover record. Selin is already in the car.",
      ),
      onEnter: { grantEvidence: ["m09-voice-message", "m09-mira-form"] },
      choices: go("company"),
    },
    {
      key: "company",
      kind: "decision",
      title: t("Kiminle?", "With Whom?"),
      body: t("Teoman “yalnız gelmeyin” dedi. Yanına kimi alacağın, buluşmanın ne olacağını belirleyecek: bir teslim mi, bir haber mi?", "Teoman said “do not come alone”. Whom you bring decides what the meeting becomes: a handover, or a story."),
      hint: t("Teoman güvence istiyor. Ona bunu bir tutanak mı verir, bir manşet mi?", "Teoman wants assurances. Does a record give him that, or a headline?"),
      choices: [
        { key: "mira", label: t("Mira'yla git: resmî teslim", "Go with Mira: an official handover"), effects: { setFlags: ["official"], trust: { mira: 2 }, score: 20 }, next: "harbours" },
        { key: "selin", label: t("Selin'le git: tanık ve kayıt", "Go with Selin: a witness and a recording"), effects: { setFlags: ["press"], trust: { selin: 2 }, score: 10 }, next: "harbours" },
        { key: "both", label: t("İkisini de çağır; Selin uzakta beklesin", "Bring both; Selin waits at a distance"), requires: { minCompleted: 4 }, lockedHint: t("İkisinin de sana güvenmesi için daha çok yol yürümüş olmalısın (en az dört görev).", "You need to have walked further with both for them to trust you (at least four missions)."), effects: { setFlags: ["official", "press"], trust: { mira: 1, selin: 1 }, score: 25 }, next: "harbours" },
      ],
    },
    {
      key: "harbours",
      kind: "decision",
      title: t("Üç Liman", "Three Harbours"),
      body: t(
        "Girişteki panoda üç liman çizili. Çamların arasından ana caddeye çıkıyorsunuz; öğleden sonra rüzgârı kuzeyden esiyor. İki koyda su çırpınıyor, birinde ayna gibi.",
        "The board at the entrance shows three harbours. You come out through the pines onto the main street; the afternoon wind is from the north. In two coves the water is choppy, in one it is like a mirror.",
      ),
      hint: t("Mesaj “güneşi tutan liman” diyordu. Panodaki adlara bak; birinin adı zaten cevabı söylüyor.", "The message said “the harbour that keeps the sun”. Look at the names on the board; one of them already gives the answer."),
      onEnter: { grantEvidence: ["m09-harbour-plan", "m09-wind-note"] },
      choices: [
        { key: "sun", label: t("Korunaklı (Güneş) Limanı", "The Protected (Sun) Harbour"), effects: { setFlags: ["found"], score: 25 }, next: "meeting" },
        { key: "north", label: t("Kuzey Limanı", "The Northern Harbour"), effects: { setFlags: ["late"], score: 0 }, next: "meeting" },
        { key: "battle", label: t("Savaş Limanı", "The Battle Harbour"), effects: { setFlags: ["late"], score: 0 }, next: "meeting" },
        { key: "sheltered", label: t("Saha notundaki rüzgârsız koya doğrudan yürü", "Walk straight to the sheltered cove in your field note"), requires: { evidence: ["m09-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { setFlags: ["found"], score: 30 }, next: "meeting" },
      ],
    },
    {
      key: "meeting",
      kind: "dialogue",
      title: t("Güneşi Tutan Liman", "The Harbour That Keeps the Sun"),
      body: t(
        "Teoman bir çamın gölgesinde, ceketsiz, ayakkabıları elinde oturuyor. “Bir yıl önce bunu bir mirasçıdan aldım,” diyor ve dizindeki bez torbayı gösteriyor. “Teslim etmedim. Neden etmediğimi ben de tam bilmiyorum. Belki bir tanesi bende kalsın istedim.” Torbanın yanında ince bir defter var.",
        "Teoman is sitting in the shade of a pine, jacket off, shoes in his hand. “A year ago I bought this from an heir,” he says, nodding at the cloth bag on his knee. “I never delivered it. I am not quite sure why myself. Perhaps I wanted one of them to stay with me.” Beside the bag lies a slim ledger.",
      ),
      variants: [
        {
          requires: { flags: ["late"] },
          body: t(
            "Yanlış koyda yarım saat kaybediyorsunuz. Doğru limana vardığınızda Teoman ayağa kalkmış, gitmek üzere. “Bilmeceyi çözemeyeceğinizi düşünmeye başlamıştım,” diyor yorgun bir gülümsemeyle. “On dakikam var.” Dizinde bir bez torba, elinde ince bir defter.",
            "You lose half an hour at the wrong cove. When you reach the right harbour Teoman is on his feet, about to leave. “I had begun to think you would not solve the riddle,” he says with a tired smile. “I have ten minutes.” A cloth bag at his knee, a slim ledger in his hand.",
          ),
        },
      ],
      characterId: "teoman",
      choices: go("terms"),
    },
    {
      key: "terms",
      kind: "decision",
      title: t("Şartlar", "Terms"),
      body: t(
        "“Parça ve defter sizin,” diyor Teoman. “Karşılığında adım hiçbir yerde geçmeyecek. Ne haberde, ne tutanakta.” Mira'nın taslağı çantanda. Bunu ona kimin, nasıl söz verebileceğini düşünüyorsun.",
        "“The fragment and the ledger are yours,” says Teoman. “In return my name appears nowhere. Not in a story, not in a record.” Mira's draft is in your bag. You consider who could promise him that, and how.",
      ),
      characterId: "teoman",
      hint: t("Senin veremeyeceğin bir sözü verme. Mira'nın formunda, bunu kimin verebileceği yazıyor.", "Do not make a promise that is not yours to give. Mira's form says who can give it."),
      choices: [
        { key: "protocol", label: t("Dürüst ol: gizliliğine sen değil, yetkili merci karar verir; Mira başvuruyu yapar", "Be honest: his anonymity is for the competent authority to decide, not you; Mira will file the request"), requires: { flags: ["official"] }, lockedHint: t("Bunu ancak Mira yanındaysa önerebilirsin.", "You can only offer this if Mira is with you."), effects: { setFlags: ["protocol"], grantEvidence: ["m09-fragment-6", "m09-teoman-ledger"], trust: { teoman: 2, mira: 1 }, score: 30 }, next: "resolve" },
        { key: "promise", label: t("Söz ver: adı hiçbir yerde geçmeyecek", "Promise: his name will appear nowhere"), effects: { setFlags: ["promised"], grantEvidence: ["m09-fragment-6", "m09-teoman-ledger"], trust: { teoman: 1 }, score: 5 }, next: "resolve" },
        { key: "demand", label: t("Reddet: önce her şeyi kayda anlatacak", "Refuse: first he tells everything on the record"), effects: { setFlags: ["demanded"], grantEvidence: ["m09-fragment-6"], trust: { teoman: -2 }, score: 10 }, next: "resolve" },
        { key: "secret-tape", label: t("Kabul eder görün; Selin gizlice kaydetsin", "Appear to agree while Selin secretly records"), requires: { flags: ["press"] }, lockedHint: t("Selin yanında değil.", "Selin is not with you."), effects: { setFlags: ["taped"], grantEvidence: ["m09-fragment-6", "m09-teoman-ledger"], trust: { teoman: -1, selin: 1 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Çamların Gölgesi", "The Shade of the Pines"),
      body: t("Rüzgâr dönüyor; koyun aynası kırılıyor.", "The wind turns; the mirror of the cove breaks."),
      routes: [
        { requires: { flags: ["protocol", "found"] }, next: "end-witness" },
        { requires: { flags: ["taped"] }, next: "end-tape" },
        { next: "end-handshake" },
      ],
    },
    {
      key: "end-witness",
      kind: "ending",
      title: t("Tanık", "The Witness"),
      body: t(
        "Mira formu dolduruyor; Teoman'ın adı “tanık” satırında, yanında bir not: “gizlilik talebi iletilecektir.” Teoman torbayı uzatırken elinin titrediğini görüyorsun. Defterin son satırı: “Lot 14, eksik: 7.” Altı parça kayıtta. Yedincisini Koleksiyoncu da bulamamış; çünkü yedincisi hiç bir parça olmamış olabilir.",
        "Mira fills in the form; Teoman's name is on the “witness” line, with a note beside it: “request for confidentiality to be forwarded.” As he holds out the bag you see his hand shake. The last line of the ledger: “Lot 14, missing: 7.” Six fragments are on record. The Collector could not find the seventh either; perhaps because the seventh was never a fragment at all.",
      ),
      ending: { key: "witness", tone: "triumph", title: t("Tanık", "The Witness") },
      onEnter: { score: 30 },
    },
    {
      key: "end-handshake",
      kind: "ending",
      title: t("El Sıkışma", "A Handshake"),
      body: t(
        "Parça artık sizde; ama ya tutamayacağın bir söz verdin ya da Teoman konuşmadan gitti. Çamların arasında kaybolurken arkasına bakmıyor. Altı parça var, bir tanık yok. Defterden bildiğin tek şey: yedinci parça Koleksiyoncu'da da değil.",
        "The fragment is with you now; but either you gave a promise you cannot keep, or Teoman left without talking. He does not look back as he disappears among the pines. Six fragments, no witness. The one thing you know from the ledger: the Collector does not have the seventh either.",
      ),
      ending: { key: "handshake", tone: "bittersweet", title: t("El Sıkışma", "A Handshake") },
      onEnter: { score: 10 },
    },
    {
      key: "end-tape",
      kind: "ending",
      title: t("Gizli Kayıt", "The Secret Tape"),
      body: t(
        "Selin'in kaydı kusursuz. Teoman ertesi gün haberi görünce tek bir mesaj atıyor: “Ben size güvenmiştim.” Sonra numarası kapanıyor. Parça ve defter elinizde, ama Koleksiyoncu'yu tanıyan tek kişi artık konuşmayacak ve nerede olduğunu kimse bilmiyor.",
        "Selin's recording is flawless. Seeing the story next day, Teoman sends a single message: “I trusted you.” Then his number goes dead. You hold the fragment and the ledger, but the one person who knows the Collector will not talk now, and no one knows where he is.",
      ),
      ending: { key: "tape", tone: "shadow", title: t("Gizli Kayıt", "The Secret Tape") },
    },
  ],
};
