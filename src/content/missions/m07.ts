import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m07: MissionDef = {
  id: "m07-apollos-sunset",
  chapter: 7,
  title: t("Apollon'un Gün Batımı", "Apollo's Sunset"),
  synopsis: t(
    "“Dördüncüyü gün batımına emanet ettim.” Side'de, tapınak sütunlarının arasında güneş batarken kalabalığın içinde bir kurye bekliyor.",
    "“I have entrusted the fourth to the sunset.” At Side, as the sun goes down between the temple columns, a courier is waiting in the crowd.",
  ),
  premise: t(
    "Dördüncü parça yıllar önce bir balıkçı ailesine emanet edilmiş; Koleksiyoncu'nun kuryesi onu satın almak için bu akşam buluşacak. Elindeki özel müzayede kataloğu, işin gerçek boyutunu gösteriyor. Kurye, katalog ve parça kurgudur.",
    "The fourth fragment was entrusted years ago to a fishing family; the Collector's courier is meeting them this evening to buy it. The private auction catalogue in the courier's hands shows the real scale of the affair. The courier, catalogue and fragment are fictional.",
  ),
  locationId: "side",
  characterIds: ["selin", "mira", "teoman"],
  difficulty: 2,
  durationMin: 20,
  startScene: "intro",
  fieldEvidenceId: "m07-field",
  evidence: [
    { id: "m07-sunset-photo", kind: "photo", name: t("Gün batımı karesi", "Sunset frame"), description: t("Güneş sütunların arasına oturduğu anda çektiğin kare. Arka planda, kalabalığa değil denize sırtını dönmüş bir adam.", "The frame you took as the sun sat between the columns. In the background, a man with his back to the sea rather than the crowd.") },
    { id: "m07-fisher-tale", kind: "testimony", name: t("Balıkçının anlattığı", "The fisherman's tale"), description: t("“Dedem ‘bu bizim değil, bize emanet’ derdi. Babam da öyle dedi. Ben ise teknenin borcunu düşünüyorum.”", "“My grandfather said ‘it is not ours, it is in our keeping’. So did my father. Me, I think about what I owe on the boat.”") },
    { id: "m07-courier-bag", kind: "observation", name: t("Kuryenin çantası", "The courier's bag"), description: t("Deri evrak çantası, üzerinde kabartma küçük bir M. Kurye onu bir an bile yere koymuyor.", "A leather document case embossed with a small M. The courier never sets it down, not for a moment.") },
    { id: "m07-auction-catalogue", kind: "document", name: t("Özel müzayede kataloğu", "Private auction catalogue"), description: t("Davetiyeyle dağıtılan ince bir katalog. 14 numaralı lot: “Pamfilya tunç diski, yedi parça, tamamı teslimde.”", "A slim catalogue circulated by invitation. Lot 14: “Pamphylian bronze disc, seven parts, complete on delivery.”") },
    { id: "m07-fragment-4", kind: "object", name: t("Pusula parçası “4/7”", "Compass fragment “4/7”"), description: t("Balıkçı ailesinin üç kuşaktır bir ağ sandığında sakladığı tunç dilim.", "The bronze segment a fishing family has kept in a net chest for three generations.") },
    { id: "m07-mira-brief", kind: "document", name: t("Mira'nın notu", "Mira's briefing"), description: t("“Dokunma, yerinden oynatma, fotoğrafla, en yakın müze müdürlüğüne ya da kolluğa bildir. Emanetçiyi koru: o suçlu değil.”", "“Do not touch, do not move, photograph, notify the nearest museum directorate or law enforcement. Protect the keeper: he is not the offender.”") },
    { id: "m07-field", kind: "observation", name: t("Saha notu: sütunlar", "Field note: the columns"), description: t("Güneşin hangi iki sütunun arasına oturduğunu ve o hizadaki iskeleyi not ettin.", "You noted which two columns the sun settles between and the jetty that lies on that line.") },
  ],
  links: [
    { a: "m07-sunset-photo", b: "m07-courier-bag", relation: t("Karedeki denize sırtını dönmüş adam, M harfli çantayı taşıyan kurye.", "The man with his back to the sea in the frame is the courier carrying the bag with the M.") },
    { a: "m07-auction-catalogue", b: "m07-fragment-4", relation: t("Katalog yedi parçanın tamamını vaat ediyor; dördüncüsü bu akşam alınacaktı.", "The catalogue promises all seven parts; the fourth was to be bought this evening.") },
    { a: "m07-fisher-tale", b: "m07-mira-brief", relation: t("Balıkçı bir hırsız değil, bir emanetçi; Mira'nın usulü onu da korur.", "The fisherman is a keeper, not a thief; Mira's procedure protects him too.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Yarımadanın Ucu", "The End of the Peninsula"),
      body: t(
        "Güneş alçalırken tapınağın önü dolup taşıyor: tripodlar, çocuklar, dondurmacılar. Selin kulağına eğiliyor: “Kaynağım kuryenin bu akşam burada olacağını söyledi. Kiminle buluşacağını bilmiyoruz.” Mira'nın gönderdiği not telefonunda.",
        "As the sun sinks the temple front fills to overflowing: tripods, children, ice-cream sellers. Selin leans in: “My source says the courier is here this evening. We do not know who they are meeting.” Mira's note is on your phone.",
      ),
      characterId: "selin",
      onEnter: { grantEvidence: ["m07-mira-brief"] },
      choices: go("watch"),
    },
    {
      key: "watch",
      kind: "decision",
      title: t("Nereden İzlemeli?", "Where to Watch From?"),
      body: t("Güneşin sütunların arasına oturmasına birkaç dakika var. Kalabalığın tamamı aynı yöne bakıyor; aradığın kişi büyük olasılıkla bakmıyor.", "A few minutes remain before the sun sits between the columns. The whole crowd faces one way; the person you want probably does not."),
      hint: t("Herkes güneşe bakarken güneşe bakmayanı ara.", "While everyone looks at the sun, look for whoever does not."),
      choices: [
        { key: "terrace", label: t("Kahve terasından, yukarıdan izle", "Watch from above, on the café terrace"), effects: { grantEvidence: ["m07-sunset-photo", "m07-courier-bag"], setFlags: ["overview"], score: 20 }, next: "fisher" },
        { key: "crowd", label: t("Fotoğrafçıların arasına karış", "Mingle among the photographers"), effects: { grantEvidence: ["m07-sunset-photo"], setFlags: ["close"], score: 10 }, next: "fisher" },
        { key: "line", label: t("Saha notundaki hizayı izle: iki sütun, bir iskele", "Follow the line in your field note: two columns, one jetty"), requires: { evidence: ["m07-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { grantEvidence: ["m07-sunset-photo", "m07-courier-bag", "m07-fisher-tale"], setFlags: ["overview"], score: 30 }, next: "fisher" },
      ],
    },
    {
      key: "fisher",
      kind: "dialogue",
      title: t("İskele", "The Jetty"),
      body: t(
        "Güneşin battığı hizada küçük bir iskele ve ağlarını toplayan orta yaşlı bir balıkçı var. Kurye ona doğru yürüyor, sonra kalabalık yüzünden duruyor. Sen önce varıyorsun. “Dedem ‘bize emanet’ derdi,” diyor balıkçı, sen sormadan. “Ben teknenin borcunu düşünüyorum.”",
        "On the line where the sun goes down there is a small jetty and a middle-aged fisherman gathering his nets. The courier walks toward him, then stops because of the crowd. You get there first. “My grandfather said ‘it is in our keeping’,” says the fisherman, unasked. “Me, I think about what I owe on the boat.”",
      ),
      onEnter: { grantEvidence: ["m07-fisher-tale"] },
      choices: go("catalogue"),
    },
    {
      key: "catalogue",
      kind: "decision",
      title: t("Düşen Katalog", "The Dropped Catalogue"),
      body: t(
        "Kurye kalabalıkta sıkışınca çantasından ince bir kitapçık kayıp yere düşüyor ve fark etmiyor. Kapağında yalnızca bir M var. Ayağının dibinde duruyor.",
        "Jostled by the crowd, the courier lets a slim booklet slip from the bag and does not notice. Only an M on the cover. It lies at your feet.",
      ),
      hint: t("Başkasına ait bir şeyi alıkoymak seni de zor durumda bırakır. Ama bakmak ve geri vermek arasında bir an var.", "Keeping what belongs to another puts you in the wrong too. But there is a moment between looking and giving back."),
      choices: [
        { key: "photograph", label: t("Sayfaları fotoğrafla, sonra geri ver", "Photograph the pages, then hand it back"), effects: { grantEvidence: ["m07-auction-catalogue", "m07-courier-bag"], setFlags: ["catalogued"], score: 25 }, next: "sunset" },
        { key: "return", label: t("Bakmadan geri ver", "Hand it back unopened"), effects: { setFlags: ["returned"], grantEvidence: ["m07-courier-bag"], score: 10 }, next: "sunset" },
        { key: "keep", label: t("Cebine koy", "Put it in your pocket"), effects: { grantEvidence: ["m07-auction-catalogue"], setFlags: ["kept"] }, next: "sunset" },
      ],
    },
    {
      key: "sunset",
      kind: "narrative",
      title: t("Sütunların Arası", "Between the Columns"),
      body: t(
        "Güneş sütunların arasına oturuyor ve kalabalık hep birlikte susuyor. O sessizlikte balıkçı ağ sandığını açıp sana içindekini gösteriyor: yağlı beze sarılı tunç bir dilim, 4/7. Kurye iskelenin başında, eli çantasında, bekliyor.",
        "The sun settles between the columns and the crowd falls silent as one. In that silence the fisherman opens his net chest and shows you what is inside: a bronze segment wrapped in oiled cloth, 4/7. The courier waits at the head of the jetty, a hand on the bag.",
      ),
      variants: [
        {
          requires: { flags: ["kept"] },
          body: t(
            "Güneş sütunların arasına oturuyor. Kurye çantasını yokluyor, etrafına bakıyor ve gözleri sende duruyor. Balıkçı yine de ağ sandığını açıp gösteriyor: yağlı beze sarılı tunç bir dilim, 4/7. Ama artık kurye senin kim olduğunu biliyor ve cebindeki katalog sana ait değil.",
            "The sun settles between the columns. The courier feels inside the bag, looks around, and the eyes stop on you. The fisherman opens his net chest and shows you anyway: a bronze segment in oiled cloth, 4/7. But now the courier knows who you are, and the catalogue in your pocket is not yours.",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m07-fragment-4"] },
      choices: go("act"),
    },
    {
      key: "act",
      kind: "decision",
      title: t("Karar Anı", "The Moment"),
      body: t(
        "Balıkçı sana bakıyor: “O para veriyor. Sen ne veriyorsun?” Selin telefonunu kaldırmış, hazır. Kurye bir adım atıyor.",
        "The fisherman looks at you: “That one offers money. What do you offer?” Selin has her phone up, ready. The courier takes a step.",
      ),
      hint: t("Mira'nın notunu hatırla: emanetçi suçlu değil. Onu koruyan yol, parçayı da korur.", "Remember Mira's note: the keeper is not the offender. The way that protects him protects the fragment too."),
      choices: [
        { key: "notify", label: t("Mira'yı ara: müze müdürlüğüne birlikte bildirin", "Call Mira: notify the museum directorate together"), effects: { setFlags: ["notified"], trust: { mira: 2 }, score: 25 }, next: "resolve" },
        { key: "confront", label: t("Kuryeyle herkesin önünde yüzleş", "Confront the courier in front of everyone"), effects: { setFlags: ["confronted"], trust: { selin: 1 }, score: 5 }, next: "resolve" },
        { key: "follow", label: t("Kuryeyi otoparka kadar izle", "Follow the courier to the car park"), effects: { setFlags: ["followed"], trust: { selin: -1 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Alacakaranlık", "Dusk"),
      body: t("Güneş denize değdi; kalabalık dağılıyor.", "The sun has touched the sea; the crowd is thinning."),
      routes: [
        { requires: { flags: ["notified"], notFlags: ["kept"] }, next: "end-keeping" },
        { requires: { flags: ["followed"] }, next: "end-carpark" },
        { next: "end-scene" },
      ],
    },
    {
      key: "end-keeping",
      kind: "ending",
      title: t("Emanet Yerinde", "In Safe Keeping"),
      body: t(
        "Mira yarım saat içinde müdürlükten bir uzmanla iskelede. Balıkçı parçayı kendi eliyle teslim ediyor ve tutanağa “emanetçi” olarak yazılıyor. “Dedem bunu duysa,” diyor, cümleyi bitirmeden. Kurye çoktan gitmiş. Katalogdaki lot numarası artık bir kanıt.",
        "Within half an hour Mira is on the jetty with a specialist from the directorate. The fisherman hands over the fragment with his own hands and is entered in the record as its “keeper”. “If my grandfather could hear this,” he says, and does not finish. The courier is long gone. The lot number in the catalogue is evidence now.",
      ),
      ending: { key: "keeping", tone: "triumph", title: t("Emanet Yerinde", "In Safe Keeping") },
      onEnter: { score: 30 },
    },
    {
      key: "end-scene",
      kind: "ending",
      title: t("Kalabalığın Ortasında", "In the Middle of the Crowd"),
      body: t(
        "Sesler yükseliyor, telefonlar kalkıyor. Kurye çantasına sarılıp kalabalığa karışıyor. Balıkçı sandığı kapatıyor: “Bu akşam olmaz.” Parça hâlâ onda ve hâlâ kayıtsız. Selin'in elinde iyi bir video var; Mira'nın elinde ise hiçbir şey.",
        "Voices rise, phones go up. The courier clutches the bag and slips into the crowd. The fisherman shuts the chest: “Not this evening.” The fragment is still with him and still unrecorded. Selin has a good video; Mira has nothing.",
      ),
      ending: { key: "scene", tone: "bittersweet", title: t("Kalabalığın Ortasında", "In the Middle of the Crowd") },
      onEnter: { score: 10 },
    },
    {
      key: "end-carpark",
      kind: "ending",
      title: t("Otopark", "The Car Park"),
      body: t(
        "Selin kolunu tutuyor: “Karanlık bir otoparka yalnız girmiyorsun.” Durduğunda kurye çoktan bir araca binmiş; plakayı okuyamıyorsun. İskeleye döndüğünde balıkçı da sandık da yok. Bu akşam güneşi bile doğru dürüst izleyemedin.",
        "Selin takes your arm: “You are not walking into a dark car park alone.” By the time you stop the courier is in a car; you cannot read the plate. When you return to the jetty the fisherman and the chest are gone. This evening you did not even watch the sunset properly.",
      ),
      ending: { key: "carpark", tone: "shadow", title: t("Otopark", "The Car Park") },
    },
  ],
};
