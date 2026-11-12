import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m03: MissionDef = {
  id: "m03-eight-flutes",
  chapter: 3,
  title: t("Sekiz Yivin Şifresi", "Cipher of the Eight Flutes"),
  synopsis: t(
    "Filigrandaki sekiz çizgi Yivli Minare'yi gösteriyor. Minarenin gölgesindeki bakırcı dükkânında, dedesinden kalma bir tepsi ve konuşmayan bir usta var.",
    "Eight lines in the watermark point to the Fluted Minaret. In a coppersmith's shop in its shadow there is a tray from a grandfather's time and a master who does not talk.",
  ),
  premise: t(
    "Halil Usta'nın dedesi, 1937'de bir “bekçi” için sekiz dilimli bir tepsi dövmüş. Tepsi bir şifre çarkıdır. Usta, tepsi, atölye defteri ve pusula parçaları kurgudur.",
    "In 1937 Halil's grandfather beat an eight-segment tray for a certain “keeper”. The tray is a cipher wheel. The master, the tray, the workshop ledger and the compass fragments are fictional.",
  ),
  locationId: "yivli-minare",
  characterIds: ["halil", "defne", "selin"],
  difficulty: 2,
  durationMin: 20,
  startScene: "intro",
  fieldEvidenceId: "m03-field",
  evidence: [
    { id: "m03-eight-count", kind: "observation", factId: "yivli-eight", name: t("Sekiz yiv", "Eight flutes"), description: t("Minarenin tuğla gövdesini saydın: sekiz yiv. Filigrandaki sekiz çizgiyle aynı sayı.", "You counted the minaret's brick body: eight flutes. The same number as the lines in the watermark.") },
    { id: "m03-copper-tray", kind: "object", name: t("Sekiz dilimli tepsi", "Eight-segment tray"), description: t("Kenarı sekiz dilime bölünmüş bakır tepsi. Her dilimde bir harf, ortasında bir fener.", "A copper tray with its rim divided into eight segments. A letter in each, a lantern at the centre.") },
    { id: "m03-workshop-ledger", kind: "document", name: t("Atölye defteri, 1937", "Workshop ledger, 1937"), description: t("“Bekçi için sekiz dilimli tepsi, bedeli alınmadı.” Altında bir fener ve “2/7”.", "“Eight-segment tray for the keeper, no charge.” Beneath it a lantern and “2/7”.") },
    { id: "m03-apprentice-tale", kind: "testimony", name: t("Çırağın hatırladığı", "What the apprentice recalls"), description: t("Komşu dükkândaki eski çırak: “Usta o tepsiyi hiç satmadı. Her yıl aynı gün parlatırdı.”", "The old apprentice next door: “The master never sold that tray. He polished it on the same day every year.”") },
    { id: "m03-cipher-word", kind: "document", name: t("Çözülen söz", "The decoded phrase"), description: t("Tepsiyi sekizer sekizer çevirince çıkan söz: “Fısıltının tırmandığı yer.”", "The phrase the tray gives when turned by eights: “Where the whisper climbs.”") },
    { id: "m03-fragment-2", kind: "object", name: t("Pusula parçası “2/7”", "Compass fragment “2/7”"), description: t("Tepsinin çift tabanından çıkan, kenarı dişli tunç bir dilim.", "A toothed bronze segment taken from the tray's double base.") },
    { id: "m03-field", kind: "observation", name: t("Saha notu: gövde", "Field note: the shaft"), description: t("Avludan çizdiğin eskiz: kare kaide, sekiz yiv ve her yivin baktığı yön.", "Your sketch from the courtyard: square base, eight flutes and the direction each one faces.") },
  ],
  links: [
    { a: "m03-eight-count", b: "m03-copper-tray", relation: t("Tepsinin sekiz dilimi, minarenin sekiz yivini taklit ediyor.", "The tray's eight segments mirror the minaret's eight flutes.") },
    { a: "m03-copper-tray", b: "m03-cipher-word", relation: t("Tepsi bir şifre çarkı; anahtarı sekiz.", "The tray is a cipher wheel; its key is eight.") },
    { a: "m03-workshop-ledger", b: "m03-fragment-2", relation: t("Defterdeki “2/7” kaydı, tepsinin içine saklanan parçayı anlatıyor.", "The “2/7” entry in the ledger describes the fragment hidden inside the tray.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Minarenin Gölgesi", "The Minaret's Shadow"),
      body: t(
        "Avluda başını kaldırıp sayıyorsun: kırmızı tuğlada sekiz yiv. Minarenin gölgesinin düştüğü sokakta çekiç sesi var. Dükkânın camında tek bir tepsi asılı; kenarı sekiz dilim.",
        "In the courtyard you lift your head and count: eight flutes in red brick. From the lane where the minaret's shadow falls comes the sound of a hammer. A single tray hangs in the shop window, its rim in eight segments.",
      ),
      onEnter: { grantEvidence: ["m03-eight-count"] },
      choices: go("workshop"),
    },
    {
      key: "workshop",
      kind: "decision",
      title: t("Halil Usta", "Master Halil"),
      body: t("Usta çekici bırakmıyor. Tezgâhta yarım bir sahan, yerde talaş. Sana baktı mı, bakmadı mı; emin değilsin.", "The master does not put down his hammer. A half-made pan on the bench, shavings on the floor. Whether he has looked at you or not, you cannot tell."),
      characterId: "halil",
      hint: t("Halil Usta fiyat sorana hikâye anlatmaz. Önce işe, sonra söze bakar.", "Halil tells no stories to those who ask a price. He looks to the work first, the talk after."),
      choices: [
        { key: "help", label: t("Konuşma; körüğü çek ve bekle", "Say nothing; work the bellows and wait"), effects: { trust: { halil: 2 }, grantEvidence: ["m03-copper-tray"], setFlags: ["worked"], score: 20 }, next: "tray" },
        { key: "buy", label: t("Camdaki tepsinin fiyatını sor", "Ask the price of the tray in the window"), effects: { trust: { halil: -1 }, grantEvidence: ["m03-apprentice-tale"], setFlags: ["asked-price"] }, next: "tray" },
        { key: "show", label: t("Filigranı anlat ve sekiz çizgiyi göster", "Describe the watermark and show the eight lines"), effects: { trust: { halil: 1 }, grantEvidence: ["m03-copper-tray"], score: 10 }, next: "tray" },
      ],
    },
    {
      key: "tray",
      kind: "dialogue",
      title: t("Tepsi", "The Tray"),
      body: t(
        "Halil Usta tepsiyi camdan indirip tezgâha koyuyor. “Dedem dövdü,” diyor. “Satılık değil. Çevir bak.” Kenardaki sekiz dilim parmağının altında dönüyor; her dilimde bir harf.",
        "Halil takes the tray down from the window and sets it on the bench. “My grandfather beat it,” he says. “Not for sale. Turn it and see.” The eight rim segments move under your finger, a letter in each.",
      ),
      variants: [
        {
          requires: { flags: ["asked-price"] },
          body: t(
            "“Satılık değil,” diyor usta ve işine dönüyor. Kapıda, komşu dükkânın yaşlı çırağı seni durduruyor: “O tepsiyi kimseye satmadı. Fiyat sorma; say. Minareyi say, tepsiyi say.” İçeri döndüğünde usta tepsiyi tezgâha koymuş, bekliyor.",
            "“Not for sale,” says the master, and goes back to work. At the door the old apprentice from the next shop stops you: “He never sold that tray to anyone. Do not ask the price; count. Count the minaret, count the tray.” When you turn back the master has set the tray on the bench and is waiting.",
          ),
        },
      ],
      characterId: "halil",
      onEnter: { grantEvidence: ["m03-copper-tray"] },
      choices: go("decode"),
    },
    {
      key: "decode",
      kind: "decision",
      title: t("Çark", "The Wheel"),
      body: t("Harfler anlamsız bir sırada. Tepsi bir şifre çarkı olmalı; ama kaçar kaçar çevireceksin?", "The letters are in no sensible order. The tray must be a cipher wheel; but by how many do you turn it?"),
      hint: t("Anahtar dükkânın içinde değil, dışında. Başını kaldırınca gördüğün şeyi say.", "The key is not inside the shop but outside it. Count what you see when you lift your head."),
      choices: [
        { key: "eight", label: t("Sekizer sekizer çevir: minarenin yiv sayısı", "Turn it by eights: the number of flutes"), requires: { evidence: ["m03-eight-count"] }, effects: { grantEvidence: ["m03-cipher-word"], setFlags: ["decoded"], score: 25 }, next: "ledger" },
        { key: "seven", label: t("Yedişer yedişer çevir: yedi parça", "Turn it by sevens: seven fragments"), effects: { setFlags: ["guessed"], score: 0 }, next: "ledger" },
        { key: "bearing", label: t("Saha eskizindeki yiv yönleriyle hizala", "Align it with the flute bearings in your field sketch"), requires: { evidence: ["m03-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { grantEvidence: ["m03-cipher-word"], setFlags: ["decoded"], score: 30 }, next: "ledger" },
      ],
    },
    {
      key: "ledger",
      kind: "narrative",
      title: t("Atölye Defteri", "The Workshop Ledger"),
      body: t(
        "Harfler yerine oturuyor: “Fısıltının tırmandığı yer.” Halil Usta ilk kez gülümsüyor ve raftan kalın bir defter indiriyor. 1937 sayfasında tek satır ve bir fener. Sonra tepsiyi ters çevirip tabanını tırnağıyla yokluyor; çift taban açılıyor.",
        "The letters fall into place: “Where the whisper climbs.” Halil smiles for the first time and takes a thick ledger down from the shelf. On the page for 1937, one line and a lantern. Then he turns the tray over and feels the base with a fingernail; the double base opens.",
      ),
      variants: [
        {
          requires: { flags: ["guessed"] },
          body: t(
            "Harfler saçmalıyor. Usta bir süre izliyor, sonra tepsiyi elinden alıp kendisi çeviriyor; sekizer sekizer. “Dışarı bakmadan içeriyi çözemezsin,” diyor. Raftan kalın bir defter indiriyor: 1937, tek satır ve bir fener. Sözü sana söylemiyor ama tepsinin çift tabanını açıyor.",
            "The letters make nonsense. The master watches a while, then takes the tray from you and turns it himself, by eights. “You cannot solve the inside without looking outside,” he says. He takes a thick ledger from the shelf: 1937, one line and a lantern. He does not tell you the phrase, but he opens the tray's double base.",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m03-workshop-ledger", "m03-fragment-2"] },
      choices: go("custody"),
    },
    {
      key: "custody",
      kind: "decision",
      title: t("Emanet", "The Trust"),
      body: t(
        "Avucunda dişli kenarlı tunç bir dilim: 2/7. “Dedem bunu saklamam için bıraktı,” diyor usta. “Ben de yaşlandım. Ne olacak bu şimdi?”",
        "In your palm lies a toothed bronze segment: 2/7. “My grandfather left this for me to keep,” says the master. “Now I am old too. What happens to it?”",
      ),
      characterId: "halil",
      hint: t("Emanet, sahibinin elinden çıkınca kaybolmamalı. Kimde durduğu kadar, kimin bildiği de önemli.", "A trust should not be lost when it leaves its keeper's hands. Who knows of it matters as much as who holds it."),
      choices: [
        { key: "register", label: t("Defne'yle belgeleyip ustada bırak", "Document it with Defne and leave it with the master"), requires: { minTrust: { halil: 1 } }, lockedHint: t("Usta sana bu kadar güvenmiyor.", "The master does not trust you that far."), effects: { setFlags: ["registered"], trust: { halil: 1, defne: 1 }, score: 25 }, next: "resolve" },
        { key: "take", label: t("Parçayı yanına al", "Take the fragment with you"), effects: { setFlags: ["taken"], score: 5 }, next: "resolve" },
        { key: "story", label: t("Selin'e haber ver: bu bir hikâye", "Tell Selin: this is a story"), effects: { setFlags: ["leaked"], trust: { halil: -1, selin: 1 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Kepenk", "Shutters"),
      body: t("Akşam ezanı avluya yayılırken usta kepengi indiriyor.", "As the evening call to prayer spreads over the courtyard, the master pulls down the shutter."),
      routes: [
        { requires: { flags: ["registered", "decoded"] }, next: "end-keeper" },
        { requires: { flags: ["leaked"] }, next: "end-crowd" },
        { next: "end-half" },
      ],
    },
    {
      key: "end-keeper",
      kind: "ending",
      title: t("Yeni Bekçi", "A New Keeper"),
      body: t(
        "Defne parçayı ölçüp fotoğraflıyor; usta onu yeniden tepsinin tabanına yerleştiriyor. “Artık iki kişi biliyor,” diyor Halil, “üç, deftere yazıldıysa.” Elinde bir söz var: fısıltının tırmandığı yer. Bu bölgede fısıltının en üst sıraya ulaştığı tek bir yapı biliyorsun.",
        "Defne measures and photographs the fragment; the master sets it back in the base of the tray. “Now two people know,” says Halil, “three, if it is written down.” You hold a phrase: where the whisper climbs. You know of one building in this region where a whisper reaches the highest row.",
      ),
      ending: { key: "keeper", tone: "triumph", title: t("Yeni Bekçi", "A New Keeper") },
      onEnter: { score: 30 },
    },
    {
      key: "end-half",
      kind: "ending",
      title: t("Yarım Anahtar", "Half a Key"),
      body: t(
        "Dükkândan çıkarken elinde ya parça var ya söz; ikisi birden değil ya da ikisi de kayıtsız. Usta arkandan bakmıyor. Bir sonraki adımı bulacaksın, ama bu kez sana kimse kefil değil.",
        "You leave the shop with the fragment or the phrase, not both, or both and no record of either. The master does not watch you go. You will find the next step, but this time no one vouches for you.",
      ),
      ending: { key: "half", tone: "bittersweet", title: t("Yarım Anahtar", "Half a Key") },
      onEnter: { score: 10 },
    },
    {
      key: "end-crowd",
      kind: "ending",
      title: t("Kalabalık", "The Crowd"),
      body: t(
        "Selin'in haberi ertesi sabah dükkânın önüne bir kalabalık topluyor: meraklılar, kameralar ve arka sırada, sessizce bekleyen iyi giyimli bir adam. Halil Usta kepengi açmıyor. Tepsi camda değil.",
        "Next morning Selin's story draws a crowd to the shop: the curious, cameras, and in the back row a well-dressed man waiting quietly. Halil does not raise the shutter. The tray is gone from the window.",
      ),
      ending: { key: "crowd", tone: "shadow", title: t("Kalabalık", "The Crowd") },
    },
  ],
};
