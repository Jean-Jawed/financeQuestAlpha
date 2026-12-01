"""
PASTFOLIO - FENÊTRE PUBLIÉE DES DONNÉES
Affiche ou modifie la période ouverte aux joueurs (settings.data_start_date /
data_end_date). Le jeu borne cette fenêtre aux cours réellement en base et la
ramène aux jours de bourse (lib/market/calendar.ts, getPriceCoverage).

    python scripts/publish-window.py                                   # état actuel
    python scripts/publish-window.py --start 2015-01-02 --end 2026-11-30 --dry-run
    python scripts/publish-window.py --start 2015-01-02 --end 2026-11-30

Le site relit la fenêtre au plus tard une heure après (cache mémoire).
"""

import argparse
import sys
from datetime import date
from pathlib import Path

import psycopg

# Pas de .pyc réécrit dans scripts/__pycache__ (suivi par git)
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from importlib import import_module

database_url = import_module('import-yahoo').database_url

# Même critère que le jeu : jour où au moins 25 % des actifs actifs hors crypto sont cotés
TRADING_DAYS_SQL = '''
    SELECT p.date
    FROM prices p
    JOIN assets a ON a.id = p.asset_id
    JOIN asset_types t ON t.id = a.asset_type_id
    WHERE t.code <> 'CRYPTO' AND p.date BETWEEN %(start)s AND %(end)s
    GROUP BY p.date
    HAVING COUNT(*) >= (
      SELECT COUNT(*) * 0.25 FROM assets a2 JOIN asset_types t2 ON t2.id = a2.asset_type_id
      WHERE t2.code <> 'CRYPTO' AND a2.is_active
    )
    ORDER BY p.date
'''


def main() -> None:
    # Console Windows (cp1252) : les accents ne doivent pas faire échouer l'affichage
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser()
    parser.add_argument('--start', type=date.fromisoformat)
    parser.add_argument('--end', type=date.fromisoformat)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()

    with psycopg.connect(database_url(), sslmode='require') as conn:
        settings = dict(conn.execute(
            "SELECT key, value FROM settings WHERE key IN ('data_start_date', 'data_end_date', 'last_data_update')"
        ).fetchall())
        first, last = conn.execute('SELECT min(date), max(date) FROM prices').fetchone()

        print(f'Cours en base        : {first} → {last}')
        print(f'Fenêtre publiée      : {settings.get("data_start_date")} → {settings.get("data_end_date")}')
        print(f'Dernière mise à jour : {settings.get("last_data_update")}')

        if not args.start and not args.end:
            return
        start = args.start or date.fromisoformat(settings['data_start_date'])
        end = args.end or date.fromisoformat(settings['data_end_date'])
        if start >= end:
            sys.exit('Début postérieur à la fin')

        days = [row[0] for row in conn.execute(TRADING_DAYS_SQL, {'start': start, 'end': end}).fetchall()]
        if not days:
            sys.exit('Aucun jour de bourse dans cette fenêtre')
        years: dict[int, int] = {}
        for day in days:
            years[day.year] = years.get(day.year, 0) + 1
        print(f'\nNouvelle fenêtre     : {start} → {end}')
        print(f'Jours de bourse      : {days[0]} → {days[-1]} ({len(days)} séances)')
        print('Séances par an       : ' + ', '.join(f'{y} : {n}' for y, n in sorted(years.items())))
        if days[0] > start or days[-1] < end:
            print('Note : le jeu ouvrira du premier au dernier jour de bourse ci-dessus.')

        if args.dry_run:
            print('\nEssai à blanc : rien n\'est écrit.')
            return
        with conn.cursor() as cur:
            for key, value in (('data_start_date', start), ('data_end_date', end)):
                cur.execute('UPDATE settings SET value = %s, updated_at = now() WHERE key = %s', (value.isoformat(), key))
                if cur.rowcount == 0:
                    cur.execute('INSERT INTO settings (key, value, updated_at) VALUES (%s, %s, now())', (key, value.isoformat()))
        print('\nFenêtre publiée. Le site la prend en compte d\'ici une heure.')


if __name__ == '__main__':
    main()
