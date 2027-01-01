/* How Zenko checks you: readings, speaking, sentence order, strokes, verb forms. No page code in here, so test/rules.test.js can run it. */
const KJ = '[\\u4e00-\\u9fff々]+', RUBY = new RegExp('(' + KJ + ')\\[([^\\]]+)\\]', 'g');
const plain = l => l.replace(/\[[^\]]*\]/g, '').replace(/ /g, ''), chunks = l => l.split(' ').filter(c => !/^[、。！？…]+$/.test(c));
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
const KNOWN = {};   // kanji (and the kana after it) -> reading, learned from the lessons themselves
const learn = l0 => { const l = l0.replace(/ /g, ''); for (const m of l.matchAll(RUBY)) { const n = l[m.index + m[0].length] || ''; KNOWN[m[1] + (/[ぁ-ん]/.test(n) ? n : '|')] ??= m[2]; KNOWN[m[1]] ??= m[2]; } };
learn('口[くち]'); for (const u of UNITS) { [u.book, u.real, ...u.say].forEach(x => learn(x[0])); } TALKS.forEach(t => t.lines.forEach(l => learn(l[1]))); KANJI.forEach(k => learn(k[2])); VERBS.forEach(v => learn(v[0])); LEVELS.forEach(l => l.slice(1).forEach(learn));
['曲[ま]がって', '閉[し]まってる', '忙[いそが]しい', '寒[さむ]かった', '座[すわ]ります', '乗[の]ります', '映画[えいが]見[み]ない', '掃除[そうじ]しとく', '三[みっ]つ', '三人[さんにん]', '持[も]ってく', '何時[なんじ]', '寿司[すし]', '店[みせ]', '見[み]ちゃ', '好[す]きな', '君[きみ]は', '草[くさ]', '来[く]れば', '来[き]て', '来[き]ます', '来[こ]よう', '来[こ]なきゃ', '話[はな]して', '一週間[いっしゅうかん]'].forEach(learn);
/** Adds readings to plain text wherever the lessons know them. */
const withReading = t => t.includes('[') ? t : t.replace(new RegExp(KJ, 'g'), (k, i) => { let out = '', p = 0; while (p < k.length) { let n = k.length - p, hit; for (; n > 0; n--) { const w = k.slice(p, p + n), nx = p + n === k.length ? t[i + k.length] || '' : ''; if ((hit = KNOWN[w + (/[ぁ-ん]/.test(nx) ? nx : '|')] || KNOWN[w])) break; } if (hit) { out += k.slice(p, p + n) + '[' + hit + ']'; p += n; } else out += k[p++]; } return out; });
const DIG = '〇一二三四五六七八九';
const num = n => { n = +n; if (n > 99999) return String(n); let o = ''; if (n >= 10000) { o += DIG[n / 10000 | 0] + '万'; n %= 10000; } for (const [v, k] of [[1000, '千'], [100, '百'], [10, '十']]) { const d = n / v | 0; if (d) o += (d > 1 ? DIG[d] : '') + k; n %= v; } return o + (n ? DIG[n] : '') || DIG[0]; };
const kana = t => hira(withReading(t.normalize('NFKC').replace(/\d+/g, num)).replace(RUBY, '$2')).replace(/[^ぁ-ん\u4e00-\u9fff々a-z]/gi, '').toLowerCase();

