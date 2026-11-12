import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m02: MissionDef = {
  id: "m02-silent-ledger",
  chapter: 2,
  title: t("Suskun Liman Defteri", "The Silent Harbour Ledger"),
  synopsis: t(
    "Jetondaki numara eski limanda bir bağlama halkasına çıkıyor. Halkanın başında, hiç yazı yazılmamış bir defteri hatırlayan yaşlı bir kayıkçı bekliyor.",
    "The number on the token leads to a mooring ring in the old harbour, where an old boatman remembers a ledger no one ever wrote in.",
  ),
  premise: t(
    "Kaptan Rıza'ya göre limanın bir zamanlar “Suskun Defter” denen bir kaydı vardı: sayfaları boş, sırrı kâğıdın kendisinde. Defter, Fener Bekçileri ve Meridyen Danışmanlık kurgudur.",
    "According to Captain Rıza the harbour once had a record called the “Silent Ledger”: blank pages, the secret in the paper itself. The ledger, the Lantern Keepers and Meridyen Consulting are fictional.",
  ),
  locationId: "old-harbor",
  characterIds: ["riza", "selin", "mira", "teoman"],
  difficulty: 1,
  durationMin: 20,
  startScene: "intro",
  fieldEvidenceId: "m02-field",
  evidence: [
    { id: "m02-mooring-ring", kind: "observation", name: t("Numaralı halka", "Numbered ring"), description: t("Rıhtımdaki demir bağlama halkasının yanında, jetondaki numarayla aynı rakamlar boyayla yazılmış.", "Beside an iron mooring ring on the quay, the same digits as on the token are painted.") },
    { id: "m02-riza-tale", kind: "testimony", name: t("Rıza'nın anlattığı", "Rıza's tale"), description: t("“Suskun Defter'e yazı yazılmazdı. Bakmasını bilen kâğıttan okurdu.”", "“Nobody wrote in the Silent Ledger. Those who knew how read it from the paper.”") },
    { id: "m02-tide-table", kind: "document", name: t("Eski seyir cetveli", "Old sailing table"), description: t("Kenarına kurşun kalemle yedi küçük fener çizilmiş bir cetvel. İkincisinin yanında “sekiz” yazıyor.", "A table with seven small lanterns pencilled in the margin. Beside the second, the word “eight”.") },
    { id: "m02-boat-name", kind: "observation", name: t("Teknenin adı", "The boat's name"), description: t("Rıza'nın kayığının kıçında soluk harfler: FENER.", "Faded letters on the stern of Rıza's boat: FENER, the lantern.") },
    { id: "m02-ledger-page", kind: "document", name: t("Boş sayfa", "Blank page"), description: t("Defterden kalan tek yaprak. Üzerinde mürekkep yok, ama ışığa tutunca kâğıdın içinde bir şey var gibi.", "The only leaf left of the ledger. No ink on it, but held to the light there seems to be something inside the paper.") },
    { id: "m02-receipt", kind: "document", name: t("Meridyen fişi", "Meridyen receipt"), description: t("Rıza'ya “eski kâğıtlar için” para teklif eden adamın bıraktığı fiş: Meridyen Danışmanlık.", "A receipt left by the man who offered Rıza money “for old papers”: Meridyen Consulting.") },
    { id: "m02-field", kind: "observation", name: t("Saha notu: mendirek", "Field note: breakwater"), description: t("Rıhtımdan mendireğe doğru yaptığın eskiz; halkaların sırası ve numaraları.", "Your sketch from the quay toward the breakwater; the order and numbers of the rings.") },
  ],
  links: [
    { a: "m02-mooring-ring", b: "m02-boat-name", relation: t("Jetondaki halka, FENER adlı kayığın bağlandığı halkadır.", "The ring on the token is the one where the boat named FENER is tied.") },
    { a: "m02-riza-tale", b: "m02-ledger-page", relation: t("Rıza'nın sözünü ettiği defterden geriye kalan tek yaprak bu.", "This is the one leaf left of the ledger Rıza spoke of.") },
    { a: "m02-tide-table", b: "m02-ledger-page", relation: t("Cetveldeki yedi fener, sayfadaki yedi bölmeli gülle eşleşiyor.", "The seven lanterns on the table match the seven-part rose in the page.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Halka", "The Ring"),
      body: t(
        "Sabah limanı: halat gıcırtısı, martılar, çay kokusu. Jetondaki numarayı rıhtım boyunca arıyorsun ve buluyorsun. Halkaya soluk boyalı bir kayık bağlı; başında, ağ tamir eden yaşlı bir adam.",
        "The harbour in the morning: creaking rope, gulls, the smell of tea. You search the quay for the number on the token and find it. A boat with faded paint is tied to the ring; beside it, an old man mending a net.",
      ),
      onEnter: { grantEvidence: ["m02-mooring-ring", "m02-boat-name"] },
      choices: go("approach"),
    },
    {
      key: "approach",
      kind: "decision",
      title: t("Kaptan Rıza", "Captain Rıza"),
      body: t("Adam başını kaldırmadan konuşuyor: “O halkaya bakan ikinci kişisin bu hafta. İlki para gösterdi. Sen ne göstereceksin?”", "The man speaks without looking up: “You are the second this week to stare at that ring. The first showed me money. What will you show me?”"),
      characterId: "riza",
      hint: t("Rıza acele edeni sevmez. Ona ne gösterdiğinden çok, nasıl beklediğine bakar.", "Rıza has no love for the hurried. He watches how you wait more than what you show."),
      choices: [
        { key: "tea", label: t("Bir çay söyle, otur ve dinle", "Order tea, sit down and listen"), effects: { trust: { riza: 2 }, grantEvidence: ["m02-riza-tale"], setFlags: ["listened"], score: 15 }, next: "tale" },
        { key: "token", label: t("Jetonu göster", "Show him the token"), effects: { trust: { riza: 1 }, grantEvidence: ["m02-riza-tale"], score: 10 }, next: "tale" },
        { key: "press", label: t("Doğrudan sor: defter nerede?", "Ask outright: where is the ledger?"), effects: { trust: { riza: -1 }, grantEvidence: ["m02-receipt"], setFlags: ["pressed"] }, next: "tale" },
      ],
    },
    {
      key: "tale",
      kind: "dialogue",
      title: t("Suskun Defter", "The Silent Ledger"),
      body: t(
        "Rıza çayını karıştırıyor. “Babam Fener Bekçisi'ydi,” diyor sonunda. “Limanda bir defter tutarlardı; içine tek harf yazmazlardı. Suskun Defter. Bir yaprağı bende kaldı.” Kayığı gösteriyor. “Adını o yüzden Fener koydum.”",
        "Rıza stirs his tea. “My father was a Lantern Keeper,” he says at last. “They kept a ledger in the harbour and never wrote a letter in it. The Silent Ledger. One leaf of it stayed with me.” He nods at the boat. “That is why I named her Fener.”",
      ),
      variants: [
        {
          requires: { flags: ["pressed"] },
          body: t(
            "Rıza ağı bırakıp sana uzun uzun bakıyor. “Geçen gelen de böyle sordu,” diyor ve cebinden buruşuk bir fiş çıkarıp önüne atıyor. “Bunu bıraktı. Sen ondan değilsen, sabretmeyi öğren.” Bir süre sonra, istemeye istemeye, babasının Suskun Defter'ini anlatıyor.",
            "Rıza puts down the net and looks at you for a long while. “The last one asked like that too,” he says, and tosses a crumpled receipt in front of you. “He left this. If you are not one of his, learn to wait.” After a time, grudgingly, he tells you of his father's Silent Ledger.",
          ),
        },
      ],
      characterId: "riza",
      onEnter: { grantEvidence: ["m02-riza-tale"] },
      choices: go("ride"),
    },
    {
      key: "ride",
      kind: "decision",
      title: t("Denizden Bakmak", "Seen from the Water"),
      body: t(
        "“Yaprağı görmek istersen iki yolu var,” diyor Rıza. “Yeğenimin lisanslı gezi teknesiyle koyu bir dolaşır, limana babamın baktığı yerden bakarsın. Ya da rıhtımda kalır, şu eski seyir cetveline göz atarsın.”",
        "“If you want to see the leaf there are two ways,” says Rıza. “Take a turn round the cove on my nephew's licensed tour boat and see the harbour from where my father saw it. Or stay on the quay and look over this old sailing table.”",
      ),
      characterId: "riza",
      hint: t("İki yol da yaprağa çıkar. Rıza'nın güveni yüksekse denizden bakmak sana daha fazlasını gösterir.", "Both ways lead to the leaf. If Rıza trusts you, the view from the water shows you more."),
      choices: [
        { key: "boat", label: t("Lisanslı tekneye bin, can yeleğini giy", "Board the licensed boat and put on a life jacket"), requires: { minTrust: { riza: 1 } }, lockedHint: t("Rıza seni tekneye çağıracak kadar güvenmiyor.", "Rıza does not trust you enough to invite you aboard."), effects: { grantEvidence: ["m02-tide-table", "m02-ledger-page"], trust: { riza: 1 }, setFlags: ["sailed"], score: 20 }, next: "page" },
        { key: "quay", label: t("Rıhtımda kal ve cetveli incele", "Stay on the quay and study the table"), effects: { grantEvidence: ["m02-tide-table", "m02-ledger-page"], score: 10 }, next: "page" },
        { key: "sketch", label: t("Saha eskizindeki halka sırasını cetvelle karşılaştır", "Compare the ring order in your field sketch with the table"), requires: { evidence: ["m02-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { grantEvidence: ["m02-tide-table", "m02-ledger-page"], setFlags: ["sailed"], score: 25 }, next: "page" },
      ],
    },
    {
      key: "page",
      kind: "narrative",
      title: t("Boş Yaprak", "The Blank Leaf"),
      body: t(
        "Rıza, yağlı bir bezin içinden tek bir yaprak çıkarıyor. Bembeyaz. Güneşe tuttuğunda kâğıdın içinde soluk bir şekil beliriyor, sonra kayboluyor. O sırada rıhtımda iyi giyimli bir adam beliriyor ve gülümseyerek size doğru yürüyor.",
        "From an oiled cloth Rıza draws a single leaf. Pure white. Held to the sun, a faint shape appears inside the paper, then is gone. At that moment a well-dressed man appears on the quay and walks toward you, smiling.",
      ),
      variants: [
        {
          requires: { flags: ["sailed"] },
          body: t(
            "Koyun ortasından bakınca surlar, mendirek ve halkalar tek bir çizime dönüşüyor. Rıza yağlı bir bezden tek bir yaprak çıkarıp güneşe tutuyor: kâğıdın içinde, gördüğün manzarayla aynı çizgiler. Rıhtıma döndüğünüzde iyi giyimli bir adam sizi bekliyor.",
            "From the middle of the cove the walls, the breakwater and the rings resolve into a single drawing. Rıza takes a leaf from an oiled cloth and holds it to the sun: inside the paper, the same lines as the view before you. When you return to the quay a well-dressed man is waiting.",
          ),
        },
      ],
      choices: go("decide"),
    },
    {
      key: "decide",
      kind: "decision",
      title: t("Kâğıdın Sırrı", "The Paper's Secret"),
      body: t(
        "“Teoman Arda,” diyor adam. “Böyle kâğıtlara meraklı bir müvekkilim var; cömert biridir.” Rıza yaprağı sana uzatıyor: “Karar senin. Ben kırk yıl sakladım, yoruldum.” Kâğıdın içindekini görmenin bir yolu olmalı.",
        "“Teoman Arda,” the man says. “I have a client with a fondness for such papers; a generous one.” Rıza holds the leaf out to you: “You decide. I kept it forty years and I am tired.” There must be a way to see what is inside the paper.",
      ),
      characterId: "teoman",
      hint: t("Kâğıt bir kez zarar görürse geri gelmez. Onu okumayı işi bu olan birine bırakmak en güvenli yoldur.", "Paper once damaged does not come back. The safest way to read it is to leave it to someone whose work that is."),
      choices: [
        { key: "museum", label: t("Müze kayıt uzmanı Mira'ya götür", "Take it to Mira, the museum registrar"), effects: { setFlags: ["conserved"], trust: { riza: 1 }, score: 25 }, next: "resolve" },
        { key: "heat", label: t("Kendin dene: sayfayı ısıya tut", "Try it yourself: hold the page to heat"), effects: { setFlags: ["scorched"] }, next: "resolve" },
        { key: "sell", label: t("Teoman'ın teklifini kabul et", "Accept Teoman's offer"), effects: { setFlags: ["sold"], trust: { riza: -2 }, grantEvidence: ["m02-receipt"] }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Kâğıt ve Işık", "Paper and Light"),
      body: t("Liman öğle sıcağına gömülüyor. Yaprağın kaderi artık senin seçtiğin ellerde.", "The harbour sinks into the midday heat. The leaf's fate is in the hands you chose."),
      routes: [
        { requires: { flags: ["conserved"] }, next: "end-watermark" },
        { requires: { flags: ["scorched"] }, next: "end-scorched" },
        { next: "end-sold" },
      ],
    },
    {
      key: "end-watermark",
      kind: "ending",
      title: t("Filigran", "The Watermark"),
      body: t(
        "Mira yaprağı yan ışığın altına koyuyor ve odadaki herkes susuyor. Kâğıdın içinde yedi bölmeli bir gül; her bölmede bir işaret. İkinci bölmede sekiz ince çizgi var. “Sekiz yiv,” diyor Mira. “Bunu bu şehirde bir tek yerde sayabilirsiniz.”",
        "Mira lays the leaf under raking light and the room falls silent. Inside the paper is a rose of seven parts, a sign in each. In the second part are eight fine lines. “Eight flutes,” says Mira. “There is only one place in this city where you can count those.”",
      ),
      ending: { key: "watermark", tone: "triumph", title: t("Filigran", "The Watermark") },
      onEnter: { score: 30 },
    },
    {
      key: "end-scorched",
      kind: "ending",
      title: t("Yanık Kenar", "Scorched Edge"),
      body: t(
        "Kâğıt bir an kahverengiye dönüyor ve şekil beliriyor; sonra kenarı kıvrılıp kararıyor. Gülün yarısı gitti. Elinde kalan yarımda sekiz ince çizgi okunuyor. Rıza bir şey demiyor; demesi daha iyi olurdu.",
        "For a moment the paper browns and the shape appears; then the edge curls and blackens. Half the rose is gone. In the half you have left, eight fine lines can be read. Rıza says nothing; it would have been better if he had.",
      ),
      ending: { key: "scorched", tone: "bittersweet", title: t("Yanık Kenar", "Scorched Edge") },
      onEnter: { score: 10 },
    },
    {
      key: "end-sold",
      kind: "ending",
      title: t("Satılmış Sayfa", "A Page Sold"),
      body: t(
        "Teoman yaprağı ince bir dosyaya koyuyor ve bir fiş bırakıyor: Meridyen Danışmanlık. Rıza kayığına dönüyor, sana bakmadan. Selin akşam arıyor: “O fişi sakla. Elimizde kalan tek şey o.”",
        "Teoman slips the leaf into a slim folder and leaves a receipt: Meridyen Consulting. Rıza goes back to his boat without looking at you. Selin calls in the evening: “Keep that receipt. It is the only thing we have left.”",
      ),
      ending: { key: "sold", tone: "shadow", title: t("Satılmış Sayfa", "A Page Sold") },
    },
  ],
};
