"""
PASTFOLIO - IMPORT DES COURS DEPUIS YAHOO FINANCE
Ajoute à la base prix (SUPABASE_PRICES_URL) une clôture par actif actif et par jour,
sur une période donnée.

    python scripts/import-yahoo.py --from 2022-01-01 --to 2022-12-31 --dry-run
    python scripts/import-yahoo.py --from 2022-01-01 --to 2022-12-31
    python scripts/import-yahoo.py --from 2025-01-01 --to 2025-12-31 --symbols ROG,MATIC

Un actif coté en base autour de la période mais muet chez Yahoo (ticker renommé)
bloque l'écriture, sauf avec --allow-missing.

Les cours importés ne sont pas ouverts aux joueurs d'office : le jeu suit la fenêtre
publiée, settings.data_start_date / data_end_date, à modifier après contrôle.

Les cours sont ajustés (dividendes et divisions d'actions), comme le reste de la base.
Yahoo recalcule tout l'historique ajusté à chaque nouveau dividende : les cours
importés aujourd'hui ne raccordent donc pas exactement à ceux déjà en base. Le script
lit aussi les semaines qui suivent (ou précèdent) la période, là où la base a déjà des
cours, en déduit pour chaque actif le rapport « base / Yahoo du jour », et l'applique à
la période importée : la série reste continue, sans réécrire les années déjà présentes.

Relançable : écriture par « insert ou mise à jour » sur la clé (asset_id, date).
"""

import argparse
import os
import statistics
import sys
import time
from datetime import date, timedelta
from pathlib import Path

import pandas as pd
import psycopg
import yfinance as yf

ROOT = Path(__file__).resolve().parent.parent
BATCH = 40
PAUSE_S = 2
OVERLAP_DAYS = 45
MAX_DAILY_MOVE = 0.40
# Au-delà, le raccord est jugé suspect (changement de ticker, données Yahoo modifiées)
MAX_JUNCTION_GAP = 0.10


def database_url() -> str:
    """SUPABASE_PRICES_URL depuis l'environnement, ou à défaut depuis .env.local"""
    url = os.environ.get('SUPABASE_PRICES_URL')
    if url:
        return url
    for line in (ROOT / '.env.local').read_text(encoding='utf-8').splitlines():
        key, _, value = line.partition('=')
        if key.strip() == 'SUPABASE_PRICES_URL':
            return value.strip().strip('"').strip("'")
    sys.exit('SUPABASE_PRICES_URL introuvable')


def fetch(symbols: list[str], start: date, end: date) -> dict[str, pd.DataFrame]:
    """Clôtures ajustées et volumes, par symbole Yahoo ; par lots, avec reprises"""
    out: dict[str, pd.DataFrame] = {}
    for i in range(0, len(symbols), BATCH):
        batch = symbols[i:i + BATCH]
        for attempt in range(4):
            try:
                data = yf.download(
                    batch, start=start.isoformat(), end=(end + timedelta(days=1)).isoformat(),
                    auto_adjust=True, actions=False, group_by='ticker', threads=True, progress=False,
                )
                break
            except Exception as error:  # Yahoo : trop de requêtes, coupure réseau
                wait = 15 * (attempt + 1)
                print(f'  lot {i // BATCH + 1} : {error} ; nouvel essai dans {wait} s')
                time.sleep(wait)
        else:
            sys.exit('Yahoo ne répond pas, abandon')

        for symbol in batch:
            if symbol not in data.columns.get_level_values(0):
                continue
            frame = data[symbol][['Close', 'Volume']].dropna(subset=['Close'])
            if not frame.empty:
                frame.index = pd.to_datetime(frame.index).date
                out[symbol] = frame
        print(f'  lot {i // BATCH + 1}/{-(-len(symbols) // BATCH)} : {len(batch)} symboles')
        time.sleep(PAUSE_S)
    return out


