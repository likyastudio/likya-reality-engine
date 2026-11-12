import type { L } from "@/engine/types";
import type { LocationCategory } from "@/db/schema";
import { t } from "./types";

/**
 * Real places and verified history.
 * Every statement in `facts` is tied to a source in `sources`, consulted on ACCESSED_ON.
 * Nothing in this file is fiction. Coordinates come from the cited reference pages.
 */

export const ACCESSED_ON = "2026-11-11";

export interface SourceDef {
  id: string;
  title: string;
  publisher: string;
  url: string;
  verification: "direct" | "indirect";
  note?: string;
}

export const sources: SourceDef[] = [
  { id: "wiki-hadrians-gate", title: "Hadrian's Gate", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Hadrian%27s_Gate", verification: "direct" },
  { id: "wiki-kaleici", title: "Kaleiçi", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Kalei%C3%A7i", verification: "direct" },
  { id: "wiki-yivliminare", title: "Yivliminare Mosque", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Yivliminare_Mosque", verification: "direct" },
  { id: "wiki-aspendos", title: "Aspendos", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Aspendos", verification: "direct" },
  { id: "wiki-perga", title: "Perga", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Perga", verification: "direct" },
  { id: "wiki-termessos", title: "Termessos", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Termessos", verification: "direct" },
  { id: "wiki-side", title: "Side, Turkey", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Side,_Turkey", verification: "direct" },
  { id: "wiki-olympos", title: "Olympos (Lycia)", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Olympos_(Lycia)", verification: "direct" },
  { id: "wiki-phaselis", title: "Phaselis", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Phaselis", verification: "direct" },
  { id: "wiki-antalya-museum", title: "Antalya Museum", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Antalya_Museum", verification: "direct" },
  { id: "wiki-duden", title: "Düden Waterfalls", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/D%C3%BCden_Waterfalls", verification: "direct" },
  {
    id: "unesco-aspendos-tentative",
    title: "The Theatre and Aqueducts of the Ancient City of Aspendos (Tentative List)",
    publisher: "UNESCO World Heritage Centre",
    url: "https://whc.unesco.org/en/tentativelists/6036/",
    verification: "indirect",
    note: "The UNESCO page refused automated access; title and 2015 submission year were confirmed through the listing at worldheritagesite.org/tentative/id/6036.",
  },
  {
    id: "dailysabah-unesco-2027",
    title: "Türkiye eyes new UNESCO sites at 2027 Istanbul session",
    publisher: "Daily Sabah",
    url: "https://www.dailysabah.com/life/turkiye-eyes-new-unesco-sites-at-2027-istanbul-session/news",
    verification: "indirect",
    note: "Read through a search summary rather than the full article; used only for Termessos' Tentative List status.",
  },
];

export interface FactDef {
  id: string;
  sourceId: string;
  period?: string;
  statement: L;
}

export interface LocationDef {
  id: string;
  name: L;
  summary: L;
  description: L;
  category: LocationCategory;
  district: string;
  lat: number;
  lng: number;
  geofenceRadiusM: number;
  ticketed: boolean;
  accessInfo: L;
  safetyNotes: L;
  closureNote?: L;
  officialUrl?: string;
  artMotif: string;
  qrEnabled?: boolean;
  facts: FactDef[];
}

const TICKETED = t(
  "Biletli ören yeri; yalnızca resmi ziyaret saatlerinde ve gündüz gezilir. Güncel saat ve ücretleri gitmeden önce resmi kaynaktan doğrula.",
  "Ticketed archaeological site, visited only during official daytime hours. Check current hours and fees with the official source before you go.",
);
const OPEN_STREET = t(
  "Herkese açık kamusal alan. Çevredeki işletme ve ibadet yerlerinin kendi kurallarına uy.",
  "Open public space. Respect the rules of nearby businesses and places of worship.",
);
const SITE_SAFETY = t(
  "İşaretli yollarda kal, bariyerleri aşma, kalıntılara tırmanma ya da dokunma. Yanına su ve şapka al; kapanış saatinden önce çık.",
  "Stay on marked paths, never cross barriers, and do not climb on or touch the remains. Carry water and a hat; leave before closing time.",
);

export const locations: LocationDef[] = [
  {
    id: "hadrian-gate",
    name: t("Hadrian Kapısı", "Hadrian's Gate"),
    summary: t("Üç kemerli Roma anıt kapısı; Kaleiçi'nin ayakta kalan tek giriş kapısı.", "A triple-arched Roman memorial gate, the only surviving entrance gate of the old city."),
    description: t(
      "Atatürk Caddesi'nden Kaleiçi'ne açılan mermer kapı. Kemerlerin altından geçerken ayağının altındaki şeffaf zemine bak: Roma döşemesi hâlâ orada.",
      "The marble gate that opens from Atatürk Avenue into Kaleiçi. As you pass beneath the arches, look down through the transparent floor: the Roman paving is still there.",
    ),
    category: "monument",
    district: "Muratpaşa",
    lat: 36.88523,
    lng: 30.70851,
    geofenceRadiusM: 150,
    ticketed: false,
    accessInfo: OPEN_STREET,
    safetyNotes: t("Kapı işlek bir caddeye açılır; fotoğraf çekerken trafiğe ve tramvay hattına dikkat et. Mermer zemin ıslakken kaygandır.", "The gate opens onto a busy avenue; mind traffic and the tram line while taking photos. The marble is slippery when wet."),
    artMotif: "gate",
    qrEnabled: true,
    facts: [
      { id: "hadrian-visit", sourceId: "wiki-hadrians-gate", period: "MS 130", statement: t("Kapı, MS 130'da kenti ziyaret eden Roma imparatoru Hadrianus onuruna yapılmıştır.", "The gate was built in honour of the Roman emperor Hadrian, who visited the city in 130 CE.") },
      { id: "hadrian-arches", sourceId: "wiki-hadrians-gate", statement: t("Dört paye üzerinde yükselen üç kemerli girişi vardır; yaklaşık 8 metre yüksekliğindedir ve beyaz mermerden, granit sütunlarla yapılmıştır.", "It has three arched entries rising above four pylons, stands about 8 metres high, and is built of white marble with granite columns.") },
      { id: "hadrian-paving", sourceId: "wiki-hadrians-gate", statement: t("Şeffaf zeminin altında özgün Roma döşemesi ve üzerindeki derin araba tekerleği izleri görülebilir.", "The original Roman walkway, with deep grooves worn by carts, is visible beneath transparent flooring.") },
      { id: "hadrian-beaufort", sourceId: "wiki-hadrians-gate", period: "1817–1959", statement: t("Kapıyı 1817'de İrlandalı hidrograf Francis Beaufort belgelemiş; yapı 1959'da restore edilmiştir.", "The Irish hydrographer Francis Beaufort documented the gate in 1817; it was restored in 1959.") },
      { id: "hadrian-towers", sourceId: "wiki-hadrians-gate", statement: t("İki yanında birer kule bulunur. Kuzey kulesinin alt bölümü Roma dönemine aittir; üst bölümü 13. yüzyılda Selçuklu sultanı I. Alâeddin Keykubad döneminde yeniden yapılmıştır.", "A tower stands on each side. The lower part of the northern tower is Roman; its upper part was rebuilt in the 13th century under the Seljuk sultan Alaeddin Keykubad I.") },
    ],
  },
  {
    id: "kaleici",
    name: t("Kaleiçi", "Kaleiçi Old Town"),
    summary: t("Surlarla çevrili tarihî kent merkezi; antik Attaleia'nın kalbi.", "The walled historic centre of Antalya, heart of ancient Attaleia."),
    description: t(
      "Dar sokaklar, cumbalı evler ve limana inen taş merdivenler. Kaleiçi bir açık hava müzesi değil, hâlâ yaşayan bir mahalledir; sakinlerine saygıyla gez.",
      "Narrow lanes, bay-windowed houses and stone steps down to the harbour. Kaleiçi is not an open-air museum but a living neighbourhood; explore it with respect for its residents.",
    ),
    category: "old-town",
    district: "Muratpaşa",
    lat: 36.8841,
    lng: 30.7056,
    geofenceRadiusM: 400,
    ticketed: false,
    accessInfo: OPEN_STREET,
    safetyNotes: t("Sokaklar taş döşeli ve yer yer diktir; rahat ayakkabı giy. Özel mülklere ve kapalı avlulara girme.", "The lanes are cobbled and steep in places; wear comfortable shoes. Do not enter private property or closed courtyards."),
    artMotif: "oldtown",
    facts: [
      { id: "kaleici-centre", sourceId: "wiki-kaleici", statement: t("Kaleiçi, Antalya'nın antik surlarla çevrili ve eski limana bakan tarihî kent merkezidir; bugün de bir yerleşim mahallesidir.", "Kaleiçi is Antalya's historic city centre, enclosed by ancient walls and overlooking the old harbour; it remains a residential neighbourhood today.") },
      { id: "kaleici-attalus", sourceId: "wiki-kaleici", period: "MÖ 2. yüzyıl", statement: t("Antik kent, MÖ 2. yüzyılda II. Attalos Philadelphos tarafından kurulmuştur.", "The ancient city was founded in the 2nd century BCE by Attalus II Philadelphus.") },
      { id: "kaleici-golden-apple", sourceId: "wiki-kaleici", period: "1984", statement: t("Bölgedeki koruma ve restorasyon çalışmaları nedeniyle Kültür ve Turizm Bakanlığı 1984'te FIJET'in Altın Elma Ödülü'nü almıştır.", "In 1984 the Ministry of Culture and Tourism received FIJET's Golden Apple Award for preservation and restoration work in the district.") },
    ],
  },
  {
    id: "old-harbor",
    name: t("Antalya Eski Limanı", "Antalya Old Harbour"),
    summary: t("Antik liman, bugün yat limanı; Kaleiçi surlarının hemen altında.", "The ancient harbour, now a yacht marina, right beneath the walls of Kaleiçi."),
    description: t(
      "Falezlerin kucakladığı küçük koy, yüzyıllarca kentin denize açılan kapısıydı. Rıhtımda yürürken surlara ve taş mendireğe bak.",
      "This small cove held by the cliffs was the city's door to the sea for centuries. Walk the quay and look up at the walls and along the stone breakwater.",
    ),
    category: "harbor",
    district: "Muratpaşa",
    lat: 36.8843,
    lng: 30.7023,
    geofenceRadiusM: 200,
    ticketed: false,
    accessInfo: OPEN_STREET,
    safetyNotes: t("Rıhtım kenarında korkuluk olmayan bölümler var; kenara yaklaşma ve ıslak zeminde dikkatli ol. Yalnızca lisanslı teknelere bin ve can yeleği iste.", "Parts of the quay have no railing; keep back from the edge and take care on wet stone. Board licensed boats only and ask for a life jacket."),
    artMotif: "harbor",
    qrEnabled: true,
    facts: [
      { id: "harbor-marina", sourceId: "wiki-kaleici", statement: t("Antik liman bugün modern bir yat limanıdır ve bölgenin odak noktası olmayı sürdürür.", "The ancient harbour is now a modern yacht marina and remains a focal point of the area.") },
      { id: "harbor-breakwater", sourceId: "wiki-kaleici", statement: t("Antik liman mendireğinin bazı bölümleri günümüze ulaşmıştır.", "Parts of the ancient harbour breakwater survive.") },
    ],
  },
  {
    id: "yivli-minare",
    name: t("Yivli Minare", "Yivli (Fluted) Minaret"),
    summary: t("Kırmızı tuğladan sekiz yivli Selçuklu minaresi; Antalya'nın simgesi.", "An eight-fluted Seljuk minaret of red brick, the emblem of Antalya."),
    description: t(
      "Kaleiçi'nin üstünde yükselen minare, şehrin hemen her noktasından seçilir. Cami bir ibadet yeridir; ziyaret sırasında sessiz ol ve kıyafet kurallarına uy.",
      "Rising above Kaleiçi, the minaret can be picked out from almost anywhere in the city. The mosque is a place of worship; keep quiet and follow the dress code when visiting.",
    ),
    category: "monument",
    district: "Muratpaşa",
    lat: 36.88639,
    lng: 30.70444,
    geofenceRadiusM: 150,
    ticketed: false,
    accessInfo: t("Avlu ve çevresi herkese açıktır. Cami namaz vakitleri dışında, kurallara uyarak ziyaret edilebilir.", "The courtyard and its surroundings are open to all. The mosque may be visited outside prayer times, following its rules."),
    safetyNotes: t("Avluda merdivenler ve kot farkları var. İbadet edenleri fotoğraflama.", "The courtyard has steps and changes of level. Do not photograph worshippers."),
    artMotif: "minaret",
    facts: [
      { id: "yivli-built", sourceId: "wiki-yivliminare", period: "y. 1230", statement: t("Cami, Selçukluların 1216'da Antalya'yı almasının ardından, yaklaşık 1230'da yıkık bir Bizans kilisesinin yerine yapılmıştır.", "The mosque was built around 1230, after the Seljuk conquest of Antalya in 1216, on the site of a ruined Byzantine church.") },
      { id: "yivli-eight", sourceId: "wiki-yivliminare", statement: t("Minare 38 metre yüksekliğindedir; kare taş bir kaide üzerinde kırmızı tuğladan sekiz yivli bir gövdesi vardır.", "The minaret is 38 metres high, with a body of eight fluted sections in red brick rising from a square stone base.") },
      { id: "yivli-keykubad", sourceId: "wiki-yivliminare", period: "1220–1237", statement: t("Minarenin I. Alâeddin Keykubad döneminde (1220–1237) yaptırıldığı düşünülür.", "The minaret was likely commissioned under Alaaddin Keykubad I (1220–1237).") },
      { id: "yivli-rebuilt", sourceId: "wiki-yivliminare", period: "1373", statement: t("Cami 1373'te Hamidoğullarından Mehmet Bey tarafından yeniden yaptırılmıştır.", "The mosque was rebuilt in 1373 by Mehmet Bey of the Hamidids.") },
      { id: "yivli-museum-years", sourceId: "wiki-antalya-museum", period: "1937–1972", statement: t("Antalya Müzesi 1937'den 1972'ye kadar Yivli Minare Camii'nde hizmet vermiştir.", "From 1937 to 1972 the Antalya Museum operated in the Yivli Minare Mosque.") },
    ],
  },
  {
    id: "aspendos",
    name: t("Aspendos", "Aspendos"),
    summary: t("Mimar Zenon'un Roma tiyatrosu ve ters sifonlu su kemerleriyle ünlü antik kent.", "An ancient city famed for the architect Zenon's Roman theatre and its inverted-siphon aqueduct."),
    description: t(
      "Köprüçay kıyısındaki tepede, sahne binası neredeyse eksiksiz ayakta duran bir tiyatro. Tiyatronun ardındaki ovada su kemerinin kuleleri görülür.",
      "On a hill by the Köprüçay river stands a theatre whose stage building is almost complete. On the plain behind it you can see the towers of the aqueduct.",
    ),
    category: "ancient-city",
    district: "Serik",
    lat: 36.93889,
    lng: 31.17222,
    geofenceRadiusM: 400,
    ticketed: true,
    accessInfo: TICKETED,
    safetyNotes: t("Tiyatro basamakları dik ve yüksektir; korkuluk yoktur. Üst sıralara çıkarken dikkat et, çocukları yalnız bırakma. Yaz öğlesinde gölge azdır.", "The theatre steps are steep and tall, with no handrails. Take care on the upper rows and keep children close. There is little shade at midday in summer."),
    officialUrl: "https://muze.gov.tr",
    artMotif: "theatre",
    facts: [
      { id: "aspendos-zenon", sourceId: "wiki-aspendos", period: "MS 155", statement: t("Roma tiyatrosu MS 155'te kentli Yunan mimar Zenon tarafından yapılmıştır; çapı 96 metredir.", "The Roman theatre was built in 155 CE by Zenon, a Greek architect from the city; its diameter is 96 metres.") },
      { id: "aspendos-seljuk", sourceId: "wiki-aspendos", period: "13. yüzyıl", statement: t("Selçuklular tiyatroyu zaman zaman onarıp kervansaray olarak kullanmış; 13. yüzyılda sahne binası saraya dönüştürülmüştür.", "The Seljuks periodically repaired the theatre and used it as a caravanserai; in the 13th century the stage building was converted into a palace.") },
      { id: "aspendos-aqueduct", sourceId: "wiki-aspendos", statement: t("Yaklaşık 19 km uzunluğundaki Roma su kemerinin son 2 km'si ters sifon olarak tasarlanmıştır.", "The final 2 km of the roughly 19 km Roman aqueduct is an inverted siphon.") },
      { id: "aspendos-river", sourceId: "wiki-aspendos", statement: t("Kent, Eurymedon (Köprüçay) ırmağı kıyısında, Akdeniz'den yaklaşık 16 km içeride kurulmuştur.", "The city stood on the Eurymedon river, about 16 km inland from the Mediterranean.") },
      { id: "aspendos-coins", sourceId: "wiki-aspendos", period: "y. MÖ 500", statement: t("Aspendos yaklaşık MÖ 500'den itibaren sikke basmıştır; sikkelerde sıklıkla bir sapancı ve triskeles görülür.", "Aspendos minted coins from around 500 BCE; they often show a slinger and a triskelion.") },
      { id: "aspendos-tentative", sourceId: "unesco-aspendos-tentative", period: "2015", statement: t("Aspendos Antik Kenti Tiyatrosu ve Su Kemerleri 2015'te UNESCO Dünya Mirası Geçici Listesi'ne alınmıştır.", "The Theatre and Aqueducts of the Ancient City of Aspendos were added to the UNESCO World Heritage Tentative List in 2015.") },
    ],
  },
  {
    id: "perge",
    name: t("Perge", "Perge"),
    summary: t("Matematikçi Apollonios'un kenti; Helenistik kule kapısı ve sütunlu caddesiyle.", "City of the mathematician Apollonius, with its Hellenistic tower gate and colonnaded street."),
    description: t(
      "Aksu ovasında, yuvarlak kuleli kapının ardında uzanan sütunlu cadde. Perge'den çıkan pek çok heykel bugün Antalya Müzesi koleksiyonundadır.",
      "On the Aksu plain, a colonnaded street stretches beyond the round-towered gate. Many statues found at Perge are now in the Antalya Museum collection.",
    ),
    category: "ancient-city",
    district: "Aksu",
    lat: 36.96139,
    lng: 30.85389,
    geofenceRadiusM: 500,
    ticketed: true,
    accessInfo: TICKETED,
    safetyNotes: SITE_SAFETY,
    officialUrl: "https://muze.gov.tr",
    artMotif: "columns",
    facts: [
      { id: "perge-apollonius", sourceId: "wiki-perga", period: "y. MÖ 262–190", statement: t("Konikler üzerine sekiz kitap yazan matematikçi Apollonios (y. MÖ 262 – y. MÖ 190) Perge'de doğmuştur.", "The mathematician Apollonius (c. 262 – c. 190 BCE), who wrote eight books on conic sections, was born in Perga.") },
      { id: "perge-walls", sourceId: "wiki-perga", period: "MÖ 3. yüzyıl", statement: t("Surlar MÖ 3. yüzyıla tarihlenir ve üç kapısı vardır; güney kapısında konik çatılı, üç katlı iki kule bulunur.", "The walls date from the 3rd century BCE and had three gates; the south gate has two three-storey towers with conical roofs.") },
      { id: "perge-plancia", sourceId: "wiki-perga", period: "MS 2. yüzyıl başı", statement: t("Artemis rahibesi ve kentin büyük hayırseveri Plancia Magna, MS 2. yüzyıl başında Helenistik kapıyı anıtsal bir kapı kompleksine dönüştürmüştür.", "Plancia Magna, priestess of Artemis and a major benefactor, expanded the Hellenistic gates into a monumental gate complex in the early 2nd century CE.") },
      { id: "perge-paul", sourceId: "wiki-perga", statement: t("Elçilerin İşleri'ne göre (13:13; 14:24–25) Pavlus yolculuğu sırasında Perge'ye gelmiş ve dönüşte burada vaaz vermiştir.", "According to the Acts of the Apostles (13:13; 14:24–25), Paul came to Perga on his journey and preached there on his return.") },
      { id: "perge-artemis", sourceId: "wiki-perga", statement: t("Perge, tapınağı kentin dışındaki bir tepede bulunan Artemis kültüyle tanınırdı.", "Perga was known for its cult of Artemis, whose temple stood on a hill outside the town.") },
    ],
  },
  {
    id: "termessos",
    name: t("Termessos", "Termessos"),
    summary: t("Güllük Dağı'nda, yaklaşık 1.000 metrede bir dağ kenti; İskender'in alamadığı yer.", "A mountain city at about 1,000 metres on Güllük Dağı, the place Alexander did not take."),
    description: t(
      "Millî parkın çam ormanları içinden yürüyerek ulaşılan kent, bulutların hizasındaki tiyatrosuyla unutulmaz. Burası bir doğa koruma alanıdır.",
      "Reached on foot through the pine forest of the national park, the city is unforgettable for its theatre at cloud level. This is a protected natural area.",
    ),
    category: "ancient-city",
    district: "Döşemealtı",
    lat: 36.9825,
    lng: 30.46472,
    geofenceRadiusM: 600,
    ticketed: true,
    accessInfo: t("Millî park girişi biletlidir; ören yeri otoparktan dik bir patikayla yürünerek gezilir. Yalnızca gündüz ve resmi saatlerde ziyaret et.", "The national park entrance is ticketed; the site is reached on foot by a steep trail from the car park. Visit in daylight and official hours only."),
    safetyNotes: t("Patika dik, taşlı ve yer yer kaygandır; sağlam ayakkabı şart. İşaretli yoldan ayrılma, sarnıç ve uçurum kenarlarına yaklaşma. Siste ya da yağışta yürüyüşe çıkma; bol su al ve hava kararmadan dön.", "The trail is steep, rocky and slippery in places; sturdy shoes are essential. Do not leave the marked route or approach cisterns and cliff edges. Do not hike in fog or rain; carry plenty of water and return before dusk."),
    officialUrl: "https://muze.gov.tr",
    artMotif: "mountain",
    facts: [
      { id: "termessos-altitude", sourceId: "wiki-termessos", statement: t("Kent, Solymos (Güllük) Dağı'nın güneybatı yamacında, yaklaşık 1.000 metre yükseklikte kurulmuştur.", "The city was built at about 1,000 metres on the south-west side of Mount Solymos (Güllük Dağı).") },
      { id: "termessos-solymi", sourceId: "wiki-termessos", statement: t("Kent halkı kendini, Pisidyalı bir halk olan Solymler olarak adlandırırdı; Homeros İlyada'da Solymlerden söz eder.", "The inhabitants called themselves the Solymi, a Pisidian people; Homer mentions the Solymi in the Iliad.") },
      { id: "termessos-alexander", sourceId: "wiki-termessos", period: "MÖ 333", statement: t("Büyük İskender MÖ 333'te kenti kuşatmış ama almamış, kuzeye, Sagalassos'a yönelmiştir.", "Alexander the Great surrounded the city in 333 BCE but did not take it, and marched north to Sagalassos instead.") },
      { id: "termessos-theatre", sourceId: "wiki-termessos", statement: t("Tiyatro yaklaşık 4.000–5.000 izleyici alırdı.", "The theatre held some 4,000–5,000 spectators.") },
      { id: "termessos-aqueduct", sourceId: "wiki-termessos", statement: t("Bir depremin su yolunu yıkıp kentin suyunu kesmesinin ardından kent terk edilmiştir.", "The city was abandoned after an earthquake destroyed its aqueduct and cut off the water supply.") },
      { id: "termessos-park", sourceId: "wiki-termessos", statement: t("Termessos, Güllük Dağı-Termessos Millî Parkı sınırları içindedir.", "Termessos lies within the Mount Güllük-Termessos National Park.") },
      { id: "termessos-tentative", sourceId: "dailysabah-unesco-2027", period: "2000", statement: t("Güllük Dağı-Termessos Millî Parkı 2000'den beri UNESCO Dünya Mirası Geçici Listesi'ndedir.", "Güllük Dağı-Termessos National Park has been on the UNESCO World Heritage Tentative List since 2000.") },
    ],
  },
  {
    id: "side",
    name: t("Side", "Side"),
    summary: t("Yarımadanın ucunda Apollon Tapınağı'yla bilinen antik liman kenti.", "An ancient port city known for the Temple of Apollo at the tip of its peninsula."),
    description: t(
      "Antik kent bugünkü kasabanın içinde yaşar: tiyatro, sütunlu yollar ve yarımadanın ucunda gün batımına bakan tapınak sütunları.",
      "The ancient city lives inside today's town: the theatre, colonnaded roads, and at the end of the peninsula the temple columns facing the sunset.",
    ),
    category: "ancient-city",
    district: "Manavgat",
    lat: 36.76667,
    lng: 31.38889,
    geofenceRadiusM: 500,
    ticketed: false,
    accessInfo: t("Tapınak çevresi ve antik sokaklar herkese açıktır; tiyatro ve müze biletlidir. Güncel bilgiyi resmi kaynaktan doğrula.", "The temple area and ancient streets are open to all; the theatre and museum are ticketed. Check current details with the official source."),
    safetyNotes: t("Gün batımında tapınak çevresi çok kalabalıktır; eşyalarına dikkat et. Sütunlara ve bloklara tırmanma; kıyıdaki kayalar kaygandır.", "The temple area is very crowded at sunset; watch your belongings. Do not climb the columns or blocks; the shoreline rocks are slippery."),
    officialUrl: "https://muze.gov.tr",
    artMotif: "temple",
    qrEnabled: true,
    facts: [
      { id: "side-founding", sourceId: "wiki-side", period: "MÖ 7. yüzyıl", statement: t("Antik yazarlara göre Side, büyük olasılıkla MÖ 7. yüzyılda Aiolis'teki Kyme'den gelen Yunan yerleşimcilerce kurulmuştur.", "According to ancient authors, Side was founded by Greek settlers from Cyme in Aeolis, probably in the 7th century BCE.") },
      { id: "side-alexander", sourceId: "wiki-side", period: "MÖ 333", statement: t("Büyük İskender MÖ 333'te Side'yi savaşmadan almış ve kentte bir garnizon bırakmıştır.", "Alexander the Great occupied Side without a struggle in 333 BCE and left a garrison there.") },
      { id: "side-theatre", sourceId: "wiki-side", period: "MS 2. yüzyıl", statement: t("MS 2. yüzyıla ait tiyatro yaklaşık 15.000–20.000 kişi alırdı; Bizans döneminde iki şapelli bir açık hava kutsal alanına dönüştürülmüştür.", "The 2nd-century theatre seated about 15,000–20,000 people; in Byzantine times it was converted into an open-air sanctuary with two chapels.") },
      { id: "side-apollo", sourceId: "wiki-side", statement: t("Apollon Tapınağı, Side yarımadasının ucunda yer alır.", "The Temple of Apollo stands at the end of Side's peninsula.") },
    ],
  },
  {
    id: "olympos",
    name: t("Olympos", "Olympos"),
    summary: t("Dere yatağı boyunca ormana gömülü, denize açılan Likya kenti.", "A Lycian city sunk in forest along a stream bed that opens onto the sea."),
    description: t(
      "Kalıntılar bir derenin iki yakasında, defne ve çam gölgesinde uzanır; patika seni doğrudan sahile çıkarır.",
      "The remains lie on both banks of a stream under laurel and pine; the path leads you straight out to the beach.",
    ),
    category: "ancient-city",
    district: "Kumluca",
    lat: 36.39611,
    lng: 30.4725,
    geofenceRadiusM: 500,
    ticketed: true,
    accessInfo: TICKETED,
    safetyNotes: t("Dere yatağı yağıştan sonra taşabilir ve taşlar kaygandır; işaretli patikada kal. Ormanda kesinlikle ateş yakma. Sıcak aylarda su taşı.", "The stream can rise after rain and the stones are slippery; stay on the marked path. Never light a fire in the forest. Carry water in the hot months."),
    officialUrl: "https://muze.gov.tr",
    artMotif: "forest",
    facts: [
      { id: "olympos-votes", sourceId: "wiki-olympos", statement: t("Strabon'a göre Olympos, Likya Birliği meclisinde üç oy hakkına sahip altı kentten biriydi.", "According to Strabo, Olympos was one of six cities holding three votes in the assembly of the Lycian League.") },
      { id: "olympos-zeniketes", sourceId: "wiki-olympos", period: "MÖ 1. yüzyıl", statement: t("MÖ 1. yüzyılda kent korsanlıkla anılmış; Publius Servilius Vatia komutasındaki Roma kuvvetleri korsan Zeniketes'in Olympos çevresindeki kalesini kuşatmıştır.", "In the 1st century BCE the city was linked to piracy; Roman forces under Publius Servilius Vatia besieged the pirate Zeniketes' fortress around Olympos.") },
      { id: "olympos-readmitted", sourceId: "wiki-olympos", period: "MS 1. yüzyıl", statement: t("Korsanlık çatışmasındaki rolü yüzünden Birlik'teki konumunu yitiren kent, ancak MS 1. yüzyılda yeniden kabul edilmiştir.", "Having lost its standing in the League over its role in the piracy conflict, the city was readmitted only in the 1st century CE.") },
    ],
  },
  {
    id: "phaselis",
    name: t("Phaselis", "Phaselis"),
    summary: t("Çam ormanı içinde üç limanlı antik kent.", "An ancient city with three harbours set in pine forest."),
    description: t(
      "Ana cadde iki limanı birbirine bağlar; çamların arasından yürürken bir yanında bir koy, öbür yanında başka bir koy görürsün.",
      "The main street joins two of the harbours; walking between the pines you see one cove on one side and another on the other.",
    ),
    category: "ancient-city",
    district: "Kemer",
    lat: 36.52361,
    lng: 30.55222,
    geofenceRadiusM: 500,
    ticketed: true,
    accessInfo: TICKETED,
    safetyNotes: t("Yalnızca izin verilen koylarda ve cankurtaran uyarılarına uyarak yüz. Sualtındaki ve kıyıdaki kalıntılara basma, dokunma. Orman içinde ateş yakma.", "Swim only in permitted coves and follow lifeguard warnings. Do not stand on or touch remains underwater or on the shore. Never light a fire in the forest."),
    officialUrl: "https://muze.gov.tr",
    artMotif: "coast",
    facts: [
      { id: "phaselis-rhodians", sourceId: "wiki-phaselis", period: "y. MÖ 690", statement: t("Kent, yaklaşık MÖ 690'da Rodoslu kolonistlerce kurulmuştur.", "The city was founded by colonists from Rhodes around 690 BCE.") },
      { id: "phaselis-harbours", sourceId: "wiki-phaselis", statement: t("Kentin üç limanı vardır: Kuzey Limanı, Savaş Limanı ve bugün en önemlisi sayılan Korunaklı (Güneş) Limanı.", "The city has three harbours: the Northern Harbour, the Battle Harbour and the Protected (Sun) Harbour, the most important today.") },
      { id: "phaselis-gate", sourceId: "wiki-phaselis", statement: t("Ana caddenin güney ucunda Hadrianus Su Yolu Kapısı yer alır.", "The Hadrian Waterway Gate stands on the southern part of the main street.") },
      { id: "phaselis-alexander", sourceId: "wiki-phaselis", statement: t("Kent, Büyük İskender tarafından ele geçirilmiştir.", "The city was captured by Alexander the Great.") },
    ],
  },
  {
    id: "antalya-museum",
    name: t("Antalya Müzesi", "Antalya Museum"),
    summary: t("Perge heykelleriyle ünlü bölge müzesi; 1922'de kuruldu.", "The regional museum famed for its Perge statues, founded in 1922."),
    description: t(
      "Bölgedeki kazılardan çıkan eserlerin evi. Hikâyedeki kurgusal karakterlerimizden Mira burada çalışır; ama gerçek müzenin ziyaret durumunu her zaman resmi kaynaktan doğrula.",
      "Home to finds from excavations across the region. Our fictional character Mira works here in the story, but always check the real museum's visiting status with the official source.",
    ),
    category: "museum",
    district: "Konyaaltı",
    lat: 36.8856,
    lng: 30.6797,
    geofenceRadiusM: 200,
    ticketed: true,
    accessInfo: t("Müze binası için aşağıdaki kapalılık notuna bak; güncel durumu resmi kaynaktan doğrula.", "See the closure note below for the museum building; confirm the current status with the official source."),
    safetyNotes: t("Şantiye alanına ve kapalı bölümlere girme. Çevredeki kaldırım ve tramvay durağını kullan.", "Do not enter the construction area or closed sections. Use the surrounding pavement and tram stop."),
    closureNote: t(
      "Başvurduğumuz kaynağa göre müze, yeniden yapım için Temmuz 2025'ten beri kapalıdır. Gitmeden önce resmi kaynaktan doğrula; bu konumla ilgili her içerik uzaktan da keşfedilebilir.",
      "According to our source, the museum has been closed since July 2025 for rebuilding. Confirm with the official source before going; everything linked to this location can be explored remotely.",
    ),
    officialUrl: "https://muze.gov.tr",
    artMotif: "museum",
    facts: [
      { id: "museum-founded", sourceId: "wiki-antalya-museum", period: "1922", statement: t("Müze 1922'de kurulmuştur. Kurucusu Süleyman Fikri Bey, 1919'da gönüllü eski eserler memuru olarak eserleri toplamaya başlamıştı.", "The museum was founded in 1922. Its founder, Süleyman Fikri Bey, had begun collecting artefacts in 1919 as a voluntary curator of antiquities.") },
      { id: "museum-halls", sourceId: "wiki-antalya-museum", statement: t("Müzede 13 sergi salonu ve bir açık hava sergi alanı bulunur; Perge'den çıkan çok sayıda Roma heykeli sergilenir.", "The museum has 13 exhibition halls and an open-air area, and displays many Roman statues from Perge.") },
      { id: "museum-prize", sourceId: "wiki-antalya-museum", period: "1988", statement: t("Müze 1988'de Avrupa Konseyi Özel Ödülü'nü kazanmıştır.", "The museum won the European Council Special Prize in 1988.") },
    ],
  },
  {
    id: "duden-lower",
    name: t("Aşağı Düden Şelalesi", "Lower Düden Waterfall"),
    summary: t("Düden Çayı'nın falezlerden Akdeniz'e döküldüğü 40 metrelik şelale.", "The 40-metre waterfall where the Düden river drops from the cliffs into the Mediterranean."),
    description: t(
      "Lara yolundaki parkta, nehir bir anda denize kavuşur. Şelaleyi korkuluklu seyir teraslarından izle.",
      "In the park on the Lara road, the river meets the sea all at once. Watch the falls from the railed viewing terraces.",
    ),
    category: "nature",
    district: "Muratpaşa",
    lat: 36.851,
    lng: 30.783361,
    geofenceRadiusM: 250,
    ticketed: false,
    accessInfo: t("Başvurduğumuz kaynağa göre Düden Parkı ücretsizdir ve gün boyu açıktır. Güvenliğin için gündüz ziyaret et.", "According to our source, Düden Park is free and open around the clock. For your safety, visit in daylight."),
    safetyNotes: t("Falez kenarı tehlikelidir: korkulukları asla aşma, kenarda fotoğraf için eğilme. Zemin su serpintisinden ıslak ve kaygandır.", "The cliff edge is dangerous: never cross the railings or lean out for a photo. The ground is wet and slippery from spray."),
    artMotif: "waterfall",
    facts: [
      { id: "duden-two", sourceId: "wiki-duden", statement: t("Düden Şelaleleri, Düden Çayı üzerindeki iki şelaleden oluşur.", "The Düden Waterfalls are two waterfalls on the Düden river.") },
      { id: "duden-lower-height", sourceId: "wiki-duden", statement: t("Aşağı Düden Şelalesi 40 metre yüksekliğindedir ve nehir burada Akdeniz'e dökülür.", "The Lower Düden Waterfall is 40 metres high, and here the river falls into the Mediterranean Sea.") },
    ],
  },
];

export interface RouteGuideDef {
  id: string;
  name: L;
  description: L;
  mode: "walk" | "drive";
  locationIds: string[];
  safetyNote: L;
}

export const routeGuides: RouteGuideDef[] = [
  {
    id: "kaleici-walk",
    name: t("Kaleiçi Yürüyüşü", "Kaleiçi Walk"),
    description: t("Hadrian Kapısı'ndan girip Kaleiçi sokaklarından Yivli Minare'ye, oradan limana inen kısa bir gündüz yürüyüşü.", "A short daytime walk: in through Hadrian's Gate, along the lanes of Kaleiçi to the Yivli Minaret, then down to the harbour."),
    mode: "walk",
    locationIds: ["hadrian-gate", "kaleici", "yivli-minare", "old-harbor"],
    safetyNote: t("Tamamı kamusal sokaklardan geçer. Limana inen merdivenler diktir; asansörlü seyir terasını da kullanabilirsin.", "The whole route follows public streets. The steps down to the harbour are steep; you can also use the viewing terrace lift."),
  },
  {
    id: "pamphylia-day",
    name: t("Pamfilya Günü", "A Pamphylia Day"),
    description: t("Perge, Aspendos ve Side'yi doğuya doğru sırayla gezen bir günlük araç rotası.", "A one-day drive heading east through Perge, Aspendos and Side in turn."),
    mode: "drive",
    locationIds: ["perge", "aspendos", "side"],
    safetyNote: t("Ören yerleri arasında araçla ya da lisanslı turla git. Her alanın kapanış saatini önceden doğrula ve öğle sıcağında mola ver.", "Travel between sites by car or licensed tour. Confirm each site's closing time in advance and rest during the midday heat."),
  },
  {
    id: "lycian-coast",
    name: t("Likya Kıyısı", "The Lycian Coast"),
    description: t("Antalya'dan güneye, çam ormanlarının içindeki Phaselis ve Olympos'a uzanan kıyı rotası.", "The coastal route south from Antalya to Phaselis and Olympos among the pine forests."),
    mode: "drive",
    locationIds: ["phaselis", "olympos"],
    safetyNote: t("Kıyı yolu virajlıdır; acele etme. Ormanda ateş yakma ve yalnızca izin verilen koylarda yüz.", "The coast road is winding; do not rush. Never light fires in the forest and swim only in permitted coves."),
  },
];
