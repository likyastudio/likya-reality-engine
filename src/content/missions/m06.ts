import { FIELD_LOCK_HINT, go, t, type MissionDef } from "../types";

export const m06: MissionDef = {
  id: "m06-eagles-nest",
  chapter: 6,
  title: t("Kartal Yuvasında Sis", "Fog in the Eagle's Nest"),
  synopsis: t(
    "Üç parçanın kenarındaki kelime dağı gösteriyor: Solymos. Termessos'ta sis hızlı iner ve korucu Yusuf'un tek bir kuralı vardır: işaretli yoldan çıkma.",
    "The word on the rim of the three fragments names the mountain: Solymos. At Termessos fog comes down fast, and ranger Yusuf has one rule: stay on the marked trail.",
  ),
  premise: t(
    "Koleksiyoncu'nun ekibi dördüncü parçayı dağda arıyor; izinsiz drone uçurup bariyerleri aşıyorlar. Sen ise parçanın hiç dağda olmadığını, korucunun defterindeki bir kayıttan anlayacaksın. Ekip, kayıt ve parça kurgudur.",
    "The Collector's team is hunting the fourth fragment on the mountain, flying a drone without a permit and crossing barriers. You will learn from an entry in the ranger's log that the fragment was never on the mountain at all. The team, the entry and the fragment are fictional.",
  ),
  locationId: "termessos",
  characterIds: ["yusuf", "selin", "teoman"],
  difficulty: 2,
  durationMin: 20,
  startScene: "intro",
  fieldEvidenceId: "m06-field",
  evidence: [
    { id: "m06-trail-map", kind: "document", name: t("Patika haritası", "Trail map"), description: t("Yusuf'un verdiği harita: işaretli yol kırmızı, yasak alanlar taralı. Tiyatronun yanına kurşun kalemle bir fener çizilmiş.", "The map Yusuf gave you: marked trail in red, closed areas hatched. A lantern is pencilled beside the theatre.") },
    { id: "m06-yusuf-testimony", kind: "testimony", name: t("Yusuf'un anlattığı", "Yusuf's account"), description: t("“Dedem de korucuydu. Bekçilerden biri buraya her bahar çıkar, tiyatroda oturur, hiçbir şey almadan inerdi.”", "“My grandfather was a ranger too. One of the Keepers came up every spring, sat in the theatre, and went down having taken nothing.”") },
    { id: "m06-theatre-view", kind: "observation", factId: "termessos-theatre", name: t("Tiyatrodan görünen", "The view from the theatre"), description: t("Sis açıldığında tiyatrodan körfez görünüyor. Fenerin baktığı yön deniz; işaret dağı değil, kıyıyı gösteriyor.", "When the fog lifts the gulf is visible from the theatre. The lantern faces the sea; the sign points not to the mountain but to the coast.") },
    { id: "m06-drone-case", kind: "object", name: t("Drone çantası", "Drone case"), description: t("Bariyerin öte yanında bırakılmış boş bir drone çantası. Üzerinde bir kargo etiketi: Meridyen Danışmanlık.", "An empty drone case left on the far side of the barrier. A courier label on it: Meridyen Consulting.") },
    { id: "m06-ranger-log", kind: "document", name: t("Korucu defteri", "Ranger's log"), description: t("Eski bir kayıt: “Bekçi bugün son kez çıktı. ‘Dördüncüyü gün batımına emanet ettim’ dedi.”", "An old entry: “The Keeper came up for the last time today. Said: ‘I have entrusted the fourth to the sunset.’”") },
    { id: "m06-barrier-photo", kind: "photo", name: t("Bariyer fotoğrafı", "Barrier photograph"), description: t("Patikadan, yakınlaştırarak çektiğin kare: bariyerin ötesinde, sarnıç ağzının yanında üç kişi.", "A zoomed frame you took from the trail: three people beyond the barrier, beside a cistern mouth.") },
    { id: "m06-field", kind: "observation", name: t("Saha notu: kavşaklar", "Field note: junctions"), description: t("Patikadaki işaretli kavşakları ve tiyatroya çıkış süresini not ettin.", "You noted the marked junctions on the trail and the time it takes to reach the theatre.") },
  ],
  links: [
    { a: "m06-trail-map", b: "m06-theatre-view", relation: t("Haritadaki fener tiyatroda; baktığı yön ise kıyı.", "The lantern on the map is at the theatre; the direction it faces is the coast.") },
    { a: "m06-ranger-log", b: "m06-theatre-view", relation: t("“Gün batımına emanet”: parça dağda değil, güneşin battığı yönde.", "“Entrusted to the sunset”: the fragment is not on the mountain but where the sun goes down.") },
    { a: "m06-drone-case", b: "m06-barrier-photo", relation: t("Çantadaki etiket ile bariyerin ötesindeki ekip aynı şirkete bağlı.", "The label on the case and the team beyond the barrier belong to the same company.") },
  ],
  scenes: [
    {
      key: "intro",
      kind: "narrative",
      title: t("Otopark", "The Car Park"),
      body: t(
        "Çamların arasında hava serin. Korucu Yusuf seni otoparkta karşılıyor, eline bir harita ve bir düdük veriyor. “Yol dik,” diyor. “İşaretli patikadan ayrılmak yok, sarnıçlara yaklaşmak yok. Hava dönerse dönüyoruz. Anlaştık mı?”",
        "The air is cool among the pines. Ranger Yusuf meets you in the car park and hands you a map and a whistle. “The way is steep,” he says. “No leaving the marked trail, no going near the cisterns. If the weather turns, we turn. Agreed?”",
      ),
      characterId: "yusuf",
      onEnter: { grantEvidence: ["m06-trail-map"] },
      choices: go("fog"),
    },
    {
      key: "fog",
      kind: "decision",
      title: t("Sis", "Fog"),
      body: t(
        "Yolun yarısında bulut aşağı iniyor. On adım ötesi görünmüyor. Yusuf telsizde; işaretli bir kavşaktasınız. Tiyatro çok uzak değil, biliyorsun.",
        "Halfway up, the cloud comes down. You cannot see ten paces. Yusuf is on the radio; you are at a marked junction. The theatre is not far, you know.",
      ),
      characterId: "yusuf",
      hint: t("Yusuf'un kuralını hatırla: sis bastıysa olduğun kavşakta bekle. Dağ acele edene bir şey göstermez.", "Remember Yusuf's rule: if fog comes down, wait at the junction you are at. The mountain shows nothing to the hurried."),
      choices: [
        { key: "wait", label: t("Kavşakta bekle; sis açılana kadar Yusuf'u dinle", "Wait at the junction and listen to Yusuf until it lifts"), effects: { trust: { yusuf: 2 }, grantEvidence: ["m06-yusuf-testimony"], setFlags: ["waited"], score: 25 }, next: "theatre" },
        { key: "push", label: t("“Yakınız, devam edelim” de", "Say: “We are close, let us go on”"), effects: { trust: { yusuf: -2 }, setFlags: ["reckless"] }, next: "theatre" },
        { key: "junctions", label: t("Saha notundaki kavşak sürelerini Yusuf'la paylaş", "Share the junction timings from your field note with Yusuf"), requires: { evidence: ["m06-field"] }, lockedHint: FIELD_LOCK_HINT, effects: { trust: { yusuf: 3 }, grantEvidence: ["m06-yusuf-testimony"], setFlags: ["waited"], score: 30 }, next: "theatre" },
      ],
    },
    {
      key: "theatre",
      kind: "narrative",
      title: t("Bulut Hizası", "Cloud Level"),
      body: t(
        "Sis bir perde gibi açılıyor ve tiyatro karşında: taş sıralar, ardında boşluk, boşluğun ötesinde parlayan körfez. Haritadaki fener buraya çizilmiş ve yüzü denize dönük. Yusuf yanında, sessiz. Bekçi her bahar burada oturur, hiçbir şey almadan inermiş.",
        "The fog parts like a curtain and the theatre is before you: stone rows, a void behind them, and beyond the void the shining gulf. The lantern on the map is drawn here, and it faces the sea. Yusuf stands beside you, quiet. The Keeper sat here every spring, he says, and went down having taken nothing.",
      ),
      variants: [
        {
          requires: { flags: ["reckless"] },
          body: t(
            "Yusuf kolunu tutuyor. “Hayır,” diyor, sesini yükseltmeden. “Bu dağda ‘yakınız’ diyenleri sedyeyle indirdim.” Yirmi dakika, hiç konuşmadan bekliyorsunuz. Sis açıldığında tiyatro karşında; haritadaki fenerin yüzü denize dönük. Yusuf sana artık yalnızca gerekeni söylüyor.",
            "Yusuf takes your arm. “No,” he says, without raising his voice. “I have carried down on a stretcher people who said ‘we are close’ on this mountain.” You wait twenty minutes in silence. When the fog lifts the theatre is before you; the lantern on the map faces the sea. From now on Yusuf tells you only what is necessary.",
          ),
        },
      ],
      onEnter: { grantEvidence: ["m06-theatre-view"] },
      choices: go("barrier"),
    },
    {
      key: "barrier",
      kind: "decision",
      title: t("Bariyerin Ötesi", "Beyond the Barrier"),
      body: t(
        "Aşağıda, kapalı alanı ayıran bariyerin ötesinde hareket var: sarnıç ağzının yanında üç kişi, biri elinde kumanda. Aralarında tanıdık, iyi giyimli bir siluet. Bariyerin dibinde boş bir drone çantası duruyor.",
        "Below, beyond the barrier that closes off the restricted area, something moves: three people by a cistern mouth, one holding a controller. Among them a familiar, well-dressed figure. An empty drone case lies at the foot of the barrier.",
      ),
      hint: t("Bariyer bir sebeple orada. Olduğun yerden yapabileceğin iki şey var: belgelemek ve haber vermek.", "The barrier is there for a reason. From where you stand you can do two things: document, and report."),
      choices: [
        { key: "photo", label: t("Patikadan ayrılmadan fotoğrafla", "Photograph them without leaving the trail"), effects: { grantEvidence: ["m06-barrier-photo", "m06-drone-case"], setFlags: ["documented"], score: 20 }, next: "log" },
        { key: "radio", label: t("Yusuf'tan telsizle ekip çağırmasını iste", "Ask Yusuf to radio for his team"), effects: { grantEvidence: ["m06-drone-case"], trust: { yusuf: 1 }, setFlags: ["reported"], score: 20 }, next: "log" },
        { key: "shout", label: t("Onlara seslen", "Shout to them"), effects: { setFlags: ["alerted"], trust: { yusuf: -1 } }, next: "log" },
      ],
    },
    {
      key: "log",
      kind: "narrative",
      title: t("Korucu Kulübesi", "The Ranger's Hut"),
      body: t(
        "Aşağıda, kulübede Yusuf çay koyuyor ve raftan eski bir defter indiriyor. “Dedemin yazısı,” diyor. Parmağı bir satırda duruyor: “Bekçi bugün son kez çıktı. ‘Dördüncüyü gün batımına emanet ettim’ dedi.” Parça hiç bu dağda olmamış. Yukarıdakiler boş bir sarnıcı arıyor.",
        "Down at the hut Yusuf pours tea and takes an old book from the shelf. “My grandfather's hand,” he says. His finger stops at a line: “The Keeper came up for the last time today. Said: ‘I have entrusted the fourth to the sunset.’” The fragment was never on this mountain. Those people up there are searching an empty cistern.",
      ),
      variants: [
        {
          requires: { flags: ["alerted"] },
          body: t(
            "Sesini duyunca üçü de dağılıyor; biri kumandayı düşürüyor. Yusuf başını sallıyor: “Şimdi kim olduklarını söyleyecek kimse kalmadı.” Kulübede yine de eski defteri açıyor: “Bekçi bugün son kez çıktı. ‘Dördüncüyü gün batımına emanet ettim’ dedi.” Parça hiç bu dağda olmamış.",
            "At the sound of your voice all three scatter; one drops the controller. Yusuf shakes his head: “Now there is no one left to say who they were.” In the hut he opens the old book all the same: “The Keeper came up for the last time today. Said: ‘I have entrusted the fourth to the sunset.’” The fragment was never on this mountain.",
          ),
        },
      ],
      characterId: "yusuf",
      onEnter: { grantEvidence: ["m06-ranger-log"] },
      choices: go("report"),
    },
    {
      key: "report",
      kind: "decision",
      title: t("Tutanak", "The Report"),
      body: t(
        "Elinde bir defter kaydı ve bariyerin ötesinde gördüklerin var. Yusuf kalemi sana uzatıyor: “Tutanağa tanık yazabilirim. Ya da sen bilirsin.” Selin üç kez aramış.",
        "You have a log entry and what you saw beyond the barrier. Yusuf holds a pen out to you: “I can put you down as a witness in the report. Or it is up to you.” Selin has called three times.",
      ),
      hint: t("Resmî bir tutanak, kimsenin sonradan ‘orada değildim’ diyememesini sağlar.", "An official report means no one can later say ‘I was not there’."),
      choices: [
        { key: "official", label: t("Tanık olarak tutanağı imzala", "Sign the report as a witness"), effects: { setFlags: ["filed"], trust: { yusuf: 1 }, score: 25 }, next: "resolve" },
        { key: "leak", label: t("Gördüklerini önce Selin'e anlat", "Tell Selin what you saw first"), effects: { setFlags: ["leaked"], trust: { selin: 1 }, score: 10 }, next: "resolve" },
        { key: "bargain", label: t("Teoman'ı ara: sustuğun için ne verir?", "Call Teoman: what would he give for your silence?"), effects: { setFlags: ["bargained"], trust: { yusuf: -2, teoman: 1 } }, next: "resolve" },
      ],
    },
    {
      key: "resolve",
      kind: "narrative",
      title: t("İniş", "The Way Down"),
      body: t("Güneş çamların arkasına inmeden otoparktasınız.", "You are back at the car park before the sun drops behind the pines."),
      routes: [
        { requires: { flags: ["filed", "waited"] }, next: "end-clear" },
        { requires: { flags: ["bargained"] }, next: "end-silence" },
        { next: "end-haze" },
      ],
    },
    {
      key: "end-clear",
      kind: "ending",
      title: t("Açık Hava", "Clear Air"),
      body: t(
        "Tutanak imzalı, drone çantası emanette. Yusuf seni arabana kadar geçiriyor. “Gün batımına emanet,” diyor düşünerek. “Bu kıyıda gün batımına bakılan tek bir yer var derler. Sütunların arasından.” Side'yi kastettiğini ikiniz de biliyorsunuz.",
        "The report is signed, the drone case in safekeeping. Yusuf walks you to your car. “Entrusted to the sunset,” he says, thinking. “They say there is one place on this coast for watching the sunset. Between columns.” You both know he means Side.",
      ),
      ending: { key: "clear", tone: "triumph", title: t("Açık Hava", "Clear Air") },
      onEnter: { score: 30 },
    },
    {
      key: "end-haze",
      kind: "ending",
      title: t("Puslu", "Haze"),
      body: t(
        "Dağdan sağ salim indin ve gün batımı ipucu sende. Ama tutanak ya eksik ya da habere konu olmuş; yukarıdakilerin kim olduğu hâlâ bir söylenti. Yusuf el sallıyor, pek de gülümsemeden.",
        "You came down the mountain safe and you have the sunset clue. But the report is incomplete or already in the news; who those people up there were is still a rumour. Yusuf waves, without much of a smile.",
      ),
      ending: { key: "haze", tone: "bittersweet", title: t("Puslu", "Haze") },
      onEnter: { score: 10 },
    },
    {
      key: "end-silence",
      kind: "ending",
      title: t("Sessizlik Bedeli", "The Price of Silence"),
      body: t(
        "Teoman teklifini duymadan teşekkür ediyor; sesinde bir rahatlama var. Tutanakta adın yok. Ertesi hafta Yusuf'un patikada yeni bariyerler diktiğini duyuyorsun ve seni bir daha aramıyor. Gün batımı ipucunu Teoman'a söylemedin; ama o artık senin susabileceğini biliyor.",
        "Teoman thanks you before hearing your terms; there is relief in his voice. Your name is not in the report. Next week you hear Yusuf is putting up new barriers on the trail, and he does not call you again. You did not tell Teoman the sunset clue; but he knows now that you can be kept quiet.",
      ),
      ending: { key: "silence", tone: "shadow", title: t("Sessizlik Bedeli", "The Price of Silence") },
    },
  ],
};
