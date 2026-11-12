import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m01: MissionDef = {
  id: "m01-three-arches",
  chapter: 1,
  title: t("Üç Kemerin Gölgesi", "Shadow of the Three Arches"),
  synopsis: t(
    "İmzasız bir zarf, bir kömür kazıması ve tek satır: “Üç kemer, tek gölge.” İz, Hadrian Kapısı'nda başlıyor.",
    "An unsigned envelope, a charcoal rubbing and a single line: “Three arches, one shadow.” The trail begins at Hadrian's Gate.",
  ),
  premise: t(
    "Dr. Defne Aksoy'a gelen isimsiz zarfın içinden, hiçbir kataloğa uymayan bir işaretin kazıması çıkar. Zarfı kim bıraktı, işaret neyi gösteriyor? Bu hikâyedeki zarf, işaret ve kişiler tümüyle kurgudur.",
    "An anonymous envelope sent to Dr. Defne Aksoy holds the rubbing of a mark that matches no catalogue. Who left it, and what does it point to? The envelope, the mark and the people in this story are entirely fictional.",
  ),
  locationId: "hadrian-gate",
  characterIds: ["defne", "selin"],
  difficulty: 1,
  durationMin: 15,
  startScene: "intro",
  fieldEvidenceId: "m01-field",
  evidence: [
    { id: "m01-envelope", kind: "document", name: t("İmzasız zarf", "Unsigned envelope"), description: t("Pulsuz, elden bırakılmış. İçinde tek satır: “Üç kemer, tek gölge. İmparatorun girdiği yerden başla.”", "No stamp, delivered by hand. One line inside: “Three arches, one shadow. Start where the emperor entered.”") },
    { id: "m01-rubbing", kind: "object", name: t("Kömür kazıması", "Charcoal rubbing"), description: t("Bir fener ve altında yedi kısa çizgi. Defne'ye göre antik değil; yakın zamanda yapılmış.", "A lantern above seven short strokes. Not ancient, says Defne; made recently.") },
    { id: "m01-cart-grooves", kind: "observation", factId: "hadrian-paving", name: t("Tekerlek izleri", "Cart grooves"), description: t("Şeffaf zeminin altındaki Roma döşemesinde derin araba izleri. İzler eski kentin içine, limana doğru uzanıyor.", "Deep cart ruts in the Roman paving under the transparent floor. They run into the old city, toward the harbour.") },
    { id: "m01-selin-photo", kind: "photo", name: t("Selin'in fotoğrafı", "Selin's photograph"), description: t("Kapıyı ölçen iyi giyimli bir adam. Üç akşam, aynı saat.", "A well-dressed man measuring the gate. Three evenings, the same hour.") },
    { id: "m01-shadow-note", kind: "observation", name: t("Gölge notu", "Shadow note"), description: t("İkindi vakti orta kemerin gölgesi, sokağın karşısındaki küçük bir kahvenin kapısına düşüyor.", "In late afternoon the shadow of the middle arch falls on the door of a small café across the lane.") },
    { id: "m01-brass-token", kind: "object", name: t("Pirinç jeton “1/7”", "Brass token “1/7”"), description: t("Kahvecinin yıllardır sakladığı jeton. Bir yüzünde fener, öbür yüzünde 1/7 ve bir bağlama halkası numarası.", "A token the café owner kept for years. A lantern on one face; on the other, 1/7 and a mooring-ring number.") },
    { id: "m01-field", kind: "observation", name: t("Saha notu: üç kemer", "Field note: three arches"), description: t("Yerinde yaptığın eskiz: üç kemer, dört paye ve gölgenin gün içindeki yönü.", "Your on-site sketch: three arches, four pylons and the direction of the shadow through the day.") },
  ],
  links: [
    { a: "m01-envelope", b: "m01-shadow-note", relation: t("Zarftaki “tek gölge”, orta kemerin ikindi gölgesidir.", "The “one shadow” of the envelope is the afternoon shadow of the middle arch.") },
    { a: "m01-rubbing", b: "m01-brass-token", relation: t("Kazımadaki fener, jetonun üzerindeki fenerle aynı elden çıkmış.", "The lantern in the rubbing is by the same hand as the lantern on the token.") },
    { a: "m01-selin-photo", b: "m01-brass-token", relation: t("Fotoğraftaki adam da jetonu arıyordu, ama doğru soruyu bilmiyordu.", "The man in the photo was after the token too, but did not know the right question.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Zarf", "The Envelope"),
      body: t(
        "Defne seni kapının önünde bekliyor, elinde sararmış bir zarf. “Bu sabah kapımın altından atılmış,” diyor. “İçindeki işareti tanımıyorum. Tanımadığım bir şeyden hoşlanmam.” Zarfı sana uzatıyor.",
        "Defne is waiting for you at the gate with a yellowed envelope. “Pushed under my door this morning,” she says. “I do not recognise the mark inside. I dislike things I do not recognise.” She hands it to you.",
      ),
      characterId: "defne",
      onEnter: { grantEvidence: ["m01-envelope", "m01-rubbing"] },
      choices: go("where"),
    },
    {
      key: "where",
      kind: "decision",
      title: t("Nereden Başlamalı?", "Where to Begin?"),
      body: t(
        "Kemerlerin altından insanlar akıyor. Defne şeffaf zeminin başında eğilmiş bir şeye bakıyor. Sokağın karşısında, elinde fotoğraf makinesiyle genç bir kadın sizi izliyor.",
        "People stream beneath the arches. Defne is bent over the transparent floor, studying something. Across the lane a young woman with a camera is watching you both.",
      ),
      hint: t("İkisi de bir ipucu verir; biri taşa, öbürü insanlara bakar. Hangisine güveniyorsan ondan başla.", "Both lead to a clue; one looks at stone, the other at people. Start with whichever you trust."),
      choices: [
        { key: "paving", label: t("Defne'yle birlikte Roma döşemesini incele", "Study the Roman paving with Defne"), effects: { grantEvidence: ["m01-cart-grooves"], trust: { defne: 1 }, setFlags: ["methodical"], score: 10 }, next: "defne-talk" },
        { key: "watcher", label: t("Sizi izleyen kadınla konuş", "Speak to the woman watching you"), effects: { grantEvidence: ["m01-selin-photo"], trust: { selin: 1 }, setFlags: ["press"], score: 10 }, next: "selin-talk" },
      ],
    },
    {
      key: "defne-talk",
      kind: "dialogue",
      title: t("Taşın Söylediği", "What the Stone Says"),
      body: t(
        "“Tekerlek izlerine bak,” diyor Defne. “Bunlar gerçek; yüzyılların trafiği. Ama kazımadaki fener gerçek bir Roma işareti değil. Biri eski bir yerde yeni bir oyun oynuyor ve bizi bir yöne çağırıyor: içeri, limana doğru.”",
        "“Look at the cart grooves,” says Defne. “Those are real; centuries of traffic. But the lantern in the rubbing is no Roman mark. Someone is playing a new game in an old place and calling us one way: inward, toward the harbour.”",
      ),
      characterId: "defne",
      choices: go("shadow"),
    },
    {
      key: "selin-talk",
      kind: "dialogue",
      title: t("İzleyen", "The Watcher"),
      body: t(
        "“Selin Karaca,” diyor kadın, kartını uzatmadan. “Sizi değil, onu izliyorum.” Ekranında bir fotoğraf: kapının payesini şerit metreyle ölçen bir adam. “Üç akşamdır burada. Bir şey arıyor ama ne aradığını bildiğinden emin değilim.”",
        "“Selin Karaca,” the woman says, not offering a card. “I am not watching you, I am watching him.” A photo on her screen: a man measuring a pylon with a tape. “Three evenings now. He is looking for something, but I am not sure he knows what.”",
      ),
      characterId: "selin",
      choices: go("shadow"),
    },
    {
      key: "shadow",
      kind: "decision",
      title: t("Tek Gölge", "One Shadow"),
      body: t(
        "Güneş alçalıyor. Üç kemerin gölgesi kaldırıma uzanıyor; ortadaki, diğerlerinden daha uzun ve daha keskin. Zarftaki satır aklında.",
        "The sun is dropping. The shadows of the three arches stretch across the pavement; the middle one is longer and sharper than the others. The line from the envelope is in your mind.",
      ),
      hint: t("Zarf “tek gölge” diyor. Üç gölgeden hangisi ötekilerden ayrılıyor, ona bak.", "The envelope says “one shadow”. Look at which of the three stands apart."),
      choices: [
        { key: "wait", label: t("Bekle ve orta kemerin gölgesini izle", "Wait and follow the shadow of the middle arch"), effects: { grantEvidence: ["m01-shadow-note"], setFlags: ["patient"], score: 15 }, next: "cafe" },
        { key: "tail", label: t("Fotoğraftaki adamı uzaktan takip et", "Follow the man from the photo at a distance"), requires: { evidence: ["m01-selin-photo"] }, lockedHint: t("Önce Selin'in fotoğrafını görmen gerekir.", "You need to have seen Selin's photograph first."), effects: { setFlags: ["tailing"], trust: { selin: 1 }, score: 5 }, next: "cafe" },
        { key: "sketch", label: t("Saha eskizindeki gölge yönüyle karşılaştır", "Compare with the shadow bearing in your field sketch"), requires: { evidence: ["m01-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { grantEvidence: ["m01-shadow-note"], setFlags: ["patient"], score: 25 }, next: "cafe" },
      ],
    },
    {
      key: "cafe",
      kind: "narrative",
      title: t("Kahvenin Kapısı", "The Café Door"),
      body: t(
        "Gölgenin ucu küçük bir kahvenin eşiğinde duruyor. Yaşlı kahveci, gölgeyi sorduğunu duyunca tezgâhın altından bir kutu çıkarıyor. “Babam bırakmıştı,” diyor. “Gölgeyi sorana ver, demişti. Kırk yıldır soran olmadı.” Avucuna pirinç bir jeton koyuyor.",
        "The tip of the shadow rests on the threshold of a small café. Hearing you ask about the shadow, the old owner takes a box from under the counter. “My father left it,” he says. “Give it to whoever asks about the shadow. Forty years and nobody asked.” He puts a brass token in your palm.",
      ),
      variants: [
        {
          requires: { flags: ["tailing"] },
          body: t(
            "Adam küçük bir kahveden çıkıp kalabalığa karışıyor. İçeri giriyorsun. “O da bir şey sordu,” diyor yaşlı kahveci, “ama yanlış soruyu sordu. Sen neyi soracaksın?” Zarftaki satırı söylüyorsun. Adam gülümsüyor ve tezgâhın altından pirinç bir jeton çıkarıyor.",
            "The man leaves a small café and melts into the crowd. You go in. “He asked something too,” says the old owner, “but it was the wrong question. What will you ask?” You speak the line from the envelope. He smiles and takes a brass token from under the counter.",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m01-brass-token"] },
      choices: go("token"),
    },
    {
      key: "token",
      kind: "decision",
      title: t("Jeton", "The Token"),
      body: t(
        "Jetonun bir yüzünde kazımadaki fener, öbür yüzünde “1/7” ve bir numara var. Defne belgelemek istiyor. Selin bir haber kokusu alıyor. Sen ise cebinde ağır bir sır taşıyorsun.",
        "On one face of the token is the lantern from the rubbing; on the other, “1/7” and a number. Defne wants it documented. Selin smells a story. And you are carrying a heavy secret in your pocket.",
      ),
      hint: t("Bu ilk parça; altısı daha var. Şimdi kimin bileceği, sonrasında kimin peşine düşeceğini belirler.", "This is the first piece; six remain. Who knows now decides who will be on the trail later."),
      choices: [
        { key: "document", label: t("Defne'yle birlikte belgele ve kaydet", "Document and register it with Defne"), effects: { setFlags: ["documented"], trust: { defne: 2 }, score: 20 }, next: "resolve" },
        { key: "publish", label: t("Selin'in kısa bir haber yapmasına izin ver", "Let Selin run a short story"), effects: { setFlags: ["published"], trust: { selin: 2 }, score: 5 }, next: "resolve" },
        { key: "keep", label: t("Şimdilik kimseye söyleme", "Tell no one for now"), effects: { setFlags: ["secret"] }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Akşam", "Evening"),
      body: t("Kemerlerin gölgesi tek bir karanlığa karışıyor. Bugün verdiğin karar, yarın kimin seninle yürüyeceğini belirleyecek.", "The shadows of the arches merge into a single dark. What you decided today will settle who walks with you tomorrow."),
      routes: [
        { requires: { flags: ["documented"] }, next: "end-record" },
        { requires: { flags: ["published"] }, next: "end-headline" },
        { next: "end-pocket" },
      ],
    },
    {
      key: "end-record",
      kind: "ending",
      title: t("Kayıt Altında", "On the Record"),
      body: t(
        "Defne jetonu ölçüyor, fotoğraflıyor, deftere işliyor. “Artık kaybolamaz,” diyor. “Kaybolsa bile var olduğu bilinir.” Jetondaki numara bir bağlama halkasına ait. Yarın limana iniyorsunuz.",
        "Defne measures the token, photographs it, enters it in the register. “Now it cannot vanish,” she says. “Even if it does, it will be known to have existed.” The number on the token belongs to a mooring ring. Tomorrow you go down to the harbour.",
      ),
      ending: { key: "record", tone: "triumph", title: t("Kayıt Altında", "On the Record") },
      onEnter: { score: 30 },
    },
    {
      key: "end-headline",
      kind: "ending",
      title: t("Manşet", "Headline"),
      body: t(
        "Selin'in haberi gece yarısı yayında: “Kaleiçi'nde gizemli jeton.” Sabah telefonun çalıyor; arayan numara gizli. Bir ses, kibarca, jetonla ilgilendiğini söylüyor. Artık yalnız olmadığını biliyorsun.",
        "Selin's story is live by midnight: “Mystery token in Kaleiçi.” In the morning your phone rings; the number is withheld. A voice says, politely, that it is interested in the token. You know now that you are not alone.",
      ),
      ending: { key: "headline", tone: "bittersweet", title: t("Manşet", "Headline") },
      onEnter: { score: 15 },
    },
    {
      key: "end-pocket",
      kind: "ending",
      title: t("Cepteki Sır", "A Secret in the Pocket"),
      body: t(
        "Jeton cebinde, kimseye söylemedin. Eve yürürken arkanda aynı adımları iki kez duyuyorsun. Belgelenmemiş bir şeyin tek tanığı olmak, sandığından daha yalnız bir iş.",
        "The token is in your pocket and you have told no one. Walking home you hear the same footsteps behind you twice. Being the only witness to an undocumented thing is lonelier work than you thought.",
      ),
      ending: { key: "pocket", tone: "shadow", title: t("Cepteki Sır", "A Secret in the Pocket") },
    },
  ],
};
