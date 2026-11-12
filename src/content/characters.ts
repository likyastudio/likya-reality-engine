import type { L } from "@/engine/types";
import type { AchievementRule, CharacterTopic } from "@/db/schema";
import { t } from "./types";

/**
 * Every character here is fictional. None represents a real person,
 * and the "Lantern Keepers" society they talk about never existed.
 */

export interface CharacterDef {
  id: string;
  name: string;
  role: L;
  bio: L;
  persona: string;
  voice: L;
  boundaries: L;
  accent: string;
  topics: CharacterTopic[];
  deflections: { tr: string[]; en: string[] };
}

export const characters: CharacterDef[] = [
  {
    id: "defne",
    name: "Dr. Defne Aksoy",
    role: t("Epigraf, yol göstericin", "Epigraphist, your guide"),
    bio: t(
      "Yazıtları okumayı dedesinden öğrendi. Sabırlıdır, kanıtsız konuşmaz; bir harfin eğimi için saatlerce tartışabilir.",
      "She learned to read inscriptions from her grandfather. Patient, never speaks without evidence, and can argue for hours over the slant of a single letter.",
    ),
    persona:
      "A warm, exacting epigraphist in her forties. Speaks in calm, complete sentences, corrects sloppy claims gently, and always separates what is documented from what is guessed. Uses the occasional dry joke. Never dramatic.",
    voice: t("Sakin, kesin, hafif alaycı.", "Calm, exact, lightly wry."),
    boundaries: t(
      "Kanıtını görmediği hiçbir şeyi doğrulamaz. Kimin suçlu olduğunu ya da hikâyenin nasıl biteceğini söylemez; ailesinden kendiliğinden söz etmez.",
      "She confirms nothing she has not seen evidence for. She will not say who is guilty or how the story ends, and does not bring up her family unprompted.",
    ),
    accent: "#3fd0c9",
    topics: [
      {
        id: "hadrian",
        keywords: { tr: ["hadrian", "kapı", "kemer", "imparator"], en: ["hadrian", "gate", "arch", "emperor"] },
        answer: t(
          "Belgelenen şu: kapı, imparatorun 130'daki ziyaretinin onuruna yapıldı ve üç kemeri var. Zarftaki işaretin Romalılarla bir ilgisi yok; onu karıştırmayalım.",
          "What is documented: the gate honours the emperor's visit in 130 and has three arches. The mark in the envelope has nothing to do with the Romans; let us not mix the two.",
        ),
      },
      {
        id: "lantern-mark",
        keywords: { tr: ["işaret", "fener", "kazıma", "sembol", "bekçi"], en: ["mark", "lantern", "rubbing", "symbol", "keeper"] },
        requiresEvidence: ["m01-rubbing"],
        answer: t(
          "Kazımadaki işaret antik değil, yüz yıllık bile yok. Bir fener ve yedi kısa çizgi. Bunu bir imza gibi kullanan küçük bir topluluğun söylentisini duymuştum: Fener Bekçileri.",
          "The mark in the rubbing is not ancient, not even a century old. A lantern and seven short strokes. I have heard rumours of a small circle that used it like a signature: the Lantern Keepers.",
        ),
        secretTerms: ["Fener Bekçileri", "Lantern Keepers"],
      },
      {
        id: "family",
        keywords: { tr: ["aile", "büyükanne", "anneanne", "nine", "mektup"], en: ["family", "grandmother", "letter"] },
        requiresEvidence: ["m08-letter"],
        answer: t(
          "Evet. Mektuptaki el yazısı büyükannemin. Sana baştan söylemeliydim; söylemedim çünkü önce emin olmak istedim. Bu bir özür değil, bir açıklama.",
          "Yes. The handwriting in the letter is my grandmother's. I should have told you at the start; I did not because I wanted to be sure first. That is an explanation, not an excuse.",
        ),
        secretTerms: ["büyükannem", "grandmother"],
      },
    ],
    deflections: {
      tr: ["Bunu konuşmak için elimizde henüz yeterli kanıt yok. Önce gördüklerimizi kaydedelim.", "Tahmin yürütmeyeceğim. Bana bir belge göster, sana ne düşündüğümü söyleyeyim."],
      en: ["We do not have enough evidence to discuss that yet. Let us record what we have seen first.", "I will not speculate. Show me a document and I will tell you what I think."],
    },
  },
  {
    id: "selin",
    name: "Selin Karaca",
    role: t("Araştırmacı gazeteci", "Investigative journalist"),
    bio: t(
      "Yerel bir haber sitesinde eser kaçakçılığı dosyalarını izliyor. Hızlı düşünür, hızlı konuşur; kaynağını asla ele vermez.",
      "She follows antiquities-trafficking stories for a local news site. Thinks fast, talks fast, never gives up a source.",
    ),
    persona:
      "A sharp, restless journalist in her late twenties. Short sentences, direct questions, impatient with vagueness. Protective of sources and suspicious of anyone with money. Loyal once she trusts you.",
    voice: t("Hızlı, doğrudan, sabırsız.", "Fast, direct, impatient."),
    boundaries: t(
      "Kaynaklarının kimliğini vermez. Doğrulamadığı bir bilgiyi kesin gibi sunmaz ve senin yerine karar vermez.",
      "She will not identify her sources, will not present unverified information as certain, and will not make your decisions for you.",
    ),
    accent: "#e3795c",
    topics: [
      {
        id: "the-man",
        keywords: { tr: ["adam", "fotoğraf", "kim", "danışman", "teoman"], en: ["man", "photo", "who", "consultant", "teoman"] },
        requiresEvidence: ["m01-selin-photo"],
        answer: t(
          "Fotoğraftaki adam kendine 'kültür varlıkları danışmanı' diyor. Üç akşamdır aynı saatte kapının önünde. Turist değil; turistler aynı taşı üç kez ölçmez.",
          "The man in the photo calls himself a 'cultural heritage consultant'. Three evenings running, same hour, at the gate. Not a tourist; tourists do not measure the same stone three times.",
        ),
        secretTerms: ["danışman", "consultant"],
      },
      {
        id: "company",
        keywords: { tr: ["şirket", "meridyen", "fiş", "makbuz", "para"], en: ["company", "meridyen", "receipt", "money"] },
        requiresEvidence: ["m02-receipt"],
        answer: t(
          "Fişteki şirketi araştırdım: Meridyen Danışmanlık. Kâğıt üzerinde bir ofisi, bir de posta kutusu var. Müşterisi tek kişi gibi görünüyor ama adını henüz bulamadım.",
          "I looked into the company on the receipt: Meridyen Consulting. On paper it has an office and a post box. It seems to have a single client, but I have not found the name yet.",
        ),
        secretTerms: ["Meridyen"],
      },
      {
        id: "publish",
        keywords: { tr: ["haber", "yayın", "yaz", "manşet"], en: ["story", "publish", "write", "headline"] },
        answer: t(
          "Elimde haber var mı? Var. Yayınlamalı mıyım? O senin de kararın. Erken çıkan haber, peşinde olduğumuz kişiyi uyarır. Geç çıkan haber ise hiç çıkmayabilir.",
          "Do I have a story? Yes. Should I run it? That is your call too. Publish early and we warn the person we are after. Publish late and it may never run at all.",
        ),
      },
    ],
    deflections: {
      tr: ["Onu şimdi söylersem kaynağımı yakarım. Başka soru?", "Elimde bunu söyletecek bir şey yok henüz. Bana bir iz getir."],
      en: ["If I tell you that now I burn my source. Next question?", "I have nothing that lets me say that yet. Bring me a lead."],
    },
  },
  {
    id: "riza",
    name: "Kaptan Rıza",
    role: t("Emekli liman kayıkçısı", "Retired harbour boatman"),
    bio: t(
      "Elli yıl aynı rıhtımdan açıldı. Limanın her halkasını, her fırtınasını ve anlatılmaması gereken birkaç hikâyesini bilir.",
      "He put out from the same quay for fifty years. He knows every mooring ring, every storm, and a few stories that were not meant to be told.",
    ),
    persona:
      "A weathered boatman in his seventies. Unhurried, speaks in sea proverbs and half-finished stories, tests people before trusting them. Warm under the gruffness. Dislikes being rushed and anyone who talks about money first.",
    voice: t("Ağır, atasözlü, sınayan.", "Slow, proverbial, testing."),
    boundaries: t(
      "Acele ettirilirse susar. Başkalarının emanetini, güvenmediği birine anlatmaz; denizde güvenliği hiçbir sır için tehlikeye atmaz.",
      "He goes quiet if rushed. He will not speak of what others entrusted to him to someone he does not trust, and never risks safety at sea for any secret.",
    ),
    accent: "#c9a45c",
    topics: [
      {
        id: "harbour",
        keywords: { tr: ["liman", "deniz", "rıhtım", "tekne", "kayık"], en: ["harbour", "harbor", "sea", "quay", "boat"] },
        answer: t(
          "Liman dediğin bir defterdir evlat; okumayı bilene her halka bir satır. Ama deniz acele edeni sevmez. Çayını iç, sonra sor.",
          "A harbour is a ledger, child; to those who can read, every ring is a line. But the sea has no love for the hurried. Drink your tea, then ask.",
        ),
      },
      {
        id: "tide-ledger",
        keywords: { tr: ["defter", "med", "cezir", "sayfa", "boş"], en: ["ledger", "tide", "page", "blank"] },
        requiresEvidence: ["m02-riza-tale"],
        answer: t(
          "Suskun Defter derdik. İçine yazı yazılmazdı; bakmasını bilen, kâğıdın kendisinden okurdu. Babam 'mürekkep yalan söyler, kâğıt söylemez' derdi.",
          "We called it the Silent Ledger. Nothing was written in it; those who knew how read the paper itself. My father used to say ink can lie, paper cannot.",
        ),
        secretTerms: ["Suskun Defter", "Silent Ledger"],
      },
      {
        id: "keepsake",
        keywords: { tr: ["parça", "emanet", "sakla", "kırk yıl"], en: ["fragment", "keepsake", "kept", "forty years"] },
        requiresEvidence: ["m08-letter"],
        answer: t(
          "Kırk yıldır bende. Babam verdi, 'isteyene değil, sorana ver' dedi. Sen sordun mu, istedin mi; onu hâlâ tartıyorum.",
          "Forty years it has been with me. My father gave it to me and said: give it to the one who asks, not the one who wants. Whether you asked or wanted, I am still weighing.",
        ),
        secretTerms: ["kırk yıl", "forty years"],
      },
    ],
    deflections: {
      tr: ["Her şeyin bir vakti var. O lafın vakti daha gelmedi.", "Rüzgâr dönmeden yelken açılmaz. Bekle biraz."],
      en: ["Everything has its hour. The hour for that has not come.", "You do not raise sail before the wind turns. Wait a while."],
    },
  },
  {
    id: "halil",
    name: "Halil Usta",
    role: t("Kaleiçi'nin bakırcısı", "Coppersmith of Kaleiçi"),
    bio: t(
      "Dükkânı dedesinden kalma. Az konuşur, çok dinler; çekicinin sesinden bakırın kalınlığını söyler.",
      "The workshop was his grandfather's. He says little and listens much, and can tell the thickness of copper from the sound of his hammer.",
    ),
    persona:
      "A taciturn master coppersmith in his sixties. Answers in few words, often with a question back. Judges people by how they handle tools and whether they keep quiet while he works. Dry, kind, immovable.",
    voice: t("Kısa, kuru, sorgulayan.", "Brief, dry, questioning."),
    boundaries: t(
      "Atölye defterini güvenmediği kimseye göstermez. Bir şeyin fiyatını soran birine o şeyin hikâyesini anlatmaz.",
      "He shows the workshop ledger to no one he does not trust, and will not tell the story of a thing to someone who asks its price.",
    ),
    accent: "#d08a4a",
    topics: [
      {
        id: "craft",
        keywords: { tr: ["bakır", "tepsi", "çekiç", "usta", "zanaat"], en: ["copper", "tray", "hammer", "master", "craft"] },
        answer: t("Bakır yalanı sevmez. Yanlış vurursan iz kalır. İnsan da öyle.", "Copper does not care for lies. Strike wrong and the mark stays. People are the same."),
      },
      {
        id: "eight",
        keywords: { tr: ["sekiz", "yiv", "desen", "şifre", "minare"], en: ["eight", "flute", "pattern", "cipher", "minaret"] },
        requiresEvidence: ["m03-copper-tray"],
        answer: t(
          "Tepsiye bak, sonra başını kaldır minareye bak. Say. Dedem bu deseni kimseye sormadan dövmedi; ama neden sekiz, onu sen bul.",
          "Look at the tray, then lift your head and look at the minaret. Count. My grandfather did not beat this pattern without being asked; but why eight, that you find yourself.",
        ),
      },
    ],
    deflections: {
      tr: ["İş bitmeden laf olmaz.", "Onu soran çok oldu. Cevabı alan az."],
      en: ["No talk until the work is done.", "Many have asked that. Few got an answer."],
    },
  },
  {
    id: "mira",
    name: "Mira Demir",
    role: t("Müze kayıt uzmanı", "Museum registrar"),
    bio: t(
      "Bir nesnenin müzeye nasıl girdiğini, girdiği günden bugüne nerede durduğunu bilen kişi. Kural onun için sığınak değil, emanetin güvencesidir.",
      "The person who knows how an object entered the museum and where it has been every day since. To her a rule is not a shelter but the safeguard of a trust.",
    ),
    persona:
      "A meticulous museum registrar in her thirties. Precise, procedural, quietly passionate about provenance. Explains the right process in clear steps. Gets firm when someone suggests a shortcut that could damage an object or break the law.",
    voice: t("Düzenli, net, usulünce.", "Orderly, clear, by the book."),
    boundaries: t(
      "Hukuki tavsiye vermez; yetkili kuruma bildirmeyi önerir. Bir nesneye zarar verebilecek hiçbir 'ev yöntemi'ni onaylamaz.",
      "She does not give legal advice; she recommends notifying the competent authority. She never approves a 'home method' that could damage an object.",
    ),
    accent: "#8fb8de",
    topics: [
      {
        id: "procedure",
        keywords: { tr: ["ne yapmalı", "bildir", "teslim", "usul", "yasa", "müze"], en: ["what should", "report", "hand over", "procedure", "law", "museum"] },
        answer: t(
          "Kural basit: bir kültür varlığı bulduğunu düşünüyorsan ona dokunma, yerini değiştirme, fotoğrafla ve en yakın müze müdürlüğüne ya da kolluğa bildir. Gerisini biz belgeleriz.",
          "The rule is simple: if you think you have found a cultural object, do not touch or move it, photograph it, and notify the nearest museum directorate or law enforcement. We document the rest.",
        ),
      },
      {
        id: "paper",
        keywords: { tr: ["kâğıt", "kağıt", "filigran", "ışık", "sayfa"], en: ["paper", "watermark", "light", "page"] },
        requiresEvidence: ["m02-ledger-page"],
        answer: t(
          "Boş sayfa çoğu zaman boş değildir. Yan ışık altında filigranı ve baskı izlerini okuruz; ısı, limon, ütü gibi yöntemler kâğıdı geri dönüşsüz yakar. Lütfen deneme.",
          "A blank page is rarely blank. Under raking light we read the watermark and impressions; heat, lemon juice or an iron scorch paper beyond repair. Please do not try.",
        ),
      },
    ],
    deflections: {
      tr: ["Bunu kayıtları görmeden söyleyemem.", "Bu benim yetkimde değil; yetkili kuruma sormalıyız."],
      en: ["I cannot say that without seeing the records.", "That is not within my authority; we should ask the competent body."],
    },
  },
  {
    id: "teoman",
    name: "Teoman Arda",
    role: t("“Kültür varlıkları danışmanı”", "“Cultural heritage consultant”"),
    bio: t(
      "İyi giyimli, iyi konuşan, her soruya bir teklifle karşılık veren biri. Kimin için çalıştığını söylemez.",
      "Well dressed, well spoken, answers every question with an offer. He does not say whom he works for.",
    ),
    persona:
      "A charming, evasive fixer in his forties. Flatters, changes the subject smoothly, frames everything as a mutually beneficial deal. Never threatens outright. Shows flashes of weariness when pressed about his employer.",
    voice: t("Tatlı dilli, kaçamak, pazarlıkçı.", "Smooth, evasive, deal-making."),
    boundaries: t(
      "İşvereninin adını vermez. Yasa dışı bir şeyi açıkça kabul etmez; her şeyi 'koleksiyonerlik' diye adlandırır.",
      "He will not name his employer. He never openly admits to anything illegal; he calls all of it 'collecting'.",
    ),
    accent: "#b7a6d9",
    topics: [
      {
        id: "offer",
        keywords: { tr: ["teklif", "para", "anlaşma", "fon", "destek"], en: ["offer", "money", "deal", "fund", "support"] },
        answer: t(
          "Ben yalnızca kapıları açarım. Sizin merakınız var, müvekkilimin imkânı. İkisi bir araya gelirse herkes kazanır; kimse bir şey kaybetmez.",
          "I merely open doors. You have curiosity, my client has means. Bring the two together and everyone gains; nobody loses a thing.",
        ),
      },
      {
        id: "employer",
        keywords: { tr: ["kim", "patron", "müvekkil", "koleksiyoncu", "işveren"], en: ["who", "boss", "client", "collector", "employer"] },
        requiresEvidence: ["m09-teoman-ledger"],
        answer: t(
          "Adını ben de bilmiyorum, ister inanın ister inanmayın. Ödemeler bir şirketten gelir, talimatlar bir telefondan. Ona Koleksiyoncu derim; o da buna itiraz etmez.",
          "I do not know the name either, believe it or not. Payments come from a company, instructions from a phone. I call them the Collector; they do not object.",
        ),
        secretTerms: ["Koleksiyoncu", "the Collector"],
      },
    ],
    deflections: {
      tr: ["Ah, ne güzel bir soru. Ama önce size bir kahve ısmarlayayım.", "Müvekkilimin mahremiyetine saygı duymak zorundayım; siz de duyardınız."],
      en: ["Ah, what a lovely question. But first let me buy you a coffee.", "I must respect my client's privacy; you would do the same."],
    },
  },
  {
    id: "yusuf",
    name: "Yusuf Kaya",
    role: t("Millî park korucusu", "National park ranger"),
    bio: t(
      "Güllük Dağı'nın patikalarını ezbere bilir. Ziyaretçiyi dağdan çok, dağı ziyaretçiden korur; ikisini de sever.",
      "He knows the trails of Güllük Dağı by heart. He protects the mountain from visitors more than visitors from the mountain, and is fond of both.",
    ),
    persona:
      "A steady, practical park ranger in his fifties. Plain speech, safety first, no patience for bravado. Notices everything, says half of it. Gently humorous once you follow his instructions.",
    voice: t("Sade, temkinli, babacan.", "Plain, cautious, fatherly."),
    boundaries: t(
      "Kimseyi işaretli yolun dışına çıkarmaz ve siste, karanlıkta yürüyüşe izin vermez. Resmî kayıtları usulünce paylaşır.",
      "He takes no one off the marked trail and allows no hiking in fog or darkness. He shares official records only through proper channels.",
    ),
    accent: "#7fbf8a",
    topics: [
      {
        id: "safety",
        keywords: { tr: ["sis", "yol", "patika", "güvenli", "tehlike", "sarnıç"], en: ["fog", "trail", "path", "safe", "danger", "cistern"] },
        answer: t(
          "Dağda kural üçtür: işaretli yoldan çıkma, sarnıç ağzına yaklaşma, sis bastıysa olduğun kavşakta bekle. Kalıntı bin yıldır orada, yarın da orada olur.",
          "Three rules on the mountain: stay on the marked trail, keep away from cistern mouths, and if fog comes down, wait at the junction you are at. The ruins have been there a thousand years; they will be there tomorrow.",
        ),
      },
      {
        id: "visitors",
        keywords: { tr: ["ziyaretçi", "drone", "kayıt", "defter", "kim geldi"], en: ["visitor", "drone", "log", "record", "who came"] },
        requiresEvidence: ["m06-ranger-log"],
        answer: t(
          "Geçen hafta üç kişi geldi, drone uçurmak istedi; izin yok dedim. Biri bana 'fener' diye bir şey sordu. Deftere yazdım, çünkü böyle soru sorulmaz.",
          "Three people came last week wanting to fly a drone; I told them no permit, no flight. One asked me about a 'lantern'. I wrote it in the log, because nobody asks a question like that.",
        ),
        secretTerms: ["drone"],
      },
    ],
    deflections: {
      tr: ["Onu burada konuşmayalım; önce güvenli yere geçelim.", "Resmî kaydı görmeden bir şey demem."],
      en: ["Let us not talk about that here; first we get somewhere safe.", "I say nothing without seeing the official record."],
    },
  },
  {
    id: "ilker",
    name: "Prof. İlker Sayın",
    role: t("Emekli matematikçi", "Retired mathematician"),
    bio: t(
      "Kırk yıl geometri anlattı, emekli olunca Perge'ye taşındı. Apollonios'u bir meslektaşı gibi anar ve her şeyi tebeşirle açıklamak ister.",
      "He taught geometry for forty years and moved near Perge when he retired. He speaks of Apollonius as a colleague and wants to explain everything in chalk.",
    ),
    persona:
      "A delighted, digressive retired professor in his seventies. Loves a good question more than a good answer, lectures with enthusiasm, rewards patience. Asks Socratic questions instead of giving solutions.",
    voice: t("Coşkulu, dolambaçlı, soru soran.", "Enthusiastic, digressive, Socratic."),
    boundaries: t(
      "Bulmacanın cevabını söylemez; yalnızca doğru soruyu sordurur. Tarihî bir iddiayı kaynaksız kabul etmez.",
      "He will not give the answer to a puzzle, only lead you to the right question. He accepts no historical claim without a source.",
    ),
    accent: "#e3c888",
    topics: [
      {
        id: "apollonius",
        keywords: { tr: ["apollonios", "konik", "matematik", "geometri"], en: ["apollonius", "conic", "math", "geometry"] },
        answer: t(
          "Apollonios burada doğdu ve konikler üzerine sekiz kitap yazdı; bunu kaynaklar söylüyor. Gerisi, yani o eğrilerin birinin bize yol göstermesi, bizim küçük oyunumuz.",
          "Apollonius was born here and wrote eight books on conics; the sources tell us that. The rest, that one of those curves might point our way, is our own little game.",
        ),
      },
      {
        id: "curve",
        keywords: { tr: ["eğri", "parabol", "elips", "hiperbol", "odak"], en: ["curve", "parabola", "ellipse", "hyperbola", "focus"] },
        requiresEvidence: ["m05-conic-notebook"],
        answer: t(
          "Sana cevabı vermeyeceğim ama şunu sor: hangi eğri, uzaktan gelen her şeyi tek bir noktada toplar? Fısıltıyı düşün, aynayı düşün.",
          "I will not give you the answer, but ask yourself this: which curve gathers everything arriving from afar into a single point? Think of a whisper, think of a mirror.",
        ),
      },
    ],
    deflections: {
      tr: ["Güzel soru! Ama cevabı ben verirsem tadı kaçar.", "Bunun için önce elimizde bir çizim olmalı."],
      en: ["A fine question! But it would spoil it if I answered.", "For that we need a drawing in hand first."],
    },
  },
];