/* Textbook form -> what people say. Used to notice that an answer is right but sounds like a book. */
const CASUAL = [['なければなりません', 'なきゃ'], ['なければならない', 'なきゃ'], ['なければいけない', 'なきゃ'], ['なくてはいけない', 'なきゃ'], ['なくちゃ', 'なきゃ'], ['ないといけない', 'ないと'], ['てしまいました', 'ちゃった'], ['てしまった', 'ちゃった'], ['でしまった', 'じゃった'], ['ておいて', 'といて'], ['ておく', 'とく'], ['ている', 'てる'], ['でいる', 'でる'], ['ていた', 'てた'], ['ていない', 'てない'], ['てはだめ', 'ちゃだめ'], ['ところ', 'とこ'], ['わからない', 'わかんない'], ['られない', 'れない'], ['ほんとう', 'ほんと'], ['といった', 'っていった'], ['ではない', 'じゃない'], ['のですか', 'んですか'], ['のだ', 'んだ']];
const casual = k => { const hits = []; for (const [b, r] of CASUAL) if (k.includes(b)) { k = k.split(b).join(r); hits.push([b, r]); } return [k, hits]; };
/** Longest common run of letters: which letters of a were found in b, and what b has extra. */
function align(a, b) { const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i] === b[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]); const hit = new Array(n).fill(false); let extra = '', i = 0, j = 0; while (i < n && j < m) if (a[i] === b[j]) { hit[i++] = true; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else extra += b[j++]; return { hit, extra: extra + b.slice(j), like: n + m ? 2 * D[0][0] / (n + m) : 1 }; }
const SMALL = /^(は|が|を|に|で|と|も|の|から|まで|とか|けど|って|ね|よ|か|かな|かも|さ)$/;
const PART = Object.fromEntries(PARTS.map(p => [p[0], p]));
/** Checks spoken or typed Japanese against a line. heard: one text or several guesses of the phone. */
function check(line, heard) {
  const C = chunks(line), want = C.map(kana), W = want.join(''), polite = /(ます|です|ました|ません)か?$/;
  let best; for (const h of [].concat(heard).filter(Boolean)) { const k = kana(h), r = align(W, k); if (!best || r.like > best.like) best = { ...r, k, h }; }
  if (!best || !best.k) return { level: 'none', marks: C.map(() => false), tip: 'I didn’t hear anything. Come a little closer and try again.' };
  let p = 0; const marks = want.map(w => { const got = best.hit.slice(p, p += w.length).filter(Boolean).length; return !w.length || got / w.length >= .6; }), R = (level, tip) => ({ level, tip, marks, heard: best.h });
  const bare = t => t.normalize('NFKC').replace(/\d+/g, num).replace(/[、。！？!?,.\s]/g, '');
  if (best.k === W || [].concat(heard).some(h => h && bare(h) === bare(plain(line)))) return { ...R('great', ''), marks: C.map(() => true) };
  const [cw] = casual(W), [ck, hits] = casual(best.k);
  if (cw === ck && hits.length) return R('book', `That’s correct, but it sounds like a textbook. Instead of 「${hits[0][0]}」 people say 「${hits[0][1]}」.`);
  if (best.hit.every(Boolean) && /^[はをがにかもよねの]+$/.test(best.extra) && best.extra.length < 3) return R('book', `I understood you perfectly. You added 「${best.extra[0]}」. That isn’t wrong, but people usually leave it out here.`);
  if (polite.test(best.k) && !polite.test(W) && best.like > .45) return R('close', 'You used the polite form. That’s right with strangers, but friends use the short form here.');
  if (!polite.test(best.k) && polite.test(W) && best.like > .6 && best.like < .95) return R('close', 'Careful, that was the casual form. Here you are talking to someone you don’t know, so keep です or ます.');
  const miss = C.findIndex((c, i) => !marks[i]);
  if (best.like >= .9 && miss < 0) return R('great', '');
  if (miss >= 0) { const c = plain(C[miss]), q = PART[c]; if (best.like >= .55) return R('close', q ? `The small word 「${c}」 is missing. Its job: ${q[1]}.` : `Almost! I didn’t hear 「${c}」 clearly. Tap it, listen, and say the whole sentence again.`); }
  return best.like >= .75 ? R('close', 'Almost! Listen once more and copy the rhythm. Every kana gets the same length.') : R('wrong', 'That came out as something else. Listen slowly first, then say it piece by piece.');
}
/** Checks a sentence built from tiles. */
function checkOrder(line, got) {
  const want = chunks(line), marks = got.map((c, i) => c === want[i]); if (want.join('|') === got.join('|')) return { level: 'great', marks, tip: '' };
  const g = kana(got.join('')), w = kana(want.join('')), [cg, hits] = casual(g); if (cg === casual(w)[0] && hits.length) return { level: 'book', marks, tip: `Correct, but that’s the textbook form. In real life 「${hits[0][0]}」 becomes 「${hits[0][1]}」.` };
  if ([...got].sort().join('|') === [...want].sort().join('|')) return { level: 'close', marks, tip: SMALL.test(plain(got[0])) && !SMALL.test(plain(want[0])) ? `A small word like 「${plain(got[0])}」 never comes first. It sticks to the word before it.` : 'You have all the right words, but in an unusual order. The verb goes to the end, and small words come right after the word they belong to.' };
  const extra = got.find(c => !want.includes(c)), lost = want.find(c => !got.includes(c)); if (lost && PART[plain(lost)]) return { level: 'wrong', marks, tip: `「${plain(lost)}」 is missing. Its job: ${PART[plain(lost)][1]}.` };
  return { level: 'wrong', marks, tip: extra && lost ? `「${plain(extra)}」 doesn’t belong here. You need 「${plain(lost)}」.` : extra ? `「${plain(extra)}」 is too much here.` : `「${plain(lost)}」 is still missing.` };
}
/** Wrong tiles: first the textbook form of a word in the line, then words from other lines. */
function decoys(line, others, rnd = Math.random) { const C = chunks(line), out = []; for (const c of C) for (const [b, r] of CASUAL) if (plain(c).includes(r) && !plain(c).includes(b) && b.length < 8 && out.length < 1) out.push(c.replace(r, b)); const pool = [...new Set(others.flatMap(chunks))].filter(c => !C.includes(c) && !out.includes(c)); while (out.length < 3 && pool.length) out.push(pool.splice(rnd() * pool.length | 0, 1)[0]); return out; }