def main() -> None:
    # Console Windows (cp1252) : les accents ne doivent pas faire échouer l'affichage
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser()
    parser.add_argument('--from', dest='start', required=True, type=date.fromisoformat)
    parser.add_argument('--to', dest='end', required=True, type=date.fromisoformat)
    parser.add_argument('--dry-run', action='store_true', help='tout sauf l\'écriture')
    parser.add_argument('--symbols', help='limiter l\'import à ces actifs (symboles de la base, séparés par des virgules)')
    parser.add_argument(
        '--allow-missing', action='store_true',
        help='écrire même si des actifs cotés autour de la période ne renvoient rien chez Yahoo',
    )
    args = parser.parse_args()
    only = [s.strip() for s in args.symbols.split(',') if s.strip()] if args.symbols else None

    with psycopg.connect(database_url(), sslmode='require') as conn:
        assets = conn.execute(
            '''SELECT id, symbol, symbol_yahoo FROM assets
               WHERE is_active AND symbol_yahoo IS NOT NULL
                 AND (%(only)s::text[] IS NULL OR symbol = ANY(%(only)s::text[]))
               ORDER BY id''',
            {'only': only},
        ).fetchall()
        if only and len(assets) != len(only):
            found = {a[1] for a in assets}
            sys.exit(f'Actifs introuvables ou inactifs : {", ".join(s for s in only if s not in found)}')
        # Cours déjà en base autour de la période, pour le raccord
        existing = conn.execute(
            '''SELECT asset_id, date, close_price::float FROM prices
               WHERE (date > %(end)s AND date <= %(end)s::date + %(days)s)
                  OR (date < %(start)s AND date >= %(start)s::date - %(days)s)''',
            {'start': args.start, 'end': args.end, 'days': OVERLAP_DAYS},
        ).fetchall()
        already = conn.execute(
            'SELECT count(*) FROM prices WHERE date BETWEEN %s AND %s', (args.start, args.end)
        ).fetchone()[0]

    known: dict[int, dict[date, float]] = {}
    for asset_id, day, close in existing:
        known.setdefault(asset_id, {})[day] = close

    print(f'{len(assets)} actifs ; {already} cours déjà en base sur la période')
    print(f'Yahoo : {args.start} → {args.end} (+ {OVERLAP_DAYS} j de raccord)')
    data = fetch(
        [a[2] for a in assets],
        args.start - timedelta(days=OVERLAP_DAYS),
        args.end + timedelta(days=OVERLAP_DAYS),
    )

    rows: list[tuple] = []
    missing, no_junction, odd_junction, big_moves, dropped = [], [], [], [], []
    for asset_id, symbol, yahoo in assets:
        frame = data.get(yahoo)
        if frame is None:
            missing.append(symbol)
            continue

        # Raccord : rapport médian base / Yahoo sur les jours communs hors période
        ratios = [
            known[asset_id][day] / float(close)
            for day, close in frame['Close'].items()
            if not (args.start <= day <= args.end) and day in known.get(asset_id, {}) and close
        ]
        if ratios:
            factor = statistics.median(ratios)
            if abs(factor - 1) > MAX_JUNCTION_GAP:
                odd_junction.append(f'{symbol} ×{factor:.3f}')
        else:
            factor = 1.0
            if known.get(asset_id):
                no_junction.append(symbol)

        period = frame[(frame.index >= args.start) & (frame.index <= args.end)]
        if period.empty:
            missing.append(symbol)
            continue
        closes = period['Close'] * factor
        # Clôtures nulles ou négatives (pétrole WTI le 20 avril 2020 : −37,63 $) : le jeu
        # ne sait pas acheter à un prix négatif ; ce jour-là, il reprend la clôture précédente
        for day in closes[closes <= 0].index:
            dropped.append(f'{symbol} le {day} ({closes[day]:.2f})')
        closes = closes[closes > 0]
        period = period.loc[closes.index]
        # Premiers cours parasites (ex. OP-USD avant sa vraie cotation) : un saut de plus
        # de ×10 en une séance invalide tout ce qui précède
        jumps = closes / closes.shift(1)
        broken = jumps[(jumps > 10) | (jumps < 0.1)]
        if not broken.empty:
            cut = broken.index[-1]
            dropped.append(f'{symbol} avant le {cut}')
            closes = closes[closes.index >= cut]
            period = period[period.index >= cut]
        moves = closes.pct_change()
        for day, move in moves[moves.abs() > MAX_DAILY_MOVE].items():
            big_moves.append(f'{symbol} {day} {move:+.0%}')
        for day, close in closes.items():
            volume = period.at[day, 'Volume']
            rows.append((asset_id, day, round(float(close), 6), None if pd.isna(volume) else int(volume)))

    print()
    print(f'{len(rows)} cours prêts, {len(assets) - len(missing)} actifs couverts')
    if missing:
        print(f'Sans données sur la période ({len(missing)}) : {", ".join(missing)}')
    if no_junction:
        print(f'Sans jour commun pour le raccord ({len(no_junction)}) : {", ".join(no_junction)}')
    if odd_junction:
        print(f'Raccord suspect, écart > {MAX_JUNCTION_GAP:.0%} ({len(odd_junction)}) : {", ".join(odd_junction)}')
    if dropped:
        print(f'Cours parasites écartés ({len(dropped)}) : {", ".join(dropped)}')
    if big_moves:
        print(f'Variations > {MAX_DAILY_MOVE:.0%} en une séance ({len(big_moves)}) : {", ".join(big_moves)}')

    # Actif coté en base juste avant ou après la période, mais muet chez Yahoo : le ticker
    # a très probablement changé (MATIC-USD devenu POL28321-USD, ROG.SW devenu ROP.SW…)
    by_symbol = {symbol: asset_id for asset_id, symbol, _ in assets}
    suspects = [s for s in missing if known.get(by_symbol[s])]
    if suspects:
        print(
            f'\n!!! Ticker Yahoo probablement renommé ({len(suspects)}) : {", ".join(suspects)}'
            '\n    Ces actifs ont des cours en base autour de la période, mais Yahoo ne renvoie rien.'
            '\n    Corriger assets.symbol_yahoo, ou relancer avec --allow-missing pour importer sans eux.'
        )

    if args.dry_run:
        print('\nEssai à blanc : rien n\'est écrit.')
        return
    if suspects and not args.allow_missing:
        sys.exit('\nImport annulé : rien n\'est écrit.')

    with psycopg.connect(database_url(), sslmode='require') as conn:
        with conn.cursor() as cur:
            cur.execute(
                'CREATE TEMP TABLE import_prices (asset_id int, date date, close_price numeric, volume bigint) ON COMMIT DROP'
            )
            with cur.copy('COPY import_prices (asset_id, date, close_price, volume) FROM STDIN') as copy:
                for row in rows:
                    copy.write_row(row)
            cur.execute(
                '''INSERT INTO prices (asset_id, date, close_price, volume)
                   SELECT asset_id, date, close_price, volume FROM import_prices
                   ON CONFLICT (asset_id, date) DO UPDATE
                   SET close_price = EXCLUDED.close_price, volume = EXCLUDED.volume'''
            )
            written = cur.rowcount
            # Date de mise à jour affichée sur le site ; la fenêtre publiée
            # (data_start_date, data_end_date) reste un geste manuel, après contrôle
            cur.execute(
                "UPDATE settings SET value = now()::text, updated_at = now() WHERE key = 'last_data_update'"
            )
            if cur.rowcount == 0:
                cur.execute("INSERT INTO settings (key, value, updated_at) VALUES ('last_data_update', now()::text, now())")
    print(f'\n{written} cours écrits dans la base.')
    print('Fenêtre ouverte aux joueurs inchangée : settings.data_start_date / data_end_date.')


if __name__ == '__main__':
    main()
