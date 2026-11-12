import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m10: MissionDef = {
  id: "m10-pamphylian-compass",
  chapter: 10,
  title: t("Pamfilya Pusulası", "The Pamphylian Compass"),
  synopsis: t(
    "Altı parça bir araya geliyor ve ortada boş bir yuva kalıyor. Yedinci parça hiç kaybolmadı; çünkü hiç bir parça değildi. Koleksiyoncu son teklifi için Kaleiçi'ne geliyor.",
    "Six fragments come together and leave an empty setting at the centre. The seventh was never lost, because it was never a fragment. The Collector comes to Kaleiçi with a final offer.",
  ),
  premise: t(
    "Pusula bir hazineyi değil, bir listeyi gösteriyor: 1920'lerde ellerindeki eserleri satmayıp saklayan ailelerin adları. Suskun Defter buydu. Pusula, liste, Fener Bekçileri ve Koleksiyoncu kurgudur; Antalya Müzesi'nin 1922'de kurulduğu ise belgelidir.",
    "The compass points not to a treasure but to a list: the names of families who, in the 1920s, kept the objects in their hands rather than sell them. That was the Silent Ledger. The compass, the list, the Lantern Keepers and the Collector are fictional; that the Antalya Museum was founded in 1922 is documented.",
  ),
  locationId: "kaleici",
  characterIds: ["defne", "halil", "mira", "selin", "riza", "teoman"],
  difficulty: 3,
  durationMin: 30,
  startScene: "intro",
  fieldEvidenceId: "m10-field",
  requiresCompleted: 3,
  evidence: [
    { id: "m10-assembled-sketch", kind: "document", name: t("Birleşik çizim", "The assembled drawing"), description: t("Altı parçanın dişleri birbirine oturunca kenarda bir yazı tamamlanıyor ve ortada boş, yuvarlak bir yuva kalıyor.", "When the teeth of the six fragments mesh, a text along the rim is completed and an empty round setting is left at the centre.") },
    { id: "m10-rim-text", kind: "document", name: t("Kenar yazısı", "The rim text"), description: t("“Yedinci, bakanın elindeki ışıktır. Feneri boş yuvaya tut.”", "“The seventh is the light in the beholder's hand. Hold the lantern to the empty setting.”") },
    { id: "m10-founding-note", kind: "document", factId: "museum-founded", name: t("Kuruluş notu", "Note on the founding"), description: t("Defne'nin notu: müzenin 1922'de kurulduğu ve eserlerin 1919'dan itibaren toplandığı belgeli. Bekçilerin bu çabaya yardım ettiği ise yalnızca bizim hikâyemiz.", "Defne's note: that the museum was founded in 1922, with objects gathered from 1919, is documented. That the Keepers helped that effort is only our story.") },
    { id: "m10-family-list", kind: "document", name: t("Aile listesi", "The family list"), description: t("Işık boş yuvadan geçince tepsinin tabanına düşen delikli desen: kırk bir hane adı ve her birinin sakladığı şey.", "The pierced pattern that falls on the tray's base when light passes through the empty setting: forty-one household names and what each kept.") },
    { id: "m10-collector-offer", kind: "document", name: t("Koleksiyoncu'nun teklifi", "The Collector's offer"), description: t("Kalın kâğıt, imzasız: “Liste için istediğiniz rakamı yazın. Aileler rahatsız edilmeyecek; yalnızca ziyaret edilecek.”", "Thick paper, unsigned: “Name your figure for the list. The families will not be disturbed; merely visited.”") },
    { id: "m10-halil-last-page", kind: "document", name: t("Defterin son sayfası", "The ledger's last page"), description: t("Halil Usta'nın dedesinin yazısı: “Liste satılmaz. Sahibine değil, şehrine verilir. Vakti gelince.”", "In the hand of Halil's grandfather: “The list is not for sale. It is given not to an owner but to the city. When the time comes.”") },
    { id: "m10-field", kind: "observation", name: t("Saha notu: avlular", "Field note: courtyards"), description: t("Kaleiçi sokaklarında yürürken listedeki bazı hane adlarının hâlâ kapı tabelalarında durduğunu fark ettin.", "Walking the lanes of Kaleiçi you noticed that some household names on the list are still on door plates.") },
  ],
  links: [
    { a: "m10-assembled-sketch", b: "m10-rim-text", relation: t("Yazı ancak altı parça birleşince okunuyor; yedincinin yerini o tarif ediyor.", "The text can be read only when six fragments are joined; it describes the place of the seventh.") },
    { a: "m10-rim-text", b: "m10-family-list", relation: t("Yedinci parça ışık: liste, boş yuvadan geçen fenerle görünür oluyor.", "The seventh fragment is light: the list becomes visible by a lantern shone through the empty setting.") },
    { a: "m10-collector-offer", b: "m10-family-list", relation: t("Koleksiyoncu pusulayı değil, kırk bir kapının adresini istiyor.", "The Collector wants not the compass but the addresses of forty-one doors.") },
    { a: "m10-halil-last-page", b: "m10-founding-note", relation: t("“Şehrine verilir”: Bekçiler eserleri bir koleksiyoncu için değil, bir müze için sakladı.", "“Given to the city”: the Keepers kept the objects not for a collector but for a museum.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Altı Parça", "Six Fragments"),
      body: t(
        "Kaleiçi'nde bir akşamüstü. Herkes burada: Defne, Halil Usta, Mira, Selin, kapının yanında ayakta duran Rıza. Altı parça bir bezin üstünde, dişleri birbirine dönük. Ortada birleşecekleri yerde yuvarlak bir boşluk var.",
        "A late afternoon in Kaleiçi. Everyone is here: Defne, Halil, Mira, Selin, and Rıza standing by the door. The six fragments lie on a cloth, teeth turned toward one another. Where they will meet at the centre there is a round gap.",
      ),
      onEnter: { grantEvidence: ["m10-founding-note"] },
      choices: go("where"),
    },
    {
      key: "where",
      kind: "decision",
      title: t("Nerede Birleştirmeli?", "Where to Assemble?"),
      body: t("Parçaları ilk kez bir araya getireceğiniz yer, sonrasında olacakları da belirleyecek. Üç kişi üç ayrı yer öneriyor.", "The place where you first bring the fragments together will shape what follows. Three people suggest three different places."),
      hint: t("Mira kayıt ister, Halil Usta sessizlik, Selin tanık. Hangisinin eksikliği sonradan en çok acıtır, onu düşün.", "Mira wants a record, Halil quiet, Selin witnesses. Think which of these you would miss most afterwards."),
      choices: [
        { key: "museum", label: t("Mira'nın geçici ofisinde, tutanakla", "In Mira's temporary office, on the record"), effects: { setFlags: ["at-museum"], trust: { mira: 2 }, score: 20 }, next: "assemble" },
        { key: "workshop", label: t("Halil Usta'nın dükkânında, tepsinin başında", "In Halil's shop, at the tray"), effects: { setFlags: ["at-workshop"], trust: { halil: 2 }, score: 15 }, next: "assemble" },
        { key: "square", label: t("Meydanda, basının önünde", "In the square, in front of the press"), effects: { setFlags: ["at-square"], trust: { selin: 2 }, score: 5 }, next: "assemble" },
      ],
    },
    {
      key: "assemble",
      kind: "narrative",
      title: t("Boş Yuva", "The Empty Setting"),
      body: t(
        "Dişler oturuyor; tık, tık, tık. Kenardaki harfler birleşip bir cümle oluyor: “Yedinci, bakanın elindeki ışıktır. Feneri boş yuvaya tut.” Halil Usta hiçbir şey demeden tepsiyi getiriyor ve altına koyuyor. Rıza cebinden eski bir gemici feneri çıkarıyor.",
        "The teeth seat themselves: click, click, click. The letters along the rim join into a sentence: “The seventh is the light in the beholder's hand. Hold the lantern to the empty setting.” Without a word Halil brings the tray and sets it underneath. Rıza takes an old ship's lantern from his pocket.",
      ),
      variants: [
        {
          requires: { flags: ["at-square"] },
          body: t(
            "Kameraların önünde dişler oturuyor ve kenardaki cümle tamamlanıyor: “Yedinci, bakanın elindeki ışıktır.” Kalabalıktan bir uğultu yükseliyor. Halil Usta tepsiyi koltuğunun altında sıkı sıkı tutuyor ve sana fısıldıyor: “Gerisini burada yapmam.” Akşam, dükkânda, Rıza'nın feneriyle devam ediyorsunuz; ama herkes artık bir şey olduğunu biliyor.",
            "In front of the cameras the teeth seat and the sentence on the rim is completed: “The seventh is the light in the beholder's hand.” A murmur rises from the crowd. Halil grips the tray under his arm and whispers to you: “I will not do the rest here.” You go on in the evening, in the shop, by Rıza's lantern; but everyone now knows something is afoot.",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m10-assembled-sketch", "m10-rim-text"] },
      choices: go("light"),
    },
    {
      key: "light",
      kind: "narrative",
      title: t("Işık", "Light"),
      body: t(
        "Fenerin ışığı boş yuvadan geçip tepsinin tabanına düşüyor ve tunçtaki ince delikler bir desen çiziyor: adlar. Kırk bir hane adı ve her birinin yanında küçük bir işaret. “Bu bir hazine haritası değil,” diyor Defne yavaşça. “Bu bir emanetçi listesi.” Halil Usta defterinin son sayfasını açıyor.",
        "The lantern's light passes through the empty setting onto the base of the tray, and the fine piercings in the bronze draw a pattern: names. Forty-one household names, a small sign beside each. “This is no treasure map,” Defne says slowly. “It is a list of keepers.” Halil opens the last page of his ledger.",
      ),
      onEnter: { grantEvidence: ["m10-family-list", "m10-halil-last-page"] },
      choices: go("offer"),
    },
    {
      key: "offer",
      kind: "decision",
      title: t("Son Teklif", "The Final Offer"),
      body: t(
        "Kapı çalınıyor. Gelen bir kurye; elinde kalın, imzasız bir zarf ve bir telefon. “Hattın öbür ucunda biri sizi bekliyor,” diyor. Zarfın içinde tek cümle: “Liste için istediğiniz rakamı yazın.”",
        "A knock at the door. It is a courier, holding a thick unsigned envelope and a phone. “Someone is waiting for you at the other end of the line,” they say. One sentence in the envelope: “Name your figure for the list.”",
      ),
      hint: t("Koleksiyoncu pusulayı istemiyor; listeyi istiyor. Listede adresler var. Kimin kapısının çalınacağını düşün.", "The Collector does not want the compass; the Collector wants the list. The list holds addresses. Think whose door would be knocked on."),
      onEnter: { grantEvidence: ["m10-collector-offer"] },
      choices: [
        { key: "record-call", label: t("Telefonu al, dinle ve görüşmeyi Mira'nın tutanağına geçir", "Take the phone, listen, and have the call entered in Mira's record"), requires: { flags: ["at-museum"] }, lockedHint: t("Bunun için tutanağın açık olması, yani Mira'nın ofisinde olman gerekirdi.", "For this the record would have to be open: you would need to be in Mira's office."), effects: { setFlags: ["on-record"], trust: { mira: 1 }, score: 25 }, next: "archive" },
        { key: "refuse", label: t("Zarfı açmadan geri ver", "Hand the envelope back unopened"), effects: { setFlags: ["refused"], score: 15 }, next: "archive" },
        { key: "negotiate", label: t("Telefonu al: rakamı konuş", "Take the phone: talk figures"), effects: { setFlags: ["negotiated"], trust: { halil: -2, defne: -2 } }, next: "archive" },
        { key: "doors", label: t("Saha notunu göster: bu adlar hâlâ kapılarda yazıyor", "Show your field note: these names are still on the doors"), requires: { evidence: ["m10-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { setFlags: ["refused", "witnessed-doors"], trust: { halil: 1, defne: 1 }, score: 30 }, next: "archive" },
      ],
    },
    {
      key: "archive",
      kind: "decision",
      title: t("Liste", "The List"),
      body: t(
        "Kurye gidiyor. Masada kırk bir ad duruyor: bazıları çoktan göçmüş aileler, bazıları iki sokak ötede oturuyor. Halil Usta defterdeki satırı yüksek sesle okuyor: “Liste satılmaz. Sahibine değil, şehrine verilir. Vakti gelince.” Herkes sana bakıyor.",
        "The courier leaves. Forty-one names lie on the table: some of families long gone, some living two lanes away. Halil reads the ledger line aloud: “The list is not for sale. It is given not to an owner but to the city. When the time comes.” Everyone is looking at you.",
      ),
      variants: [
        {
          requires: { flags: ["negotiated"] },
          body: t(
            "Telefonu kapattığında oda sessiz. Rakam büyüktü; hâlâ kulağında. Halil Usta defteri kapatmış, Defne pencereden dışarı bakıyor. Masada kırk bir ad duruyor ve her biri bir kapı. Usta yine de son satırı okuyor: “Liste satılmaz.” Herkes sana bakıyor; bu kez başka türlü.",
            "When you put the phone down the room is silent. The figure was large; it is still in your ear. Halil has closed the ledger; Defne is looking out of the window. Forty-one names lie on the table, and each one is a door. The master reads the last line all the same: “The list is not for sale.” Everyone is looking at you; differently, this time.",
          ),
        },
      ],
      hint: t("“Şehrine vermek” ile “herkese ilan etmek” aynı şey değil. Adların sahipleri hâlâ yaşıyor olabilir.", "“Giving to the city” is not the same as “announcing to everyone”. The owners of those names may still be living."),
      choices: [
        { key: "museum-protected", label: t("Müzeye ver: adlar gizli kalsın, hikâye sergilensin, ailelere tek tek sorulsun", "Give it to the museum: names kept private, the story exhibited, each family asked in turn"), effects: { setFlags: ["given"], trust: { mira: 1, halil: 1, defne: 1 }, score: 30 }, next: "resolve" },
        { key: "publish-all", label: t("Tamamını yayımla: herkes bilsin", "Publish all of it: let everyone know"), effects: { setFlags: ["published"], trust: { selin: 1, halil: -1 }, score: 5 }, next: "resolve" },
        { key: "seal", label: t("Yeniden mühürle: vakti gelmedi", "Seal it again: the time has not come"), effects: { setFlags: ["sealed"], trust: { riza: 1 }, score: 10 }, next: "resolve" },
        { key: "sell", label: t("Rakamı kabul et", "Accept the figure"), requires: { flags: ["negotiated"] }, lockedHint: t("Masada konuşulmuş bir rakam yok.", "There is no figure on the table."), effects: { setFlags: ["sold"] }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Fener", "The Lantern"),
      body: t("Rıza feneri söndürüyor. Desen kayboluyor; tepsi yine yalnızca bir tepsi.", "Rıza puts out the lantern. The pattern vanishes; the tray is only a tray again."),
      routes: [
        { requires: { flags: ["sold"] }, next: "end-sold" },
        { requires: { flags: ["given"], notFlags: ["negotiated"], minTriumphs: 3 }, next: "end-open" },
        { requires: { flags: ["published"] }, next: "end-headlines" },
        { next: "end-sealed" },
      ],
    },
    {
      key: "end-open",
      kind: "ending",
      title: t("Açık Arşiv", "The Open Archive"),
      body: t(
        "Aylar sonra küçük bir sergi açılıyor: bir tepsi, altı tunç dilim, bir gemici feneri ve duvarda tek cümle: “Yedinci, bakanın elindeki ışıktır.” Adlar yazmıyor; ama kapısı çalınıp kendisine sorulan ailelerden on yedisi, büyükannelerinin sakladığı şeyi kendi adlarıyla sergiye vermiş. Rıza açılışa takım elbiseyle geliyor. Defne gülüyor. Halil Usta ilk kez dükkânı erken kapatmış. Yol boyunca doğru kararları verdin ve herkes burada.",
        "Months later a small exhibition opens: a tray, six bronze segments, a ship's lantern, and on the wall one sentence: “The seventh is the light in the beholder's hand.” No names are shown; but of the families whose doors were knocked on and who were asked, seventeen have given, under their own names, what their grandmothers kept. Rıza comes to the opening in a suit. Defne laughs. For the first time Halil has shut the shop early. You chose well along the way, and everyone is here.",
      ),
      ending: { key: "open", tone: "triumph", title: t("Açık Arşiv", "The Open Archive") },
      onEnter: { score: 50 },
    },
    {
      key: "end-sealed",
      kind: "ending",
      title: t("Özenle Mühürlü", "Sealed with Care"),
      body: t(
        "Liste güvende: ya yeniden mühürlendi ya da müzenin kasasında, ama yol boyunca kaybedilen güven yüzünden kimse daha ileri gitmeye cesaret edemiyor. Halil Usta tepsiyi camına geri asıyor. “Vakti gelince,” diyor. Belki bir sonraki kuşak, belki bir sonraki sen. Bazı sonlar, başka bir oyunun başlangıcıdır.",
        "The list is safe: sealed again, or in the museum's strongroom, but with trust lost along the way no one dares go further. Halil hangs the tray back in his window. “When the time comes,” he says. Perhaps the next generation; perhaps the next you. Some endings are the beginning of another game.",
      ),
      ending: { key: "sealed", tone: "bittersweet", title: t("Özenle Mühürlü", "Sealed with Care") },
      onEnter: { score: 20 },
    },
    {
      key: "end-headlines",
      kind: "ending",
      title: t("Manşetler", "Headlines"),
      body: t(
        "Selin'in haberi ülke gündeminde. Kırk bir ad, herkesin ekranında. İlk hafta üç ailenin kapısı gazetecilerle, iki ailenin kapısı “alıcılarla” doluyor. Bir yaşlı kadın, Mira'yı arayıp annesinin sandığını “artık evde tutmaya korktuğu için” vermek istediğini söylüyor. Hakikat ortaya çıktı; ama izin alınmadan.",
        "Selin's story is national news. Forty-one names are on everyone's screen. In the first week three families find journalists at their doors and two find “buyers”. An old woman calls Mira and says she wants to give up her mother's chest “because she is afraid to keep it at home now”. The truth is out; but without anyone's leave.",
      ),
      ending: { key: "headlines", tone: "bittersweet", title: t("Manşetler", "Headlines") },
      onEnter: { score: 10 },
    },
    {
      key: "end-sold",
      kind: "ending",
      title: t("Parça Parça", "Piece by Piece"),
      body: t(
        "Ödeme temiz ve hızlı geliyor. Sonraki aylarda Kaleiçi'nde kapılar çalınıyor; kibar insanlar, kalın zarflar. Halil Usta dükkânı kapatıp köyüne dönüyor. Defne'nin son mesajı tek satır: “Büyükannem kırk bir kişiye güvenmişti.” Pusula tamamlandı ve gösterdiği her şey, parça parça, satıldı.",
        "The payment arrives clean and fast. In the months that follow doors are knocked on in Kaleiçi; polite people, thick envelopes. Halil shuts the shop and goes back to his village. Defne's last message is one line: “My grandmother trusted forty-one people.” The compass was completed, and everything it pointed to was sold, piece by piece.",
      ),
      ending: { key: "sold", tone: "shadow", title: t("Parça Parça", "Piece by Piece") },
    },
  ],
};
