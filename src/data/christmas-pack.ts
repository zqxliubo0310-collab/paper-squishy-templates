export const PACK_PRICE_USD = "9.99";
export const PACK_PATH = "/christmas-pack/";
export const PACK_NAME = "Christmas Complete Pack";

export type PackTemplate = {
  slug: string;
  name: string;
  short: string;
};

export const packTemplates: PackTemplate[] = [
  { slug: "christmas-stocking", name: "Christmas Stocking", short: "A chubby red stocking with a white cuff and a little holly." },
  { slug: "wrapped-gift", name: "Wrapped Gift", short: "A plump green present with a red ribbon and bow." },
  { slug: "christmas-bell", name: "Christmas Bell", short: "A gold bell with a tiny bow and a round clapper." },
  { slug: "christmas-ornament", name: "Christmas Ornament", short: "A shiny round bauble with cream stripes and a gold cap." },
  { slug: "reindeer", name: "Reindeer", short: "A friendly brown reindeer with antlers and a green scarf." },
  { slug: "santa-hat", name: "Santa Hat", short: "A floppy red hat with a fluffy cuff and pom-pom." },
  { slug: "hot-cocoa-mug", name: "Hot Cocoa Mug", short: "A warm mug with whipped cream and a candy cane." },
  { slug: "christmas-wreath", name: "Christmas Wreath", short: "A round holly wreath with berries and a red bow." },
  { slug: "gingerbread-house", name: "Gingerbread House", short: "A little iced gingerbread house with candy windows." },
  { slug: "christmas-star", name: "Christmas Star", short: "A big gold star, ready to cut, tape and stuff." },
  { slug: "holiday-penguin", name: "Holiday Penguin", short: "A round penguin in a red hat, with orange beak and feet." },
  { slug: "christmas-pudding", name: "Christmas Pudding", short: "A brown pudding with dripping icing and holly on top." },
  { slug: "snowflake", name: "Snowflake", short: "A chunky six-point snowflake that stays in one piece." },
  { slug: "christmas-mitten", name: "Christmas Mitten", short: "A cozy red mitten with a white cuff and gold dots." },
  { slug: "christmas-candle", name: "Christmas Candle", short: "A thick cream candle with a gold flame and a red band." },
  { slug: "holiday-sleigh", name: "Holiday Sleigh", short: "A red sleigh with gold trim and a little gift inside." },
  { slug: "pine-cone", name: "Pine Cone", short: "A brown pine cone with overlapping scales and a sprig." },
  { slug: "holiday-bow", name: "Holiday Bow", short: "A big red gift bow with a round knot in the middle." },
  { slug: "polar-bear", name: "Polar Bear", short: "A chubby white bear in a red scarf." },
  { slug: "christmas-lantern", name: "Christmas Lantern", short: "A red lantern with a glowing window and a gold base." },
];

export const featuredPackSlugs = [
  "christmas-stocking",
  "wrapped-gift",
  "reindeer",
  "hot-cocoa-mug",
  "gingerbread-house",
  "holiday-penguin",
] as const;

export const packPreviewPath = (slug: string) =>
  `/images/pack-previews/${slug}.png`;

export function withSuccessUrl(checkout: string, successUrl: string): string {
  try {
    const url = new URL(checkout);
    if (!url.searchParams.get("success_url")) {
      url.searchParams.set("success_url", successUrl);
    }
    return url.toString();
  } catch {
    return checkout;
  }
}
