import type { Ingredient } from '../types.ts';
import { findFood } from './nutrition.ts';
import { parseIngredient } from './parse.ts';

/** Turns a link, a web page or a pasted caption into a recipe to check and save. */

export type LinkKind = 'instagram' | 'youtube' | 'web';

export type Draft = {
  title: string;
  ingredients: Ingredient[];
  steps: string[];
  servings?: number;
  minutes?: number;
  image?: string;
  category?: string;
  link?: string;
  video?: string;
};

const TRACKING = /^(utm_\w+|igsh(id)?|img_index|si|feature|fbclid|gclid|pp|ref|ref_src|t)$/i;

/** The first web address in some text, without the tracking on the end. */
export function findLink(text: string): string | undefined {
  const found = text.match(/https?:\/\/[^\s<>"']+/i)?.[0] ?? text.trim().match(/^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\/[^\s<>"']*$/i)?.[0];
  if (!found) return undefined;
  try {
    const url = new URL((/^https?:/i.test(found) ? found : `https://${found}`).replace(/[).,!?]+$/, ''));
    // Only ordinary websites: nothing on this phone or on a home network.
    if (!/\.[a-z]{2,}$/i.test(url.hostname) || /\.(local|internal|lan|home)$/i.test(url.hostname) || url.username || url.port) return undefined;
    for (const key of [...url.searchParams.keys()]) if (TRACKING.test(key)) url.searchParams.delete(key);
    url.protocol = 'https:';
    return url.toString().replace(/\?$/, '');
  } catch {
    return undefined;
  }
}

/** What was shared into the site: "?add=<link>" from a Shortcut, or what Android's share menu sends. */
export function sharedLink(search: string): string | undefined {
  // A Shortcut may paste the link in without encoding it, so take everything after "add=".
  const raw = search.match(/[?&]add=(.+)$/)?.[1];
  const params = new URLSearchParams(search);
  const plain = (t: string) => { try { return decodeURIComponent(t); } catch { return t; } };
  return [raw && (/^https?:\/\//i.test(raw) ? raw : plain(raw)), params.get('url'), params.get('text'), params.get('title')].map((t) => t && findLink(t)).find(Boolean) || undefined;
}

const isHost = (url: string, ...hosts: string[]) => {
  const name = new URL(url).hostname.toLowerCase();
  return hosts.some((h) => name === h || name.endsWith(`.${h}`));
};

export function linkKind(url: string): LinkKind {
  if (isHost(url, 'instagram.com')) return 'instagram';
  if (isHost(url, 'youtube.com', 'youtu.be')) return 'youtube';
  return 'web';
}

export function youtubeId(url: string): string | undefined {
  const u = new URL(url);
  const id = isHost(url, 'youtu.be') ? u.pathname.slice(1).split('/')[0] : (u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]);
  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

const NAMED: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', frac12: '½', frac14: '¼', frac34: '¾', deg: '°', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', eacute: 'é', egrave: 'è', ntilde: 'ñ' };

export const decode = (html: string) =>
  html.replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, code: string) => {
    if (code[0] !== '#') return NAMED[code.toLowerCase()] ?? all;
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all;
  });

const plain = (value: unknown) => decode(decode(String(value ?? '')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const list = (value: any): any[] => (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value]);

function minutesOf(iso: unknown): number | undefined {
  const m = String(iso ?? '').match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/);
  const total = m ? Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
  return total || undefined;
}

const stepsOf = (value: any): string[] =>
  list(value).flatMap((s) => {
    if (typeof s === 'string') return decode(s).replace(/<\/(p|li|div)>|<br\s*\/?>/gi, '\n').split(/\n+/).map(plain);
    if (Array.isArray(s)) return stepsOf(s);
    if (s?.itemListElement) return stepsOf(s.itemListElement);
    return [plain(s?.text ?? s?.name)];
  }).filter(Boolean);

const servingsIn = (text: string) => {
  const n = Number(text.match(/(?:serves|servings?|makes|yields?|feeds)\s*[:\-–]?\s*(?:about\s*)?(\d{1,2})\b/i)?.[1] ?? text.match(/\b(\d{1,2})\s*(?:-\s*\d+\s*)?(?:servings|portions|people)\b/i)?.[1]);
  return n >= 1 && n <= 24 ? n : undefined;
};

