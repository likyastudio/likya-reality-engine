import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m08: MissionDef = {
  id: "m08-letter-unburnt",
  chapter: 8,
  title: t("Yanmayan Mektup", "The Letter That Would Not Burn"),
  synopsis: t(
    "Olympos'ta, dere kıyısındaki bir pansiyonun emanet dolabından 1958 tarihli bir teneke kutu çıkıyor. İçindeki mektup Defne'yi susturuyor.",
    "At Olympos a tin dated 1958 turns up in the safekeeping cupboard of a guesthouse by the stream. The letter inside silences Defne.",
  ),
  premise: t(
    "Son Fener Bekçisi, beşinci parçanın yerini bir mektupla torununa bırakmış. Torun, Defne'nin ta kendisi; ve bunu sana söylememiş. Mektup, kutu ve aile bağı kurgudur.",
    "The last Lantern Keeper left the whereabouts of the fifth fragment in a letter to her grandchild. That grandchild is Defne herself, and she never told you. The letter, the tin and the family tie are fictional.",
  ),
  locationId: "olympos",
  characterIds: ["defne", "riza", "mira"],
  difficulty: 2,
  durationMin: 20,
  startScene: "intro",
  fieldEvidenceId: "m08-field",
  evidence: [
    { id: "m08-tin-box", kind: "object", name: t("Teneke kutu, 1958", "Tin box, 1958"), description: t("Kapağı balmumuyla mühürlenmiş bisküvi kutusu. Pansiyon sahibi: “Annem ‘soran olursa ver’ demişti.”", "A biscuit tin sealed with wax. The guesthouse owner: “My mother said to give it to whoever asked.”") },
    { id: "m08-letter", kind: "document", name: t("Mektup", "The letter"), description: t("“Sevgili torunum, okumayı öğrendiğin gün bunu da okuyacaksın. Beşinci, kayıkçının ailesinde. Onlara para değil, soru götür.”", "“My dear grandchild, the day you learn to read you will read this too. The fifth is with the boatman's family. Bring them a question, not money.”") },
    { id: "m08-defne-confession", kind: "testimony", name: t("Defne'nin itirafı", "Defne's confession"), description: t("“El yazısını zarfı gördüğüm gün tanıdım. Emin olmadan söylemek istemedim. Bu bir özür değil.”", "“I knew the handwriting the day I saw the envelope. I did not want to say until I was sure. This is not an apology.”") },
    { id: "m08-stream-path", kind: "observation", name: t("Dere patikası", "The stream path"), description: t("İşaretli patika derenin kuzey yakasından sahile iner. Mektubun kenarındaki küçük harita aynı yolu çiziyor.", "The marked path follows the north bank of the stream down to the beach. A small map in the letter's margin traces the same way.") },
    { id: "m08-pirate-note", kind: "document", factId: "olympos-zeniketes", name: t("Korsan notu", "Note on the pirates"), description: t("Defne'nin notu: Zeniketes ve Roma kuşatması belgeli; “korsan hazinesi” söylentisi ise Koleksiyoncu'nun kataloğuna süs.", "Defne's note: Zeniketes and the Roman siege are documented; the “pirate treasure” rumour is decoration for the Collector's catalogue.") },
    { id: "m08-fragment-5", kind: "object", name: t("Pusula parçası “5/7”", "Compass fragment “5/7”"), description: t("Kaptan Rıza'nın kırk yıldır kayığının pusula dolabında taşıdığı tunç dilim.", "The bronze segment Captain Rıza has carried in his boat's compass locker for forty years.") },
    { id: "m08-field", kind: "observation", name: t("Saha notu: iki yaka", "Field note: two banks"), description: t("Derenin iki yakasındaki işaretli yolları ve sahile çıkış noktasını çizdin.", "You drew the marked paths on both banks of the stream and where they come out on the beach.") },
  ],
  links: [
    { a: "m08-tin-box", b: "m08-letter", relation: t("Mektup, kutunun balmumu mührü sayesinde altmış yıl bozulmadan kalmış.", "Thanks to the tin's wax seal the letter lasted sixty years unspoiled.") },
    { a: "m08-letter", b: "m08-defne-confession", relation: t("Mektubun “torunum” dediği kişi Defne.", "The “grandchild” of the letter is Defne.") },
    { a: "m08-letter", b: "m08-fragment-5", relation: t("“Kayıkçının ailesi”: beşinci parça baştan beri Rıza'daydı.", "“The boatman's family”: the fifth fragment was with Rıza all along.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Dere Kıyısı", "By the Stream"),
      body: t(
        "Defne seni patikanın başındaki eski pansiyona getiriyor; nedenini söylemiyor. Sahibi, onu görünce bir şey demeden emanet dolabını açıyor ve balmumuyla mühürlü bir teneke kutu çıkarıyor. Defne'nin elleri hafifçe titriyor.",
        "Defne brings you to an old guesthouse at the head of the path and does not say why. The owner, seeing her, opens the safekeeping cupboard without a word and takes out a tin sealed with wax. Defne's hands are shaking slightly.",
      ),
      characterId: "defne",
      onEnter: { grantEvidence: ["m08-tin-box", "m08-pirate-note"] },
      choices: go("letter"),
    },
    {
      key: "letter",
      kind: "decision",
      title: t("El Yazısı", "The Handwriting"),
      body: t(
        "Kutunun içinde tek bir mektup. Defne ilk satırı okuyup duruyor. “Bu büyükannemin yazısı,” diyor. “Zarfı gördüğüm gün tanımıştım. Sana söylemedim.” Derenin sesi dışında hiçbir şey duyulmuyor.",
        "Inside the tin is a single letter. Defne reads the first line and stops. “This is my grandmother's hand,” she says. “I knew it the day I saw the envelope. I did not tell you.” Nothing can be heard but the stream.",
      ),
      characterId: "defne",
      hint: t("Defne kanıtsız konuşmaz; kendi ailesi için bile. Ona nasıl karşılık verdiğin, mektubun geri kalanını nasıl paylaşacağını belirler.", "Defne does not speak without evidence, even about her own family. How you answer decides how she shares the rest of the letter."),
      onEnter: { grantEvidence: ["m08-letter", "m08-defne-confession"] },
      choices: [
        { key: "understand", label: t("“Emin olmak istedin. Anlıyorum.”", "“You wanted to be sure. I understand.”"), effects: { trust: { defne: 2 }, setFlags: ["reconciled"], score: 20 }, next: "path" },
        { key: "distance", label: t("“Bunu sonra konuşuruz. Mektup ne diyor?”", "“We will talk about that later. What does the letter say?”"), effects: { trust: { defne: 0 }, setFlags: ["professional"], score: 10 }, next: "path" },
        { key: "anger", label: t("“Baştan beri biliyordun ve beni kullandın.”", "“You knew from the start and you used me.”"), effects: { trust: { defne: -2 }, setFlags: ["bitter"] }, next: "path" },
      ],
    },
    {
      key: "path",
      kind: "narrative",
      title: t("Patika", "The Path"),
      body: t(
        "Mektubu derenin kıyısında, işaretli patikada yürüyerek okuyorsunuz. Kenarında küçük bir harita: aynı patika, aynı dere, sahile çıkış. Ve bir cümle: “Beşinci, kayıkçının ailesinde. Onlara para değil, soru götür.” Defne duruyor. “Kayıkçı,” diyor. “Tabii ki.”",
        "You read the letter walking the marked path beside the stream. In its margin is a small map: the same path, the same stream, the way out to the beach. And a sentence: “The fifth is with the boatman's family. Bring them a question, not money.” Defne stops. “The boatman,” she says. “Of course.”",
      ),
      variants: [
        {
          requires: { flags: ["bitter"] },
          body: t(
            "Defne mektubu sana uzatıp birkaç adım önden yürüyor. Kenardaki küçük harita aynı patikayı çiziyor. Bir cümlenin altı çizili: “Beşinci, kayıkçının ailesinde. Onlara para değil, soru götür.” Sahile vardığınızda Defne denize bakıyor ve yalnızca “Kayıkçı” diyor.",
            "Defne hands you the letter and walks a few paces ahead. The small map in the margin traces the same path. One sentence is underlined: “The fifth is with the boatman's family. Bring them a question, not money.” When you reach the beach Defne looks at the sea and says only: “The boatman.”",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m08-stream-path"] },
      choices: go("verify"),
    },
    {
      key: "verify",
      kind: "decision",
      title: t("Önce Ne?", "What First?"),
      body: t("Rıza bir telefon uzaklığında. Ama elinizdeki, altmış yıllık bir kâğıt ve bir ailenin sözü.", "Rıza is a phone call away. But what you hold is a sixty-year-old sheet of paper and one family's word."),
      hint: t("Rıza ‘isteyene değil, sorana ver’ demişti. Mektup da para değil, soru götürmeni söylüyor.", "Rıza said: give it to the one who asks, not the one who wants. The letter, too, tells you to bring a question, not money."),
      choices: [
        { key: "authenticate", label: t("Önce Mira'dan mektubun kâğıdını ve mürekkebini doğrulamasını iste", "First ask Mira to verify the letter's paper and ink"), effects: { setFlags: ["authenticated"], trust: { mira: 1, defne: 1 }, score: 20 }, next: "riza" },
        { key: "call", label: t("Rıza'yı hemen ara", "Call Rıza at once"), effects: { setFlags: ["rushed"], trust: { riza: -1 }, score: 5 }, next: "riza" },
        { key: "banks", label: t("Saha notuyla mektuptaki haritayı karşılaştır, sonra git", "Check the letter's map against your field note, then go"), requires: { evidence: ["m08-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { setFlags: ["authenticated"], trust: { defne: 1 }, score: 25 }, next: "riza" },
      ],
    },
    {
      key: "riza",
      kind: "dialogue",
      title: t("Pusula Dolabı", "The Compass Locker"),
      body: t(
        "Ertesi sabah limanda Rıza sizi bekliyor; mektubu okuyunca uzun süre susuyor. Sonra kayığın pusula dolabını açıyor. İçinde, kırk yıldır orada duran tunç bir dilim: 5/7. “Babam ‘isteyene değil, sorana ver’ dedi,” diyor. “Siz hangisisiniz?”",
        "Next morning Rıza is waiting at the harbour; reading the letter, he is silent a long while. Then he opens the boat's compass locker. In it, where it has lain forty years, a bronze segment: 5/7. “My father said: give it to the one who asks, not the one who wants,” he says. “Which are you?”",
      ),
      variants: [
        {
          requires: { flags: ["rushed"] },
          body: t(
            "Rıza telefonda kısa konuşuyor: “Sabah gel. Yüz yüze.” Ertesi gün mektubu okuyor, kâğıdı ışığa tutuyor, sana bakıyor. “Acele edenin elinden çok şey kaydı,” diyor. Yine de pusula dolabını açıyor: 5/7. “Babam ‘isteyene değil, sorana ver’ dedi. Sen hangisisin, hâlâ bilmiyorum.”",
            "On the phone Rıza is brief: “Come in the morning. Face to face.” Next day he reads the letter, holds the paper to the light, looks at you. “Much has slipped through hurried hands,” he says. Still he opens the compass locker: 5/7. “My father said: give it to the one who asks, not the one who wants. Which you are, I still do not know.”",
          ),
        },
      ],
      characterId: "riza",
      onEnter: { grantEvidence: ["m08-fragment-5"] },
      choices: go("persuade"),
    },
    {
      key: "persuade",
      kind: "decision",
      title: t("Kırk Yıllık Emanet", "Forty Years in Keeping"),
      body: t("Rıza parçayı avucunda tartıyor. “Bunu bırakırsam, babamdan kalan son şeyi de bırakmış olurum,” diyor. Defne bir şey demiyor; karar onun değil.", "Rıza weighs the fragment in his palm. “If I let this go, I let go the last thing I have of my father,” he says. Defne says nothing; the decision is not hers."),
      characterId: "riza",
      hint: t("Rıza'dan bir şey almaya çalışma. Ona, emanetin onun adıyla kayda geçebileceğini göster.", "Do not try to take something from Rıza. Show him the trust can go on record under his name."),
      choices: [
        { key: "mediate", label: t("Mira'yla buluştur: parça onun adıyla, “emanetçi” kaydıyla müzeye geçsin", "Bring him to Mira: let it go to the museum under his name, recorded as its “keeper”"), effects: { setFlags: ["mediated"], trust: { riza: 2, mira: 1 }, score: 25 }, next: "resolve" },
        { key: "let-keep", label: t("“Sende kalsın. Yeri belli olsun, yeter.”", "“Keep it. It is enough that we know where it is.”"), effects: { setFlags: ["left"], trust: { riza: 1 }, score: 10 }, next: "resolve" },
        { key: "insist", label: t("“Yasa açık: bunu teslim etmek zorundasın.”", "“The law is clear: you have to hand it over.”"), effects: { setFlags: ["insisted"], trust: { riza: -2 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Sabah Limanı", "The Morning Harbour"),
      body: t("Martılar mendireğin üstünde dönüyor.", "Gulls wheel above the breakwater."),
      routes: [
        { requires: { flags: ["mediated"], notFlags: ["bitter"] }, next: "end-name" },
        { requires: { flags: ["insisted"] }, next: "end-closed" },
        { next: "end-locker" },
      ],
    },
    {
      key: "end-name",
      kind: "ending",
      title: t("Kendi Adıyla", "Under His Own Name"),
      body: t(
        "Mira tutanağı yüksek sesle okuyor: “Emanetçi: Rıza, kayıkçı.” Rıza imzalıyor, sonra parçayı kendi eliyle kutuya koyuyor. Defne ona büyükannesinin mektubunu uzatıyor: “Bu da sende kalsın.” Beş parça kayıtta. Altıncı için Teoman'dan bir sesli mesaj var: konuşmak istiyor.",
        "Mira reads the record aloud: “Keeper: Rıza, boatman.” Rıza signs, then places the fragment in the box with his own hands. Defne holds out her grandmother's letter to him: “You keep this.” Five fragments are on record. About the sixth there is a voice message from Teoman: he wants to talk.",
      ),
      ending: { key: "name", tone: "triumph", title: t("Kendi Adıyla", "Under His Own Name") },
      onEnter: { score: 30 },
    },
    {
      key: "end-locker",
      kind: "ending",
      title: t("Pusula Dolabında", "In the Compass Locker"),
      body: t(
        "Parça kayığın pusula dolabında kalıyor ya da kayda geçiyor ama aranızdaki bir şey eksik. Rıza çayını içiyor, Defne denize bakıyor. Yerini biliyorsunuz; şimdilik yeter. Telefonunda Teoman'dan bir sesli mesaj var.",
        "The fragment stays in the boat's compass locker, or goes on record with something between you left unmended. Rıza drinks his tea, Defne looks at the sea. You know where it is; for now that is enough. There is a voice message from Teoman on your phone.",
      ),
      ending: { key: "locker", tone: "bittersweet", title: t("Pusula Dolabında", "In the Compass Locker") },
      onEnter: { score: 10 },
    },
    {
      key: "end-closed",
      kind: "ending",
      title: t("Kapanan Dolap", "The Locker Shut"),
      body: t(
        "Rıza dolabı kapatıp kilidi çeviriyor. “Yasayı bana kırk yıldır bu emaneti taşıyan birine anlatır gibi anlat,” diyor, “hırsıza anlatır gibi değil.” Kayığını çözüp açılıyor. Defne sana bakmıyor. Telefonun titriyor: Teoman.",
        "Rıza shuts the locker and turns the key. “Explain the law to me as to a man who has carried this trust for forty years,” he says, “not as to a thief.” He casts off and puts out. Defne does not look at you. Your phone buzzes: Teoman.",
      ),
      ending: { key: "closed", tone: "shadow", title: t("Kapanan Dolap", "The Locker Shut") },
    },
  ],
};
