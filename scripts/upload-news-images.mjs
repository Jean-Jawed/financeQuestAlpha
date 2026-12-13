/**
 * PASTFOLIO - UPLOAD DES IMAGES DES NOUVELLES DU MONDE
 * Dépose docs/journal/images/sortie/{grand,vignette}/*.webp (produits par
 * docs/journal/images/traiter.py) dans le bucket « news », sous grand/ et vignette/.
 *
 * Prérequis : docs/reviewOct2026/sql/12_projet_A_news.sql lancé dans Supabase.
 * Usage : node --env-file=.env.local scripts/upload-news-images.mjs [--dry-run]
 * Rejouable : les fichiers existants sont remplacés (upsert).
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';

const SOURCE = 'docs/journal/images/sortie';
const FOLDERS = ['grand', 'vignette'];
const BUCKET = 'news';
const CONCURRENCY = 6;
const dryRun = process.argv.includes('--dry-run');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis (.env.local)');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const files = FOLDERS.flatMap((folder) =>
  readdirSync(join(SOURCE, folder))
    .filter((f) => f.endsWith('.webp'))
    .sort()
    .map((f) => `${folder}/${f}`)
);
console.log(`${files.length} images à déposer dans ${BUCKET}/${dryRun ? ' (essai à blanc)' : ''}`);

if (!dryRun) {
  const { data: bucket, error } = await supabase.storage.getBucket(BUCKET);
  if (error || !bucket) {
    console.error(`Bucket « ${BUCKET} » introuvable : lancer d'abord 12_projet_A_news.sql`);
    process.exit(1);
  }
}

let done = 0;
const failures = [];

async function upload(path) {
  const body = readFileSync(join(SOURCE, path));
  if (dryRun) return;
  const { error } = await supabase.storage.from(BUCKET).upload(path, body, {
    contentType: 'image/webp',
    cacheControl: '31536000', // un an de cache ; changer une image = nouvelle clé ou purge
    upsert: true,
  });
  if (error) failures.push(`${path} : ${error.message}`);
  done++;
}

for (let i = 0; i < files.length; i += CONCURRENCY) {
  await Promise.all(files.slice(i, i + CONCURRENCY).map(upload));
}

if (!dryRun) {
  console.log(`${done - failures.length}/${files.length} déposées`);
  if (failures.length) {
    console.error('Échecs :\n' + failures.join('\n'));
    process.exit(1);
  }
}