/* ---------- strokes: lists of [x, y] on a 109 by 109 field ---------- */
const evenly = (P, n) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1]; return Array.from({ length: n }, (_, k) => { const t = T * k / (n - 1); let i = 1; while (i < P.length - 1 && L[i] < t) i++; if (P.length < 2) return P[0]; const f = L[i] - L[i - 1] ? (t - L[i - 1]) / (L[i] - L[i - 1]) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; }); };
const far = (A, B) => A.reduce((s, p, i) => s + Math.hypot(p[0] - B[i][0], p[1] - B[i][1]), 0) / A.length;
/** Is the drawn stroke number k of the character? refs: all strokes as point lists. */
function checkStroke(drawn, refs, k, tol) {
  const N = 16, d = evenly(drawn, N), ref = refs.map(r => evenly(r, N)), here = far(d, ref[k]), back = far([...d].reverse(), ref[k]), [a, b] = [ref[k][0], d[0]], len = Math.hypot(ref[k][N - 1][0] - a[0], ref[k][N - 1][1] - a[1]);
  if (back < here * .6 && back < tol && len > 12) return { ok: false, tip: 'Right line, wrong direction. ' + (Math.abs(ref[k][N - 1][0] - a[0]) > Math.abs(ref[k][N - 1][1] - a[1]) ? 'Draw it from left to right.' : 'Draw it from top to bottom.') };
  const other = ref.findIndex((r, i) => i > k && far(d, r) < tol * .6 && far(d, r) < here * .5); if (other > 0) return { ok: false, tip: `That’s stroke ${other + 1}. Stroke ${k + 1} comes first.` };
  if (here <= tol) return { ok: true };
  const dx = a[0] - b[0], dy = a[1] - b[1]; if (Math.hypot(dx, dy) > tol) return { ok: false, tip: `Start further ${Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'}.` };
  return { ok: false, tip: 'The start is good, but the shape goes another way. Follow the blue line.' };
}

