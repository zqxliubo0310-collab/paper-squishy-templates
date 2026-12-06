export const PACK_PRICE_USD = "9.99";
export const PACK_PATH = "/christmas-pack/";
export const PACK_NAME = "Christmas Complete Pack";
export const PACK_NAME_KO = "크리스마스 컴플리트 팩";

export type PackTemplate = {
  slug: string;
  name: string;
  nameKo: string;
  short: string;
  shortKo: string;
};

export const packTemplates: PackTemplate[] = [
  { slug: "christmas-stocking", name: "Christmas Stocking", nameKo: "크리스마스 양말", short: "A chubby red stocking with a white cuff and a little holly.", shortKo: "하얀 단과 작은 호랑가시나무가 달린 통통한 빨간 양말이에요." },
  { slug: "wrapped-gift", name: "Wrapped Gift", nameKo: "선물 상자", short: "A plump green present with a red ribbon and bow.", shortKo: "빨간 리본이 달린 통통한 초록 선물 상자예요." },
  { slug: "christmas-bell", name: "Christmas Bell", nameKo: "크리스마스 방울", short: "A gold bell with a tiny bow and a round clapper.", shortKo: "작은 리본과 동그란 추를 단 금색 방울이에요." },
  { slug: "christmas-ornament", name: "Christmas Ornament", nameKo: "크리스마스 오너먼트", short: "A shiny round bauble with cream stripes and a gold cap.", shortKo: "크림색 줄무늬와 금색 꼭지가 있는 반짝이는 구슬이에요." },
  { slug: "reindeer", name: "Reindeer", nameKo: "루돌프 (순록)", short: "A friendly brown reindeer with antlers and a green scarf.", shortKo: "뿔과 초록 목도리를 한 친근한 갈색 순록이에요." },
  { slug: "santa-hat", name: "Santa Hat", nameKo: "산타 모자", short: "A floppy red hat with a fluffy cuff and pom-pom.", shortKo: "폭신한 단과 폼폼이 달린 빨간 산타 모자예요." },
  { slug: "hot-cocoa-mug", name: "Hot Cocoa Mug", nameKo: "핫초코", short: "A warm mug with whipped cream and a candy cane.", shortKo: "휘핑크림과 캔디케인이 올라간 따뜻한 머그예요." },
  { slug: "christmas-wreath", name: "Christmas Wreath", nameKo: "크리스마스 리스", short: "A round holly wreath with berries and a red bow.", shortKo: "베리와 빨간 리본이 달린 둥근 호랑가시나무 리스예요." },
  { slug: "gingerbread-house", name: "Gingerbread House", nameKo: "진저브레드 하우스", short: "A little iced gingerbread house with candy windows.", shortKo: "사탕 창문이 있는 작은 아이싱 진저브레드 하우스예요." },
  { slug: "christmas-star", name: "Christmas Star", nameKo: "크리스마스 별", short: "A big gold star, ready to cut, tape and stuff.", shortKo: "오리고 붙이고 솜을 넣기 좋은 큰 금색 별이에요." },
  { slug: "holiday-penguin", name: "Holiday Penguin", nameKo: "펭귄", short: "A round penguin in a red hat, with orange beak and feet.", shortKo: "빨간 모자를 쓴 동글동글한 펭귄이에요." },
  { slug: "christmas-pudding", name: "Christmas Pudding", nameKo: "크리스마스 푸딩", short: "A brown pudding with dripping icing and holly on top.", shortKo: "아이싱과 호랑가시나무가 올라간 갈색 푸딩이에요." },
  { slug: "snowflake", name: "Snowflake", nameKo: "눈송이", short: "A chunky six-point snowflake that stays in one piece.", shortKo: "한 장으로 오려지는 통통한 여섯 갈래 눈송이예요." },
  { slug: "christmas-mitten", name: "Christmas Mitten", nameKo: "크리스마스 장갑", short: "A cozy red mitten with a white cuff and gold dots.", shortKo: "하얀 단과 금색 점이 있는 포근한 빨간 장갑이에요." },
  { slug: "christmas-candle", name: "Christmas Candle", nameKo: "크리스마스 양초", short: "A thick cream candle with a gold flame and a red band.", shortKo: "금색 불과 빨간 띠가 있는 두툼한 크림색 양초예요." },
  { slug: "holiday-sleigh", name: "Holiday Sleigh", nameKo: "홀리데이 썰매", short: "A red sleigh with gold trim and a little gift inside.", shortKo: "금색 테두리와 작은 선물이 있는 빨간 썰매예요." },
  { slug: "pine-cone", name: "Pine Cone", nameKo: "솔방울", short: "A brown pine cone with overlapping scales and a sprig.", shortKo: "겹겹 비늘과 작은 가지가 있는 갈색 솔방울이에요." },
  { slug: "holiday-bow", name: "Holiday Bow", nameKo: "홀리데이 리본", short: "A big red gift bow with a round knot in the middle.", shortKo: "가운데 매듭이 있는 큰 빨간 선물 리본이에요." },
  { slug: "polar-bear", name: "Polar Bear", nameKo: "북극곰", short: "A chubby white bear in a red scarf.", shortKo: "빨간 목도리를 한 통통한 하얀 곰이에요." },
  { slug: "christmas-lantern", name: "Christmas Lantern", nameKo: "크리스마스 랜턴", short: "A red lantern with a glowing window and a gold base.", shortKo: "빛나는 창과 금색 받침대가 있는 빨간 랜턴이에요." },
];

export const featuredPackSlugs = [
  "christmas-stocking",
  "wrapped-gift",
  "reindeer",
  "hot-cocoa-mug",
  "gingerbread-house",
  "holiday-penguin",
] as const;

/** Korean pack page: favorites first (루돌프, 핫초코), then house and penguin. */
export const featuredPackSlugsKo = [
  "reindeer",
  "hot-cocoa-mug",
  "gingerbread-house",
  "holiday-penguin",
] as const;

export const PACK_OFFER_LINE_KO =
  `크리스마스 전체 팩(20종 추가 도안)은 한 번 결제로 즉시 PDF 다운로드 가능합니다 ($${PACK_PRICE_USD})`;

export const packPreviewPath = (slug: string) =>
  `/images/pack-previews/${slug}.png`;