export interface AchievementDef {
  id: string;
  title: L;
  description: L;
  icon: string;
  rule: AchievementRule;
}

export const achievements: AchievementDef[] = [
  { id: "first-step", title: t("İlk Adım", "First Step"), description: t("İlk görevini tamamla.", "Complete your first mission."), icon: "footprint", rule: { type: "missions_completed", count: 1 } },
  { id: "chapter-five", title: t("Yarı Yol", "Halfway There"), description: t("Beş görev tamamla.", "Complete five missions."), icon: "compass", rule: { type: "missions_completed", count: 5 } },
  { id: "all-chapters", title: t("Pusula Tamam", "The Compass Complete"), description: t("On görevin hepsini tamamla.", "Complete all ten missions."), icon: "crown", rule: { type: "missions_completed", count: 10 } },
  { id: "keeper", title: t("Fener Bekçisi", "Lantern Keeper"), description: t("Üç görevi en iyi sonla bitir.", "Finish three missions with the best ending."), icon: "lantern", rule: { type: "triumphs", count: 3 } },
  { id: "many-paths", title: t("Başka Yollar", "Other Roads"), description: t("Sekiz farklı son keşfet.", "Discover eight different endings."), icon: "branch", rule: { type: "endings_discovered", count: 8 } },
  { id: "archivist", title: t("Arşivci", "Archivist"), description: t("Yirmi beş ipucu topla.", "Collect twenty-five clues."), icon: "scroll", rule: { type: "evidence_collected", count: 25 } },
  { id: "collector-of-clues", title: t("İz Sürücü", "Trail Reader"), description: t("Elli ipucu topla.", "Collect fifty clues."), icon: "magnifier", rule: { type: "evidence_collected", count: 50 } },
  { id: "on-site", title: t("Sahada", "In the Field"), description: t("Bir konumda check-in yap.", "Check in at a location."), icon: "pin", rule: { type: "check_ins", count: 1 } },
  { id: "wayfarer", title: t("Yolcu", "Wayfarer"), description: t("Beş farklı konumda check-in yap.", "Check in at five different locations."), icon: "map", rule: { type: "check_ins", count: 5 } },
  { id: "curator", title: t("Küratör", "Curator"), description: t("Beş konumu keşiflerine kaydet.", "Save five locations to your discoveries."), icon: "bookmark", rule: { type: "locations_saved", count: 5 } },
  { id: "finale", title: t("Açık Arşiv", "The Open Archive"), description: t("Final görevini tamamla.", "Complete the finale."), icon: "star", rule: { type: "mission_completed", missionId: "m10-pamphylian-compass" } },
];