/* ---------- verbs ---------- */
const ROW5 = { う: 'わいうえお', く: 'かきくけこ', ぐ: 'がぎぐげご', す: 'さしすせそ', つ: 'たちつてと', ぬ: 'なにぬねの', ぶ: 'ばびぶべぼ', む: 'まみむめも', る: 'らりるれろ' };
function verb([dict, type]) {
  let a, i, o, e, te; const s = dict.slice(0, -1), end = dict.slice(-1);
  if (type === 5) { const r = ROW5[end]; [a, i, e, o] = [s + r[0], s + r[1], s + r[3] + 'る', s + r[4] + 'う']; te = s + (dict.startsWith('行') ? 'って' : { く: 'いて', ぐ: 'いで', す: 'して', う: 'って', つ: 'って', る: 'って' }[end] || 'んで'); }
  else if (type === 1) [a, i, e, o, te] = [s, s, s + 'れる', s + 'よう', s + 'て']; else if (dict === 'する') [a, i, e, o, te] = ['し', 'し', 'できる', 'しよう', 'して']; else [a, i, e, o, te] = ['来[こ]', '来[き]', '来[こ]れる', '来[こ]よう', '来[き]て'];
  const soft = te.endsWith('で'), T = te.slice(0, -1);
  return [['Do it / will do it', dict], ['Polite', i + 'ます'], ['Don’t', a + 'ない'], ['Did it', T + (soft ? 'だ' : 'た')], ['Didn’t', a + 'なかった'], ['Doing it now', te + 'る', te + 'いる'], ['Want to', i + 'たい'], ['Let’s', o], ['Wanna join me?', a + 'ない？', i + 'ませんか'], ['Gotta', a + 'なきゃ', a + 'なければなりません'], ['Mustn’t', T + (soft ? 'じゃ' : 'ちゃ') + 'だめ', te + 'はだめ'], ['Oops, did it', T + (soft ? 'じゃった' : 'ちゃった'), te + 'しまった'], ['Do it in advance', T + (soft ? 'どく' : 'とく'), te + 'おく'], ['Can', e, type === 1 || dict.startsWith('来') ? (type === 1 ? s : '来[こ]') + 'られる' : ''], ['Please do it', te + '！', te + 'ください']];
}
/** How formal a line is: 0 friends, 1 strangers, 2 customers and bosses. */
const formal = l => { const t = plain(l); return /かしこまり|承知|いただけ|いらっしゃ|伺|申し訳|おります|少々|ご確認|ご利用|誠に|召し上|おっしゃ|ご覧|ご存じ|よろしいで|どちら様|いたします|何名様|お願いできます/.test(t) ? 2 : /です|ます|ました|ません|ください|でした|ございま/.test(t) ? 1 : 0; };
/** Quiz: the same meaning, but who is listening? */
const levelQuiz = (n, rnd = Math.random) => { const from = [...LEVELS].sort(() => rnd() - .5).slice(0, n); return from.map(([en, ...v], i) => { const k = i % 3; return { t: 'ask', a: [`“${en}” to ${PEOPLE[k][rnd() * 3 | 0]}:`, [v[k], ...v.filter((_, j) => j !== k)], `Friend: ${plain(v[0])} Stranger: ${plain(v[1])} Boss or customer: ${plain(v[2])}`] }; }); };
/* ---------- romaji ---------- */
const RO = {}; 'a i u e o|ka ki ku ke ko|sa shi su se so|ta chi tsu te to|na ni nu ne no|ha hi fu he ho|ma mi mu me mo|ya yu yo|ra ri ru re ro|wa o n|ga gi gu ge go|za ji zu ze zo|da ji zu de do|ba bi bu be bo|pa pi pu pe po'.split('|').forEach((r, k) => r.split(' ').forEach((x, j) => { RO[ROWS.hiragana[k][j]] = x; }));
function romaji(line) { return line.split(' ').map(c => { let t = hira(c.replace(RUBY, '$2')), o = ''; if (t === 'は') return 'wa'; if (t === 'へ') return 'e'; for (let i = 0; i < t.length; i++) { const ch = t[i], n = t[i + 1]; if ('ゃゅょ'.includes(ch)) { const v = { ゃ: 'a', ゅ: 'u', ょ: 'o' }[ch]; o = /(sh|ch|j)i$/.test(o) ? o.slice(0, -1) + v : o.slice(0, -1) + 'y' + v; } else if ('ぁぃぅぇぉ'.includes(ch)) { const v = 'aiueo'['ぁぃぅぇぉ'.indexOf(ch)]; o = /[aiueo]$/.test(o) && i && !/[あいうえお]/.test(t[i - 1]) ? o.slice(0, -1) + v : o + v; } else if (ch === 'っ') { const r = RO[n]; o += r ? r.startsWith('ch') ? 't' : r[0] : ''; } else if (ch === 'ー') o += o.slice(-1); else o += RO[ch] ?? { '、': ',', '。': '.', '！': '!', '？': '?' }[ch] ?? ch; } return o; }).join(' ').replace(/ ([,.!?])/g, '$1'); }
/* ---------- memory: a box from 0 to 6 per line or character, longer breaks each time ---------- */
const GAP = [0, 1, 3, 7, 16, 35, 80], DAY = 864e5;
const grade = (M, key, ok, now) => { const m = M[key] || { b: 0 }; m.b = ok ? Math.min(6, m.b + (now >= (m.t || 0) ? 1 : 0)) : Math.max(0, m.b - 2); m.t = now + GAP[m.b] * DAY; return M[key] = m; };
const due = (M, now) => Object.keys(M).filter(k => M[k].t <= now).sort((a, b) => M[a].t - M[b].t);
if (typeof module === 'object') module.exports = { LEVELS, formal, levelQuiz, UNITS, TALKS, KANJI, ROWS, VERBS, SHORT, PARTS, STROKES, plain, chunks, kana, check, checkOrder, decoys, checkStroke, verb, romaji, grade, due, withReading, num };
