// Photo helpers shared by the gallery components and the import scripts.

/** Gallery filter categories, in the order the filter chips show them. */
export const CATEGORIES = {
  concert: 'Concerts',
  stage: 'Music shows',
  event: 'Events',
  shoot: 'Shoots',
  fan: 'Fan events',
  airport: 'Airport',
  sns: 'SNS',
};

const RULES = [
  ['airport', /airport|\b(icn|gmp)\b|gimpo|incheon|haneda|narita|kansai|departure|arrival|commute|on the way|duty free/],
  ['fan', /fan ?sign|fan ?meet|fan ?call|video ?call|fan ?event|fan ?party|lucky ?draw|pop[- ]?up|everline|makestar|ktown4u|soundwave|withmuu|apple music|music ?plant|yes24|fanclub|anniversary/],
  ['concert', /concert|\btour\b|synk|\blive\b|festival|kcon|smtown|sm town|waterbomb|k-?flow|university|coachella|lollapalooza|summer ?sonic|dome|stadium|encore/],
  ['stage', /inkigayo|music bank|music core|m ?countdown|show ?champion|the show|music ?show|showcase|fancam|performance|stage|kmstation|recording|pre-?recording|radio/],
  ['event', /award|\bmama\b|\bmma\b|\bgma\b|\bgda\b|golden disc|red carpet|carpet|photo ?wall|gala|fashion ?week|collection|\bpress\b|launch|event|store|opening|ceremony|premiere|gayo|daejeon|daechukje|daejejeon|song festival|chart|kbs|sbs|mbc/],
  ['shoot', /magazine|vogue|\belle\b|dazed|bazaar|cosmopolitan|allure|marie claire|\bw korea|esquire|\bgq\b|singles|cover|pictorial|photo ?shoot|teaser|concept|behind|scans|campaign|\bcf\b|season'?s greeting|film|poster|profile|jacket|album|lookbook|ambassador/],
  ['sns', /instagram|twitter|weibo|weverse|bubble|\bsns\b|tiktok|youtube|story|selca|selfie|\bx update/],
];
const BY_KPOPPING_CATEGORY = { sns: 'sns', fantaken: 'event', musicshow: 'stage', teaser: 'shoot', official: 'shoot', photoshoot: 'shoot' };

/** Best-guess gallery category from a post title / caption and kpopping's own category. */
export function categorize(title = '', kpoppingCategory = '') {
  const t = title.toLowerCase();
  for (const [cat, re] of RULES) if (re.test(t)) return cat;
  return BY_KPOPPING_CATEGORY[kpoppingCategory] ?? 'shoot';
}

/** Category for a photo that may predate the `category` field. */
export const categoryOf = (p) => p.category ?? categorize(`${p.caption ?? ''} ${p.alt ?? ''}`, (p.credit.match(/\((\w+)\)/) ?? [])[1]);

const R2 = 'pub-dc9a9c6ac2a64ba48bce426ced0ac56a.r2.dev/kpics/';
/**
 * A small grid thumbnail for a hotlinked photo, so a gallery of hundreds doesn't pull
 * full-size originals. Commons serves its own thumbnails (standard widths only, so 500px); kpopping's newer (r2) photos
 * go through the wsrv.nl image proxy. Older kpopping uploads (kpopping.com/documents)
 * refuse proxies, so those stay full size. The grid falls back to `url` if a thumb fails.
 */
export function thumb(url, width = 360) {
  const commons = url.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?([0-9a-f]\/[0-9a-f]{2}\/[^/]+)/);
  if (commons && !/\.svg$/i.test(commons[1])) {
    const file = commons[1].split('/').pop();
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${commons[1]}/500px-${file}${/\.(tiff?|pdf)$/i.test(file) ? '.jpg' : ''}`;
  }
  const r2 = url.match(/^https:\/\/(?:cdn\.kpopping\.com|pub-[0-9a-f]+\.r2\.dev)\/kpics\/(.+)$/);
  if (r2) return `https://wsrv.nl/?url=${encodeURIComponent(R2 + r2[1])}&w=${width}&h=${Math.round(width * 4 / 3)}&fit=cover&a=top&output=webp&q=72`;
  return url;
}