/** Most recipe websites describe the recipe for search engines in a hidden block. This reads it. */
export function fromPage(html: string): Draft | undefined {
  for (const [, block] of html.matchAll(/<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data: any;
    try {
      // Some sites leave raw line breaks inside the text, which strict JSON doesn't allow.
      data = JSON.parse(block.trim().replace(/^<!--|-->$|^\/\/<!\[CDATA\[|\/\/\]\]>$/g, '').replace(/[\u0000-\u001f]+/g, ' '));
    } catch {
      continue;
    }
    const queue = list(data);
    for (let n = 0; n < queue.length && n < 500; n++) {
      const x = queue[n];
      if (!x || typeof x !== 'object') continue;
      if (Array.isArray(x)) { queue.push(...x); continue; }
      if (list(x['@type']).some((t) => /^Recipe$/i.test(String(t))) && list(x.recipeIngredient ?? x.ingredients).length) {
        const image = list(x.image)[0];
        const made = list(x.recipeYield).map(String).join(' ');
        const servings = servingsIn(made) ?? Number(made.match(/^\D*(\d{1,2})\b/)?.[1]);
        return {
          title: plain(x.name),
          ingredients: stepsOf(x.recipeIngredient ?? x.ingredients).map(readIngredient),
          steps: stepsOf(x.recipeInstructions),
          servings: servings >= 1 && servings <= 24 ? servings : undefined,
          minutes: minutesOf(x.totalTime) ?? minutesOf(x.cookTime),
          image: picture(typeof image === 'string' ? image : image?.url),
          category: plain(list(x.recipeCategory)[0]).split(',')[0] || undefined,
        };
      }
      queue.push(...list(x['@graph']), ...list(x.mainEntity), ...list(x.mainEntityOfPage).filter((m) => typeof m === 'object'));
    }
  }
  return undefined;
}

const picture = (url: unknown) => (typeof url === 'string' && /^https?:\/\//.test(url) ? url.replace(/^http:/, 'https:') : undefined);

const meta = (html: string, name: string) => {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (new RegExp(`(?:property|name)=["']${name}["']`, 'i').test(tag)) {
      const content = tag.match(/content="([^"]*)"|content='([^']*)'/i);
      return content ? decode(content[1] ?? content[2]) : undefined;
    }
  }
  return undefined;
};

