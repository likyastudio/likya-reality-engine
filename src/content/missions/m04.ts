import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m04: MissionDef = {
  id: "m04-zenons-echo",
  chapter: 4,
  title: t("Zenon'un Yankısı", "Zenon's Echo"),
  synopsis: t(
    "“Fısıltının tırmandığı yer” seni Aspendos tiyatrosuna getiriyor. Orada seni yalnızca yankı değil, fazlasıyla kibar bir adam da bekliyor.",
    "“Where the whisper climbs” brings you to the theatre of Aspendos. More than an echo is waiting there: so is an exceedingly polite man.",
  ),
  premise: t(
    "Fener Bekçileri bir sonraki işareti, tiyatroda yalnızca belirli bir sıradan duyulabilen bir fısıltıya bağlamış. Teoman Arda ilk kez açıkça karşına çıkıyor. İşaret, bilet ve teklif kurgudur.",
    "The Lantern Keepers tied the next sign to a whisper that can be heard only from a certain row of the theatre. Teoman Arda steps into the open for the first time. The sign, the ticket and the offer are fictional.",
  ),
  locationId: "aspendos",
  characterIds: ["teoman", "selin", "defne"],
  difficulty: 2,
  durationMin: 20,
  startScene: "intro",
  fieldEvidenceId: "m04-field",
  evidence: [
    { id: "m04-ticket-stub", kind: "document", name: t("Eski bilet koçanı", "Old ticket stub"), description: t("Defne'nin dosyasından çıkan, yıllar önceki bir konserin koçanı. Arkasına kurşun kalemle bir sıra ve koltuk numarası yazılmış.", "A stub from a concert years ago, found in Defne's file. A row and seat number are pencilled on the back.") },
    { id: "m04-teoman-card", kind: "object", name: t("Teoman'ın kartı", "Teoman's card"), description: t("Kalın kâğıt, kabartma harfler: Teoman Arda, Meridyen Danışmanlık. Telefon numarası yok; “biz sizi ararız.”", "Thick card, embossed letters: Teoman Arda, Meridyen Consulting. No phone number; “we will call you.”") },
    { id: "m04-echo-test", kind: "observation", name: t("Fısıltı denemesi", "The whisper test"), description: t("Orkestranın ortasından söylenen fısıltı, biletteki sırada net duyuluyor; bir sıra aşağıda duyulmuyor.", "A whisper from the centre of the orchestra is clear in the row on the ticket and inaudible one row below.") },
    { id: "m04-aqueduct-sketch", kind: "document", factId: "aspendos-aqueduct", name: t("Su kemeri eskizi", "Aqueduct sketch"), description: t("Ovadaki sifon kulelerinin eskizi. Kulelerin arasına bir eğri çizilmiş ve yanına “odak” yazılmış.", "A sketch of the siphon towers on the plain. A curve is drawn between them with the word “focus” beside it.") },
    { id: "m04-program-mark", kind: "observation", name: t("Programdaki işaret", "The mark in the programme"), description: t("O koltukta unutulmuş plastik kaplı eski bir program; arka kapağında fener ve “3/7 için: bilgine sor”.", "An old laminated programme left on that seat; on the back cover a lantern and “for 3/7: ask your scholar”.") },
    { id: "m04-recording", kind: "testimony", name: t("Selin'in ses kaydı", "Selin's recording"), description: t("Teoman'ın teklifi, kendi sesinden: “Notlarınız için cömert bir fon. Müvekkilim bekletilmeyi sevmez.”", "Teoman's offer in his own voice: “A generous fund for your notes. My client dislikes being kept waiting.”") },
    { id: "m04-field", kind: "observation", name: t("Saha notu: sıralar", "Field note: the rows"), description: t("Yerinde saydığın sıralar ve orkestradan en üst galeriye ses denemen.", "The rows you counted on site and your sound test from the orchestra to the top gallery.") },
  ],
  links: [
    { a: "m04-ticket-stub", b: "m04-echo-test", relation: t("Biletteki sıra, fısıltının en net duyulduğu sıradır.", "The row on the ticket is the row where the whisper carries most clearly.") },
    { a: "m04-program-mark", b: "m04-aqueduct-sketch", relation: t("Programdaki not ile eskizdeki “odak” aynı el yazısı; ikisi de bir eğriyi işaret ediyor.", "The note in the programme and the “focus” on the sketch are in the same hand; both point to a curve.") },
    { a: "m04-teoman-card", b: "m04-recording", relation: t("Karttaki şirket, kayıttaki “müvekkil”in paravanı.", "The company on the card is the front for the “client” on the recording.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Sahne Binası", "The Stage Building"),
      body: t(
        "Tiyatronun içine girdiğinde ses değişiyor; adımların bile yankılanıyor. Defne'nin verdiği eski bilet koçanı cebinde. Gişenin yanında, gölgede, tanıdık bir siluet seni bekliyor.",
        "As you step into the theatre the sound changes; even your footsteps echo. The old ticket stub Defne gave you is in your pocket. By the ticket office, in the shade, a familiar figure is waiting for you.",
      ),
      onEnter: { grantEvidence: ["m04-ticket-stub"] },
      choices: go("meet"),
    },
    {
      key: "meet",
      kind: "decision",
      title: t("Kibar Adam", "The Polite Man"),
      body: t(
        "“Sonunda tanışıyoruz,” diyor Teoman ve kartını uzatıyor. “Aynı şeyi arıyoruz; birlikte aramak daha zarif olmaz mı? Size eşlik etmeme izin verin.” Selin birkaç sıra yukarıda, turist gibi oturuyor.",
        "“We meet at last,” says Teoman, offering his card. “We are looking for the same thing; would it not be more graceful to look together? Allow me to accompany you.” Selin sits a few rows up, looking like a tourist.",
      ),
      characterId: "teoman",
      hint: t("Teoman'ı yanında tutmak onu izlemeni sağlar, ama o da seni izler. Selin'in orada olduğunu unutma.", "Keeping Teoman beside you lets you watch him, but he watches you too. Remember Selin is there."),
      onEnter: { grantEvidence: ["m04-teoman-card"] },
      choices: [
        { key: "decline", label: t("Kibarca reddet ve yalnız devam et", "Decline politely and go on alone"), effects: { setFlags: ["alone"], trust: { teoman: -1 }, score: 10 }, next: "whisper" },
        { key: "signal", label: t("Kabul et, ama Selin'e kayıt için işaret ver", "Accept, but signal Selin to record"), effects: { setFlags: ["recorded"], grantEvidence: ["m04-recording"], trust: { selin: 2 }, score: 20 }, next: "whisper" },
        { key: "accept", label: t("Kabul et; ne bildiğini öğren", "Accept and learn what he knows"), effects: { setFlags: ["together"], trust: { teoman: 1 } }, next: "whisper" },
      ],
    },
    {
      key: "whisper",
      kind: "decision",
      title: t("Fısıltı", "The Whisper"),
      body: t(
        "Orkestranın ortasında duruyorsun. Biletin arkasındaki sıra, taş basamakların yukarısında bir yerde. Tiyatronun dışında, ovada, su kemerinin kuleleri görünüyor.",
        "You stand at the centre of the orchestra. The row on the back of the ticket is somewhere up the stone steps. Outside the theatre, on the plain, the towers of the aqueduct are visible.",
      ),
      hint: t("Söz “fısıltının tırmandığı yer” diyordu. Fısıltıyı dene; ama yalnızca ziyarete açık sıralardan.", "The phrase said “where the whisper climbs”. Test the whisper, but only from rows open to visitors."),
      choices: [
        { key: "test", label: t("Fısılda ve biletteki sıradan dinlet", "Whisper, and have someone listen from the row on the ticket"), effects: { grantEvidence: ["m04-echo-test", "m04-program-mark"], setFlags: ["tested"], score: 20 }, next: "seat" },
        { key: "aqueduct", label: t("Önce su kemeri seyir noktasına git", "Go to the aqueduct viewpoint first"), effects: { grantEvidence: ["m04-aqueduct-sketch"], setFlags: ["aqueduct"], score: 10 }, next: "seat" },
        { key: "rows", label: t("Saha notundaki sıra sayımıyla doğrudan o koltuğa çık", "Use the row count in your field note to go straight to that seat"), requires: { evidence: ["m04-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { grantEvidence: ["m04-echo-test", "m04-program-mark", "m04-aqueduct-sketch"], setFlags: ["tested"], score: 30 }, next: "seat" },
      ],
    },
    {
      key: "seat",
      kind: "narrative",
      title: t("Biletteki Koltuk", "The Seat on the Ticket"),
      body: t(
        "O sırada, o koltukta, unutulmuş gibi duran plastik kaplı eski bir program var. Arka kapağında bir fener ve tek satır: “3/7 için: bilgine sor.” Altında, kulelerin arasına çizilmiş bir eğri. Taşa hiçbir şey yazılmamış; Bekçiler kalıntıya dokunmamış.",
        "In that row, on that seat, lies an old laminated programme as if forgotten. On the back cover a lantern and one line: “for 3/7: ask your scholar.” Beneath it, a curve drawn between towers. Nothing is written on the stone; the Keepers never touched the remains.",
      ),
      variants: [
        {
          requires: { flags: ["aqueduct"] },
          body: t(
            "Seyir noktasında, panonun arkasına sıkıştırılmış bir eskiz buluyorsun: sifon kuleleri, aralarında bir eğri ve “odak” sözü. Tiyatroya dönüp biletteki koltuğa çıktığında aynı eğriyi, unutulmuş eski bir programın arka kapağında görüyorsun: “3/7 için: bilgine sor.”",
            "At the viewpoint you find a sketch tucked behind the information board: the siphon towers, a curve between them and the word “focus”. Back in the theatre, at the seat on the ticket, you see the same curve on the back cover of a forgotten old programme: “for 3/7: ask your scholar.”",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m04-program-mark", "m04-aqueduct-sketch"] },
      choices: go("trade"),
    },
    {
      key: "trade",
      kind: "decision",
      title: t("Takas", "The Trade"),
      body: t(
        "Çıkışta Teoman yanında beliriyor. “Not aldığınızı gördüm,” diyor nazikçe. “Müvekkilim araştırmanızı fonlamak ister. Karşılığında yalnızca notlarınızın bir kopyası. Herkes kazanır.”",
        "At the exit Teoman appears beside you. “I saw you taking notes,” he says gently. “My client would like to fund your research. In return, only a copy of your notes. Everyone gains.”",
      ),
      variants: [
        {
          requires: { flags: ["alone"] },
          body: t(
            "Çıkışta Teoman kapıya yaslanmış bekliyor; gülümsemesi biraz daha ince. “Yalnız gezmeyi tercih ettiniz, saygı duyarım,” diyor. “Ama müvekkilim iki kez teklif etmez. Notlarınızın bir kopyası; karşılığında cömert bir fon.”",
            "At the exit Teoman is leaning by the gate, his smile a little thinner. “You preferred to walk alone; I respect that,” he says. “But my client does not offer twice. A copy of your notes, for a generous fund.”",
          ),
        },
      ],
      characterId: "teoman",
      hint: t("Notların bir sonraki parçanın yerini gösteriyor. Onları kime verdiğin, o parçaya kimin önce ulaşacağını belirler.", "Your notes point to where the next fragment is. Who you give them to decides who reaches it first."),
      choices: [
        { key: "refuse", label: t("Reddet ve teklifi Defne'ye bildir", "Refuse, and report the offer to Defne"), effects: { setFlags: ["refused"], trust: { defne: 2 }, score: 20 }, next: "resolve" },
        { key: "bluff", label: t("Kabul eder gibi yap; yanlış sayfayı ver", "Pretend to agree; hand over the wrong page"), requires: { flags: ["recorded"] }, lockedHint: t("Bunu ancak Selin kayıttayken göze alabilirsin.", "You can only risk this while Selin is recording."), effects: { setFlags: ["bluffed"], trust: { selin: 1 }, score: 25 }, next: "resolve" },
        { key: "agree", label: t("Kabul et", "Agree"), effects: { setFlags: ["agreed"], trust: { teoman: 2, defne: -2 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("Otopark", "The Car Park"),
      body: t("Gün batarken tiyatronun kapıları kapanıyor; son ziyaretçilerle birlikte çıkıyorsun.", "As the sun sets the theatre gates close; you leave with the last visitors."),
      routes: [
        { requires: { flags: ["bluffed"] }, next: "end-echo" },
        { requires: { flags: ["refused", "tested"] }, next: "end-echo" },
        { requires: { flags: ["agreed"] }, next: "end-fund" },
        { next: "end-faint" },
      ],
    },
    {
      key: "end-echo",
      kind: "ending",
      title: t("Net Yankı", "A Clear Echo"),
      body: t(
        "Defne programdaki eğriye uzun uzun bakıyor. “Bu bir parabol olabilir, olmayabilir,” diyor. “Ben epigrafım. Ama Perge'de, konikleri Apollonios'un kendisinden iyi anlatan emekli bir profesör tanıyorum.” Teoman'ın elinde ise işe yaramaz bir sayfa ya da hiçbir şey yok.",
        "Defne studies the curve in the programme for a long time. “It may be a parabola, it may not,” she says. “I am an epigraphist. But at Perge I know a retired professor who explains conics better than Apollonius himself.” Teoman, meanwhile, holds a useless page or nothing at all.",
      ),
      ending: { key: "echo", tone: "triumph", title: t("Net Yankı", "A Clear Echo") },
      onEnter: { score: 30 },
    },
    {
      key: "end-faint",
      kind: "ending",
      title: t("Zayıf Yankı", "A Faint Echo"),
      body: t(
        "Elinde eğri var ama fısıltıyı kendin duymadın ya da teklifi kimseye anlatmadın. Defne notlarını dinliyor, kaşını kaldırıyor. “Eksik,” diyor, “ama yeter. Perge'ye gideceğiz. Yalnız, bundan sonra bana her şeyi anlat.”",
        "You have the curve, but you did not hear the whisper yourself, or told no one of the offer. Defne listens to your notes and raises an eyebrow. “Incomplete,” she says, “but enough. We go to Perge. Only, from now on, tell me everything.”",
      ),
      ending: { key: "faint", tone: "bittersweet", title: t("Zayıf Yankı", "A Faint Echo") },
      onEnter: { score: 10 },
    },
    {
      key: "end-fund",
      kind: "ending",
      title: t("Cömert Fon", "A Generous Fund"),
      body: t(
        "Teoman notlarının fotoğrafını çekiyor ve elini sıkıyor. Ertesi gün hesabında bir ödeme, gönderen: Meridyen Danışmanlık. Defne telefonu açmıyor. Perge'ye vardığında, profesörün kapısında senden önce gelmiş birinin kartını buluyorsun.",
        "Teoman photographs your notes and shakes your hand. Next day there is a payment in your account, sender: Meridyen Consulting. Defne does not pick up the phone. When you reach Perge you find, at the professor's door, the card of someone who got there before you.",
      ),
      ending: { key: "fund", tone: "shadow", title: t("Cömert Fon", "A Generous Fund") },
    },
  ],
};
