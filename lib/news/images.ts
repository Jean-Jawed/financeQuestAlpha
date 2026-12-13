/**
 * PASTFOLIO - LES NOUVELLES DU MONDE : images
 * Bucket public « news » de Supabase Storage (script SQL 12, scripts/upload-news-images.mjs) :
 * grand/<clé>.webp (1200×675) et vignette/<clé>.webp (480×270), cache d'un an.
 * Remplacer une image : lui donner une nouvelle clé plutôt que d'écraser le fichier.
 * NEXT_PUBLIC_SUPABASE_URL est inliné à la compilation : utilisable côté client.
 */

export type NewsImageSize = 'grand' | 'vignette';

export function newsImageUrl(key: string, size: NewsImageSize = 'vignette'): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/news/${size}/${encodeURIComponent(key)}.webp`;
}