/** The caption or description under a video, when the page gives it. */
export function fromVideoPage(html: string, kind: LinkKind): Draft | undefined {
  const title = meta(html, 'og:title') ?? '';
  let text = '';
  if (kind === 'youtube') {
    const raw = html.match(/"shortDescription":("(?:[^"\\]|\\.)*")/)?.[1];
    try { text = raw ? JSON.parse(raw) : ''; } catch { text = ''; }
    text ||= meta(html, 'og:description') ?? '';
    return text ? { ...fromText(text), title: cleanTitle(title) || fromText(text).title, image: picture(meta(html, 'og:image')) } : undefined;
  }
  // Instagram puts the caption in quotes after the account's name.
  text = [meta(html, 'og:description'), title].map((t) => t?.match(/(?:on Instagram|^[^"“]*\d{4})\s*:\s*["“]([\s\S]*)["”]/)?.[1]).find(Boolean) ?? '';
  return text ? { ...fromText(text), image: picture(meta(html, 'og:image')) } : undefined;
}

const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u200d\ufe0f\u20e3]/gu;

const cleanTitle = (t: string) =>
  t.replace(EMOJI, ' ').replace(/#[\p{L}\d_]+/gu, ' ').replace(/\s*[|–-]\s*YouTube\s*$/i, '').replace(/\s*\|.*$/, '').replace(/\s+/g, ' ').replace(/^[\s:;,.\-–—*]+|[\s:;,\-–—*]+$/g, '')
    .slice(0, 90)
    // Captions like to shout.
    .replace(/^[^a-z]{8,}$/, (all) => all.charAt(0) + all.slice(1).toLowerCase());

const START = String.raw`^[^\p{L}\d]*`;
const FOOD_HEAD = new RegExp(`${START}(?:the )?(?:ingredients?(?: list| needed)?|what you(?:['’]ll| will)? need|you(?:['’]ll| will) need|shopping list)\\b\\s*(\\([^)]*\\))?\\s*[:\\-–—]*\\s*(.*)$`, 'iu');
const STEP_HEAD = new RegExp(`${START}(?:the )?(?:method|instructions?|directions?|steps|how to make(?: it| this)?|how to|preparation|procedure|recipe steps)\\b\\s*(?:\\([^)]*\\))?\\s*[:\\-–—]*\\s*(.*)$`, 'iu');
const END_HEAD = new RegExp(`${START}(?:notes?|tips?|nutrition|macros|calories|storage|follow|subscribe|music|chapters|timestamps|my (?:gear|cookbook|kitchen)|shop|links?|disclaimer|equipment|save this|comment|like and|thanks for|tag (?:me|a)|dm me|find me|connect with)\\b`, 'iu');
const VERB = /^(?:add|mix|stir|whisk|heat|preheat|pre-heat|cook|bake|fry|saut[eé]|boil|simmer|chop|slice|dice|cut|pour|place|put|combine|season|serve|let|bring|roast|toss|top|remove|drain|blend|marinate|melt|spread|fold|roll|cover|transfer|in a|in the|once|while|then|meanwhile|when|after|using|start|finish|garnish|set|grill|sear|reduce|return|knead|beat|repeat|divide|flip|turn|sprinkle|drizzle|coat|brush|layer|prepare|make|rinse|pat|peel|grate|mince|crush|soak|leave|allow|take|pop|throw|shape|form|rest|cool|chill|strain|deglaze|steam|air fry|massage|rub|assemble|enjoy|to make|to serve|next|first|finally)\b/i;
const NUMBERED = /^(?:step\s*)?\d{1,2}\s*[.):\-–]\s+(?=\D)|^step\s*\d{1,2}\s+/i;
const BULLET = /^[\s•●▪◦‣⁃·*✅☑✔➡→▶\-–—]+\s*/u;

const tidy = (line: string) => line.replace(EMOJI, ' ').replace(BULLET, '').replace(/^\(?\d{1,2}:\d{2}(?::\d{2})?\)?\s*[-–—]?\s*/, '').replace(/\s+/g, ' ').trim();

const AFTER = /^(.+?)\s*(?:[-–—:]|\()\s*((?:\d|[½¼¾⅓⅔])[^()]*?)\)?$/;

/** Reads "2 tbsp soy sauce", and the other way round: "Soy sauce - 2 tbsp". */
export function readIngredient(line: string): Ingredient {
  const clean = line.replace(/(\d)\s*[–—]\s*(\d)/g, '$1-$2').trim();
  const usual = parseIngredient(clean);
  if (usual.measure) return usual;
  const m = clean.match(AFTER);
  return m && m[2].split(' ').length <= 4 ? { measure: m[2].trim(), name: m[1].trim() } : usual;
}

const wordCount = (t: string) => t.split(/\s+/).length;
const looksLikeFood = (line: string) => {
  const { measure, name } = readIngredient(line.replace(NUMBERED, ''));
  if (VERB.test(name) && !measure) return false;
  return /\d|[½¼¾⅓⅔]/.test(measure) ? wordCount(name) <= 12 && !!findFood(name) : wordCount(line) <= 6 && !/[.!?]$/.test(line) && !!findFood(line);
};

/** Finds the recipe in a caption, a video description or anything else pasted in. */
export function fromText(input: string): Draft {
  const lines = input
    .replace(/\r/g, '')
    .replace(/[\u200b\u2028\u2060]/g, '\n')
    // Copying can lose the line breaks, so start new lines at bullets and headings.
    .replace(/\s*([•●▪◦‣✅☑✔➡▶])/gu, '\n$1')
    .replace(/[ \t]+((?:ingredients|instructions|directions|method|steps)\s*:)/gi, '\n$1')
    .split('\n')
    .map((raw) => ({ raw: raw.trim(), text: tidy(raw) }))
    .filter(({ text }) => text && !/^(?:[#@][\p{L}\d_.]+[\s,]*)+$/u.test(text) && !/^https?:\/\/\S+$/.test(text));

  const ingredients: string[] = [];
  const steps: string[] = [];
  const before: string[] = [];
  let section: 'start' | 'food' | 'steps' | 'end' = 'start';
  const hasFoodHead = lines.some(({ text }) => FOOD_HEAD.test(text));

  const addFood = (text: string) => {
    // "For the sauce:" is a label, not something to buy.
    if (/:$/.test(text) && !/\d/.test(text)) return;
    const item = text.replace(NUMBERED, '').replace(/#[\p{L}\d_]+/gu, '').trim();
    if (item) ingredients.push(item);
  };
  const addStep = (text: string) => {
    const step = text.replace(NUMBERED, '').replace(/#[\p{L}\d_]+/gu, '').trim();
    if (!step || (/:$/.test(step) && wordCount(step) < 6)) return;
    // A line that carries on from the one above, as when text is copied from a picture.
    const last = steps[steps.length - 1] ?? '.';
    if (!NUMBERED.test(text) && !/[.!?:]$/.test(last) && (/^[a-z]/.test(step) || / (?:for|the|a|an|and|or|in|to|with|of|on|at|until|about)$/i.test(last))) steps[steps.length - 1] += ` ${step}`;
    else steps.push(step);
  };

  for (const { text } of lines) {
    const food = text.match(FOOD_HEAD);
    if (food && (wordCount(text) <= 6 || /^[^\p{L}]*ingredients?\s*[:(\-–—]/iu.test(text))) {
      section = 'food';
      const rest = food[2].trim();
      if (rest && !servingsIn(rest)) rest.split(/[,;]\s*(?![^()]*\))/).forEach((t) => addFood(t.trim().replace(/^and\s+/i, '').replace(/\.$/, '')));
      continue;
    }
    const step = text.match(STEP_HEAD);
    if (step && (wordCount(text) <= 5 || /^[^\p{L}]*(?:method|instructions?|directions?|steps|preparation|how to make (?:it|this))\s*:/iu.test(text)) && !/^preparation time/i.test(text) && (ingredients.length || hasFoodHead || section !== 'start')) {
      section = 'steps';
      const rest = step[1].trim();
      if (rest && wordCount(rest) > 2) rest.split(/(?<=[.!])\s+(?=[A-Z\d])/).forEach(addStep);
      continue;
    }
    if (section !== 'start' && END_HEAD.test(text) && !looksLikeFood(text)) { section = 'end'; continue; }

    if (section === 'food') {
      const bare = text.replace(NUMBERED, '');
      if (VERB.test(bare) && !/^\d|^[½¼¾⅓⅔]/.test(bare) && wordCount(bare) >= 4) { section = 'steps'; addStep(text); }
      else if (wordCount(bare) <= 14) addFood(text);
    } else if (section === 'steps') addStep(text);
    else if (section === 'start') {
      if (!hasFoodHead && looksLikeFood(text) && (before.length || /\d/.test(text))) addFood(text);
      else if (!hasFoodHead && ingredients.length && (NUMBERED.test(text) || VERB.test(text))) addStep(text);
      else before.push(text);
    }
  }

  const first = before.find((t) => !/^(?:serves|servings|makes|prep|cook|total|time|\d)/i.test(t)) ?? '';
  return {
    title: cleanTitle(first.split(/(?<=[!?.])\s|[!?]/)[0]),
    // One line of a caption often ends up twice, so keep each once.
    ingredients: [...new Set(ingredients)].map(readIngredient),
    steps,
    servings: servingsIn(input),
  };
}

/** For recipe pages without the hidden block: keep only lines that are clearly food, and the steps after them. */
export function fromPageText(html: string): Draft | undefined {
  const text = decode(html.replace(/<(script|style|nav|header|footer|svg|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/\s+/g, ' ').replace(/<(\/?(?:p|li|h\d|div|tr|ul|ol)|br)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ''));
  const draft = fromText(text);
  const ingredients = draft.ingredients.filter((i) => /\d|[½¼¾⅓⅔]/.test(i.measure) && findFood(i.name));
  return ingredients.length >= 3 && draft.steps.length
    ? { ...draft, ingredients, steps: draft.steps.filter((s) => wordCount(s) >= 4).slice(0, 25), title: cleanTitle(meta(html, 'og:title') ?? draft.title), image: picture(meta(html, 'og:image')) }
    : undefined;
}

const READER = 'https://r.jina.ai/';

/**
 * Websites don't let one page read another, so the page is fetched by Jina Reader,
 * a free public service. It is sent the link and nothing else.
 */
export async function readLink(link: string, signal?: AbortSignal): Promise<Draft | undefined> {
  const kind = linkKind(link);
  const id = kind === 'youtube' ? youtubeId(link) : undefined;
  const response = await fetch(READER + link, { headers: { 'X-Respond-With': 'html' }, signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`Reader answered ${response.status}`);
  const html = await response.text();
  const page = fromPage(html);
  // Some pages describe the food but leave the steps out of the hidden block.
  if (page && !page.steps.length) page.steps = fromPageText(html)?.steps ?? [];
  const found = page ?? (kind === 'web' ? fromPageText(html) : fromVideoPage(html, kind));
  if (!found?.ingredients.length) return undefined;
  return { ...found, link, video: kind === 'web' ? undefined : link, image: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : found.image };
}
