/**
 * PASTFOLIO - COMPONENT: CreateGameCard
 * Emplacement libre du registre des parties, qui ouvre le formulaire de nouvelle partie
 */

'use client';

import { useEffect, useState } from 'react';
import { showXp } from '@/components/xp/xp-feedback';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useI18n } from '@/lib/i18n/client';
import { INTL_LOCALE } from '@/lib/i18n/config';
import { playSound } from '@/lib/sound';
import { DEFAULT_SCENARIO, getScenario, type ScenarioId } from '@/lib/game/scenarios';
import { CRISIS_PRESETS, type CrisisPresetId } from '@/lib/game/groups';
import { CrisisPicker } from './crisis-picker';
import { ScenarioPicker } from './scenario-picker';
import {
  DEFAULT_GAME_CURRENCY,
  GAME_CURRENCIES,
  STARTING_CAPITAL,
  type GameCurrency,
} from '@/lib/game/currency';

// ==========================================
// TYPES
// ==========================================

interface CreateGameCardProps {
  /** Première date de départ possible (début de la fenêtre publiée, YYYY-MM-DD) */
  minDate: string;
  /** Dernière date de départ possible (fin des données moins la marge de retraite) */
  maxDate: string;
  /** Dernier jour de cours ouvert aux joueurs (YYYY-MM-DD) */
  dataEnd: string;
  /** Aucune partie encore : libellé d'accueil */
  isFirst?: boolean;
  /** Devise de jeu préférée du profil */
  defaultCurrency?: GameCurrency;
  /** Crise demandée depuis l'accueil (?crise=) : formulaire ouvert, date déjà fixée */
  initialCrisis?: CrisisPresetId;
}

// ==========================================
// COMPONENT
// ==========================================

export function CreateGameCard({ minDate, maxDate, dataEnd, isFirst = false, defaultCurrency, initialCrisis }: CreateGameCardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { m, f, fmt, locale, href } = useI18n();
  const t = m.dashboard.create;
  const s = m.dashboard.slots;
  // Nom des devises dans la langue du joueur (« dollar des États-Unis », « US Dollar »)
  const currencyNames = new Intl.DisplayNames([INTL_LOCALE[locale]], { type: 'currency' });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [currency, setCurrency] = useState<GameCurrency>(defaultCurrency ?? DEFAULT_GAME_CURRENCY);
  const [scenario, setScenario] = useState<ScenarioId>(DEFAULT_SCENARIO);
  // Période imposée : la date de départ est celle du scénario
  const period = getScenario(scenario).rules.period;
  const [loading, setLoading] = useState(false);

  // Arrivée depuis « Revivre cette crise » : ouvrir le formulaire sur cette crise,
  // puis retirer ?crise= de l'adresse (un rechargement ne le rouvre pas)
  useEffect(() => {
    const preset = CRISIS_PRESETS.find((p) => p.id === initialCrisis);
    if (!preset || preset.start < minDate || preset.start > maxDate) return;
    setStartDate(preset.start);
    setIsModalOpen(true);
    // Par le routeur Next, pas history.replaceState : au premier rendu, cet effet
    // passe avant que Next n'intercepte history, et router.refresh() remettrait ?crise=
    const url = new URL(window.location.href);
    url.searchParams.delete('crise');
    router.replace(url.pathname + url.search, { scroll: false });
  }, [initialCrisis, minDate, maxDate, router]);

  async function handleCreateGame() {
    if (!period && !startDate) {
      toast.error(t.pickDate);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/games/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate: period ? undefined : startDate, currency, scenario }),
      });

      const data = await res.json();

      if (!res.ok) {
        playSound('refusal');
        toast.error(data.error || t.failed);
        setLoading(false);
        return;
      }

      playSound('opening');
      toast.success(data.message || t.success);
      showXp(data.data?.xp);
      // Directement sur l’écran de la nouvelle partie (comme une partie de groupe)
      router.push(href(`/game/${data.data.game.id}`));
    } catch (error) {
      toast.error(m.common.networkError);
      setLoading(false);
    }
  }

  return (
    <>
      {/* Emplacement libre du registre : toute la ligne ouvre le formulaire */}
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className="group flex w-full items-center gap-4 px-3 py-3 text-left transition-colors hover:bg-brass/[0.07] focus-visible:bg-brass/[0.07] focus-visible:outline-none sm:px-5"
      >
        <span
          aria-hidden="true"
          className="flex h-14 w-20 shrink-0 items-center justify-center rounded border border-dashed border-brass/50 font-display text-3xl text-brass transition-colors group-hover:border-brass-bright group-hover:text-brass-bright sm:h-16 sm:w-24"
        >
          +
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-semibold text-paper group-hover:text-brass-bright">
            {isFirst ? s.firstSlot : s.freeSlot}
          </span>
          <span className="label block text-[10px]">{s.freeSlotText}</span>
        </span>
        <span className="enamel enamel-brass hidden min-h-[40px] items-center px-5 font-label text-xs font-semibold uppercase tracking-[0.12em] sm:inline-flex">
          {t.cta}
        </span>
      </button>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !loading && setIsModalOpen(false)}
        title={t.title}
        size="lg"
      >
        <div className="space-y-6">
          <ScenarioPicker value={scenario} onChange={setScenario} disabled={loading} />

          <p className="text-paper-dim">
            {fmt(t.modalText, { capital: f.currency(STARTING_CAPITAL[currency], currency) })}
          </p>

          <div>
            <label htmlFor="game-currency" className="label mb-2 block">
              {t.currency}
            </label>
            <select
              id="game-currency"
              className="h-11 w-full rounded border border-line-strong bg-ink px-3 text-paper focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as GameCurrency)}
              disabled={loading}
            >
              {GAME_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code} · {currencyNames.of(code)}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-paper-dim">{t.currencyHint}</p>
          </div>

          {period ? (
            <p className="rounded border border-brass/30 bg-brass/10 px-4 py-3 text-paper">
              {fmt(m.scenarios.periodFixed, { start: f.date(period.start), end: f.date(period.end) })}
            </p>
          ) : (
            <>
              <CrisisPicker value={startDate} onPick={setStartDate} minDate={minDate} maxDate={maxDate} disabled={loading} />
              <Input
                id="game-start-date"
                type="date"
                label={t.orPickDate}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                min={minDate}
                max={maxDate}
                disabled={loading}
                helperText={`${fmt(t.startDateRange, { start: f.date(minDate), end: f.date(dataEnd), last: f.date(maxDate) })} ${t.startDateHint}`}
              />
            </>
          )}

          {loading && (
            <div className="flex items-center gap-3 rounded border border-brass/30 bg-brass/10 p-4">
              <LoadingSpinner size="sm" />
              <p className="font-medium text-brass">{t.opening}</p>
            </div>
          )}
        </div>

        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={loading}>
            {m.common.cancel}
          </Button>
          <Button onClick={handleCreateGame} loading={loading} disabled={!period && !startDate}>
            {t.submit}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}
