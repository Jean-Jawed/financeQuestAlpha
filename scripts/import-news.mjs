/**
 * PASTFOLIO - IMPORT DES NOUVELLES DU MONDE
 * Lit docs/journal/journal_evenements_v2.json et docs/journal/images/catalogue.json,
 * résout l'image de chaque nouvelle et écrit le tout dans la table `news` du projet A.
 * La base prix (projet B) est seulement lue, pour vérifier les symboles jouables.
 *
 * Image : celle de l'événement > celle de son feuilleton > générique du thème
 * (« -neg » si humeur < 0, sinon « -pos » ; « catastrophe » n'a qu'une version).
 *
 * Prérequis : docs/reviewOct2026/sql/12_projet_A_news.sql lancé.
 * Usage : node --env-file=.env.local scripts/import-news.mjs [--dry-run]
 * Rejouable : upsert par id. Les lignes absentes du JSON sont signalées, pas supprimées.
 * Pooler en mode transaction : BEGIN READ WRITE / READ ONLY explicites, jamais de SET de session.
 */

import { readFileSync, readdirSync } from 'node:fs';
import pg from 'pg';

const JOURNAL = 'docs/journal/journal_evenements_v2.json';
const CATALOGUE = 'docs/journal/images/catalogue.json';
const IMAGES = 'docs/journal/images/sortie/grand';
const BATCH = 200;
const dryRun = process.argv.includes('--dry-run');

const appUrl = process.env.DATABASE_URL;
const pricesUrl = process.env.SUPABASE_PRICES_URL;
if (!appUrl || !pricesUrl) {
  console.error('DATABASE_URL et SUPABASE_PRICES_URL sont requis (.env.local)');
  process.exit(1);
}

// ---------- Lecture et résolution des images ----------
const { evenements } = JSON.parse(readFileSync(JOURNAL, 'utf8'));
const catalogue = JSON.parse(readFileSync(CATALOGUE, 'utf8'));
const available = new Set(readdirSync(IMAGES).map((f) => f.replace(/\.webp$/, '')));

const byEvent = new Map();
for (const it of catalogue.evenements) for (const id of it.ids) byEvent.set(id, it.cle);
const byChain = new Map();
for (const it of catalogue.feuilletons) for (const c of it.chaines) byChain.set(c, it.cle);

function imageFor(e) {
  if (byEvent.has(e.id)) return byEvent.get(e.id);
  if (e.chaine && byChain.has(e.chaine)) return byChain.get(e.chaine);
  if (e.theme === 'catastrophe') return 'catastrophe';
  return `${e.theme}-${e.humeur < 0 ? 'neg' : 'pos'}`;
}

const rows = evenements.map((e) => ({
  id: e.id,
  date: e.date,
  type: e.type,
  importance: e.importance,
  title_fr: e.titre,
  lede_fr: e.chapo || null,
  title_en: e.title_en,
  lede_en: e.lede_en || null,
  theme: e.theme,
  mood: e.humeur,
  chain: e.chaine || null,
  image: imageFor(e),
  assets: e.actifs || [],
  game_assets: e.actifs_jeu || [],
  sources: e.sources || [],
}));

// ---------- Contrôles avant écriture ----------
const errors = [];
const ids = new Set();
for (const r of rows) {
  if (ids.has(r.id)) errors.push(`${r.id} : id en double`);
  ids.add(r.id);
  if (!available.has(r.image)) errors.push(`${r.id} : image « ${r.image} » absente de ${IMAGES}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) errors.push(`${r.id} : date invalide ${r.date}`);
  if (!r.title_fr || !r.title_en) errors.push(`${r.id} : titre manquant`);
}
if (errors.length) {
  console.error('Import annulé :\n' + errors.join('\n'));
  process.exit(1);
}

const count = (f) => rows.reduce((m, r) => ((m[f(r)] = (m[f(r)] || 0) + 1), m), {});
const source = (r) => (byEvent.has(r.id) ? 'événement' : r.chain && byChain.has(r.chain) ? 'feuilleton' : 'générique');
console.log(`${rows.length} nouvelles, du ${rows[0].date} au ${rows.at(-1).date}${dryRun ? ' (essai à blanc)' : ''}`);
console.log('par type       ', count((r) => r.type));
console.log('par importance ', count((r) => r.importance));
console.log('origine image  ', count(source));
console.log('images utilisées', new Set(rows.map((r) => r.image)).size, '/', available.size);

// ---------- Symboles jouables : lecture seule de la base prix ----------
const prices = new pg.Client({ connectionString: pricesUrl });
await prices.connect();
try {
  await prices.query('BEGIN READ ONLY');
  const { rows: known } = await prices.query('SELECT symbol FROM assets');
  await prices.query('ROLLBACK');
  const symbols = new Set(known.map((k) => k.symbol));
  const unknown = [...new Set(rows.flatMap((r) => r.game_assets))].filter((s) => !symbols.has(s));
  if (unknown.length) {
    console.error('Import annulé : symboles jouables absents de la base prix :', unknown.join(', '));
    process.exit(1);
  }
  console.log('symboles jouables : tous présents dans la base prix');
} finally {
  await prices.end();
}

// ---------- Écriture dans le projet A ----------
const COLS = ['id', 'date', 'type', 'importance', 'title_fr', 'lede_fr', 'title_en', 'lede_en',
  'theme', 'mood', 'chain', 'image', 'assets', 'game_assets', 'sources'];

const client = new pg.Client({ connectionString: appUrl });
await client.connect();
try {
  await client.query(dryRun ? 'BEGIN READ ONLY' : 'BEGIN READ WRITE');

  const { rows: [{ exists }] } = await client.query(`SELECT to_regclass('public.news') IS NOT NULL AS exists`);
  if (!exists) throw new Error('table news introuvable : lancer d\'abord 12_projet_A_news.sql');

  if (!dryRun) {
    for (let i = 0; i < rows.length; i += BATCH) {
      const chunk = rows.slice(i, i + BATCH);
      const params = [];
      const values = chunk.map((r) => {
        const ph = COLS.map((c) => {
          params.push(r[c]);
          return `$${params.length}`;
        });
        return `(${ph.join(', ')})`;
      });
      await client.query(
        `INSERT INTO news (${COLS.join(', ')}) VALUES ${values.join(', ')}
         ON CONFLICT (id) DO UPDATE SET
         ${COLS.filter((c) => c !== 'id').map((c) => `${c} = EXCLUDED.${c}`).join(', ')},
         updated_at = now()`,
        params
      );
    }
  }

  const { rows: inDb } = await client.query('SELECT id FROM news');
  const orphans = inDb.map((r) => r.id).filter((id) => !ids.has(id));
  if (orphans.length) console.warn('en base mais absentes du JSON :', orphans.join(', '));

  await client.query(dryRun ? 'ROLLBACK' : 'COMMIT');
  if (!dryRun) {
    const { rows: [{ n }] } = await client.query('SELECT count(*)::int AS n FROM news');
    console.log(`import terminé : ${n} lignes dans news`);
  }
} catch (err) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Import annulé :', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
