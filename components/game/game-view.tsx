/**
 * PASTFOLIO - COMPONENT: GameView
 * La partie, « salle des machines » (docs/reviewOct2026/phase3/03_refonte_da.md)
 *
 * Bureau (1024 px et plus) : la manchette des Nouvelles du monde (à la place de
 * l'en-tête de partie, ramené à une ligne) ; fiche du joueur, compteur de valeur et
 * pupitre de séance ; puis carnet de cotes, l'actif choisi (courbe en cadre miroir et
 * guichet posé) et le portefeuille ; enfin journal du marché et livre d'ordres.
 * Téléphone : bandeau collant (médaillon, XP, valeur), onglets en plaques (dont le
 * Journal, ouvert seul après une séance qui fait la une),
 * barre d'action en bas (passer un ordre, séance suivante), ticket en tiroir.
 *
 * Partie de groupe : panneau du groupe et, en tempo synchronisé, séance commune.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LoadingPage } from '@/components/ui/loading-spinner';
import { PositionsPanel } from '@/components/game/positions-panel';
import { MedalOverlay } from '@/components/game/achievement-medal';
import { TickerTape } from '@/components/brand/ticker-tape';
import { AssetList } from '@/components/game/asset-list';
import { MarketJournal } from '@/components/game/market-journal';
import { NextDayButton } from '@/components/game/next-day-button';
import { FastForwardButton } from '@/components/game/fast-forward-button';
import { TransactionHistory } from '@/components/game/transaction-history';
import { MarginCallNotice } from '@/components/game/margin-call-notice';
import { MarginAccount, MarginAlert } from '@/components/game/margin-account';
import { PriceChart } from '@/components/game/price-chart';
import { TradeTicket, type TradeSelection } from '@/components/game/trade-ticket';
import { AllocationBar, NextAchievement, PlayerPlate, ValueCounter } from '@/components/game/machine-panels';
import { portfolioSessionChange } from '@/lib/game/session-change';
import { EndControls } from '@/components/game/end-controls';
import { GameSummary } from '@/components/game/game-summary';
import { GroupPanel } from '@/components/groups/group-panel';
import { GuidedTour, type TourStepId } from '@/components/tutorial/guided-tour';
import { HelpMenu } from '@/components/tutorial/help-menu';
import { FirstHint } from '@/components/tutorial/first-hint';
import { useTutorial } from '@/lib/tutorial/store';
import { Frame, Plate } from '@/components/machine/frame';
import { EnamelButton, Gauge } from '@/components/machine/instruments';
import { NewsBand, NewsStrip, type NewsView } from '@/components/news/news-band';
import { NewsDrawer, NewsPaper, SpecialEdition } from '@/components/news/news-paper';
import { useNewsEdition } from '@/components/news/use-news';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/lib/i18n/client';
import { preloadSounds } from '@/lib/sound';
import { getScenario } from '@/lib/game/scenarios';
import { cn } from '@/lib/utils/cn';
import type { GroupView } from '@/types/groups';
import type {
  GameState,
  GameSummary as GameSummaryData,
  GameWithStats,
  PortfolioSummary as PortfolioType,
  HoldingWithValue,
} from '@/types/game';
import type { Transaction } from '@/types/database';
import type { NewsAsset } from '@/lib/news/types';

type MobileTab = 'chart' | 'positions' | 'book' | 'news' | 'market' | 'group';

/** Visite guidée sur téléphone : l'onglet à ouvrir pour chaque étape */
const TOUR_TABS: Partial<Record<TourStepId, MobileTab>> = {
  welcome: 'chart',
  value: 'chart',
  book: 'book',
  positions: 'positions',
  journal: 'market',
};

/** Indice de référence des scénarios, tel que le joueur le connaît */
const BENCHMARK_NAMES: Record<string, string> = { '^GSPC': 'S&P 500', '^N225': 'Nikkei 225', BTC: 'Bitcoin' };

// ==========================================
// PAGE
// ==========================================

export function GameView({ gameId }: { gameId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { m, f, fmt, href } = useI18n();
  const t = m.game.machine;
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState<GameWithStats | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioType | null>(null);
  const [holdings, setHoldings] = useState<HoldingWithValue[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<GameSummaryData | null>(null);
  const [groupView, setGroupView] = useState<GroupView | null>(null);

  // Actif affiché au centre (courbe et guichet), choisi dans le carnet, les positions ou le journal
  const [selection, setSelection] = useState<TradeSelection | null>(null);
  // Remet le guichet à zéro (quantité, sens) à chaque nouveau choix ou ordre passé
  const [deskKey, setDeskKey] = useState(0);
  // Devise de cotation de l'actif choisi : la courbe n'est pas convertie
  const [quoteCurrency, setQuoteCurrency] = useState<string | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [tab, setTab] = useState<MobileTab>('chart');
  const signalTour = useTutorial((s) => s.signal);

  // Les Nouvelles du monde : comment la séance a avancé (séance, avance rapide) et d'où
  const [advance, setAdvance] = useState<{ kind: 'session' | 'fast'; from: string } | null>(null);
  // Séance dont la manchette vient de s'imprimer (animation), journal ouvert, édition spéciale
  const [freshDate, setFreshDate] = useState<string | null>(null);
  const [newsView, setNewsView] = useState<NewsView | null>(null);
  const [paperView, setPaperView] = useState<NewsView>('today');
  const [special, setSpecial] = useState(false);
  // Téléphone : séance dont le journal a été ouvert (pastille, bandeau)
  const [newsSeen, setNewsSeen] = useState<string | null>(null);

  function applyState(state: GameState) {
    setGame(state.game);
    setPortfolio(state.portfolio);
    setHoldings(state.holdings);
    setTransactions(state.recentTransactions);
    setSummary(state.summary);
  }

  // Après un ordre ou une séance : l'API renvoie l'état à jour ; sinon, relire
  function handleActionDone(state?: GameState) {
    if (state) {
      applyState(state);
    } else {
      fetchGameData();
    }
  }

  // Ordre passé depuis le guichet : l'actif reste affiché, le guichet repart en ouverture
  function handleTradeDone(state?: GameState) {
    handleActionDone(state);
    signalTour('order');
    setSelection((current) => current && { asset: current.asset, mode: 'open' });
    setDeskKey((key) => key + 1);
  }

  function select(next: TradeSelection) {
    setSelection(next);
    setDeskKey((key) => key + 1);
    // Téléphone : le ticket monte en tiroir
    if (!isDesktop) setTicketOpen(true);
    signalTour('select');
  }

  // Séance close (ou avance rapide) : la visite qui l'attendait continue
  function handleSessionDone(state?: GameState) {
    handleActionDone(state);
    signalTour('session');
  }

  // Le journal saura s'il doit s'imprimer, tomber en édition spéciale ou compter les séances sautées
  function advanced(kind: 'session' | 'fast', from: string) {
    return (state?: GameState) => {
      setAdvance({ kind, from });
      setNewsView(null);
      setSpecial(false);
      handleSessionDone(state);
    };
  }

  function openNews(view: NewsView) {
    setPaperView(view);
    setNewsView(view);
  }

  // Un actif cité par le journal : il s'affiche au centre, comme depuis le carnet
  function selectFromNews(asset: NewsAsset) {
    setNewsView(null);
    select({ asset, mode: 'open' });
    if (isDesktop) {
      requestAnimationFrame(() =>
        document.querySelector('[data-tour="chart"] > *')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    }
  }

  // Visite guidée sur téléphone : ouvrir l'onglet de l'étape, monter ou ranger le ticket
  function handleTourStep(id: TourStepId) {
    if (isDesktop) return;
    if (id === 'desk') {
      if (selection) setTicketOpen(true);
      return;
    }
    setTicketOpen(false);
    const next = TOUR_TABS[id];
    if (next) setTab(next);
  }

  async function fetchGameData() {
    try {
      const res = await fetch(`/api/games/${gameId}`);

      // Session expirée : retour au login, puis retour ici après connexion
      if (res.status === 401) {
        window.location.href = `${href('/login')}?redirect=${encodeURIComponent(href(`/game/${gameId}`))}`;
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || m.common.loadError);
        router.push(href('/dashboard'));
        return;
      }

      applyState(data.data);
    } catch {
      toast.error(m.common.networkError);
      router.push(href('/dashboard'));
    } finally {
      setLoading(false);
    }
  }

  // Partie de groupe : la séance commune a avancé, ou la partie s'est terminée
  // (fin du groupe, élimination) sans action du joueur : relire la partie
  function handleGroupUpdate(view: GroupView) {
    setGroupView(view);
    if (game && (view.viewer.date !== game.currentDate || view.viewer.status !== game.status)) {
      if (view.viewer.date !== game.currentDate) setAdvance({ kind: 'session', from: game.currentDate });
      fetchGameData();
    }
  }

  // Pas d'attente de /api/auth/session : le proxy protège déjà la page
  // et l'API renvoie 401 si la session a expiré
  useEffect(() => {
    if (gameId) fetchGameData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId]);

  // Sons du jeu décodés pendant la lecture de la partie, prêts au premier ordre
  useEffect(() => preloadSounds(), []);

  // Actif affiché par défaut : la plus grosse position, sinon l'indice du scénario
  useEffect(() => {
    if (!game || selection) return;
    const biggest = [...holdings].filter((h) => !h.isShort).sort((a, b) => b.currentValue - a.currentValue)[0];
    const benchmark = getScenario(game.scenario).benchmark;
    setSelection({
      asset: biggest ? { symbol: biggest.symbol, name: biggest.name } : { symbol: benchmark, name: benchmark },
      mode: 'open',
    });
  }, [game, holdings, selection]);

  // Les Nouvelles du monde : l'édition de la séance courante
  const edition = useNewsEdition(gameId, game?.currentDate ?? null, advance?.kind === 'fast' ? advance.from : null);
  const editionData = edition.data;

  // Nouvelle édition après une séance jouée : la manchette s'imprime ; un jour de une,
  // l'édition spéciale tombe (bureau) ou l'onglet Journal s'ouvre (téléphone)
  useEffect(() => {
    if (!editionData || !advance || editionData.date === advance.from) return;
    setFreshDate(editionData.date);
    if (advance.kind === 'session' && editionData.items[0]?.importance === 3) {
      if (isDesktop) setSpecial(true);
      else setTab('news');
    }
    setAdvance(null);
  }, [editionData, advance, isDesktop]);

  // Téléphone : journal ouvert, la pastille et le bandeau s'effacent pour cette séance
  useEffect(() => {
    if (tab === 'news' && game?.currentDate) setNewsSeen(game.currentDate);
  }, [tab, game?.currentDate]);

  // Téléphone : l'onglet ouvert d'office (journal, visite guidée) reste visible dans la barre d'onglets
  useEffect(() => {
    document
      .querySelector(`[data-tab="${tab}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }, [tab]);

  // Devise de cotation de l'actif choisi
  const selectedSymbol = selection?.asset.symbol;
  const currentDate = game?.currentDate;
  const gameCurrency = game?.currency;
  useEffect(() => {
    if (!selectedSymbol || !currentDate || !gameCurrency) return;
    let cancelled = false;
    const params = new URLSearchParams({ symbol: selectedSymbol, date: currentDate, currency: gameCurrency });
    fetch(`/api/market/price?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => !cancelled && setQuoteCurrency(json?.data?.assetCurrency ?? null))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [selectedSymbol, currentDate, gameCurrency]);

  if (loading) {
    return <LoadingPage />;
  }

  if (!game || !portfolio) {
    return null;
  }

  const serial = game.id.replace(/-/g, '').slice(0, 8).toUpperCase();
  // Relecture du classement et du prochain succès après chaque ordre ou séance du joueur
  const refreshKey = `${game.currentDate}|${transactions.length}|${transactions[0]?.id ?? ''}|${game.status}`;
  const scenario = getScenario(game.scenario);
  const scenarioName = (m.scenarios[scenario.id as keyof typeof m.scenarios] as { name: string }).name;
  const allowed = scenario.rules.actions;

  const sync =
    groupView && groupView.group.tempo === 'synchro'
      ? {
          started: groupView.group.status !== 'open',
          ready: groupView.viewer.ready,
          readyCount: groupView.sync?.readyCount ?? 0,
          total: groupView.sync?.total ?? groupView.group.playersCount,
        }
      : undefined;
  const you = groupView?.standings.find((standing) => standing.isYou);
  const groupRank = you && groupView ? { rank: you.rank, total: groupView.standings.length } : null;

  const groupPanel = (framed: boolean) =>
    game.groupId ? (
      <GroupPanel groupId={game.groupId} refreshKey={refreshKey} onUpdate={handleGroupUpdate} framed={framed} />
    ) : null;

  // Partie terminée : le bilan, puis le livre d'ordres
  if (game.status === 'completed') {
    return (
      <div className="container mx-auto space-y-10 px-4 py-10">
        <GameSummary state={{ game, portfolio, holdings, recentTransactions: transactions, summary }} />
        {game.groupId && <div className="mx-auto max-w-3xl">{groupPanel(false)}</div>}
        <div className="mx-auto max-w-3xl">
          <TransactionHistory transactions={transactions} currency={game.currency} />
        </div>
        <MedalOverlay />
      </div>
    );
  }

  // Bande du jour : variation de séance des titres détenus
  const tickerItems = holdings
    .filter((h) => h.dayChangePercent !== null)
    .map((h) => ({ symbol: h.symbol, name: h.name, changePercent: h.dayChangePercent as number }));

  const session = portfolioSessionChange(holdings, portfolio.totalValue);
  const cashShare = portfolio.totalValue > 0 ? (Math.max(portfolio.availableCash, 0) / portfolio.totalValue) * 100 : 100;
  const selectedTrades = selection
    ? transactions
        .filter((tx) => tx.symbol === selection.asset.symbol)
        .map((tx) => ({ date: tx.transactionDate, type: tx.type }))
    : [];

  // ---------- Pièces partagées entre bureau et téléphone ----------

  const nextDay = (layout: 'desk' | 'bar') => (
    <NextDayButton
      layout={layout}
      gameId={game.id}
      currentDate={game.currentDate}
      startDate={game.startDate}
      endDate={scenario.rules.period?.end ?? game.dataEndDate ?? game.currentDate}
      totalValue={portfolio.totalValue}
      currency={game.currency}
      onDayAdvanced={advanced('session', game.currentDate)}
      sync={sync}
      onWaiting={() => groupView && setGroupView({ ...groupView, viewer: { ...groupView.viewer, ready: true } })}
      aside={layout === 'desk' ? <Gauge value={cashShare} label={t.cashShare} size={64} /> : undefined}
      fastForward={
        // Tempo synchronisé : la séance avance pour tout le groupe, pas d'avance rapide
        sync ? undefined : (
          <FastForwardButton
            layout={layout}
            gameId={game.id}
            currentDate={game.currentDate}
            currency={game.currency}
            hasShorts={portfolio.shortLiability > 0}
            inGroup={Boolean(game.groupId)}
            onAdvanced={advanced('fast', game.currentDate)}
          />
        )
      }
    />
  );

  const ticket = (inline: boolean) =>
    selection && (
      <TradeTicket
        key={`${selection.asset.symbol}-${selection.mode}-${deskKey}`}
        inline={inline}
        showChart={!inline}
        gameId={game.id}
        currentDate={game.currentDate}
        currency={game.currency}
        feeRate={game.settings.transaction_fees}
        asset={selection.asset}
        mode={selection.mode}
        allowShorting={game.settings.allow_shorting}
        allowedActions={allowed}
        heldQuantity={selection.heldQuantity}
        averageCost={selection.averageCost}
        availableCash={portfolio.availableCash}
        margin={{
          portfolio,
          shortQuantity: holdings
            .filter((h) => h.isShort && h.symbol === selection.asset.symbol)
            .reduce((sum, h) => sum + parseFloat(h.quantity), 0),
        }}
        onClose={() => {
          setTicketOpen(false);
          setSelection((current) => current && { asset: current.asset, mode: 'open' });
        }}
        onDone={handleTradeDone}
      />
    );

  const chart = selection && (
    <div data-tour="chart" className="contents">
    <Frame variant="mirror" className="p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="font-display text-2xl font-semibold text-paper sm:text-3xl">{selection.asset.name}</h2>
        <span className="num text-sm text-paper-dim">{selection.asset.symbol}</span>
      </div>
      <PriceChart
        key={selection.asset.symbol}
        symbol={selection.asset.symbol}
        currentDate={game.currentDate}
        currency={quoteCurrency ?? game.currency}
        trades={selectedTrades}
        framed
      />
    </Frame>
    </div>
  );

  const positions = (
    <div data-tour="positions" className="contents">
    <Frame className="space-y-4 p-4">
      <PositionsPanel
        framed
        holdings={holdings}
        gameId={game.id}
        currentDate={game.currentDate}
        currency={game.currency}
        feeRate={game.settings.transaction_fees}
        scenario={game.scenario}
        onTradeComplete={handleActionDone}
        onSelect={select}
        marginBook={{ equity: portfolio.totalValue, liability: portfolio.shortLiability }}
      />
      <MarginAccount portfolio={portfolio} currency={game.currency} />
      <AllocationBar holdings={holdings} portfolio={portfolio} />
    </Frame>
    </div>
  );

  const book = (
    <div data-tour="book" className="contents">
    <Frame className="overflow-hidden p-0" corners={isDesktop}>
      <AssetList
        framed
        gameId={game.id}
        currentDate={game.currentDate}
        currency={game.currency}
        allowShorting={game.settings.allow_shorting}
        scenario={game.scenario}
        feeRate={game.settings.transaction_fees}
        availableCash={portfolio.availableCash}
        onTradeComplete={handleActionDone}
        onSelect={select}
        activeSymbol={selection?.asset.symbol}
      />
    </Frame>
    </div>
  );

  const journal = (
    <div data-tour="journal" className="contents">
    <Frame className="overflow-hidden p-0">
      <MarketJournal
        framed
        gameId={game.id}
        currentDate={game.currentDate}
        currency={game.currency}
        scenario={game.scenario}
        allowShorting={game.settings.allow_shorting}
        feeRate={game.settings.transaction_fees}
        availableCash={portfolio.availableCash}
        onTradeComplete={handleActionDone}
        onSelect={select}
      />
    </Frame>
    </div>
  );

  const history = (
    <Frame className="overflow-hidden p-0">
      <TransactionHistory framed transactions={transactions} currency={game.currency} />
    </Frame>
  );

  const marginCall = (
    <>
      <MarginCallNotice transactions={transactions} currentDate={game.currentDate} currency={game.currency} />
      <MarginAlert portfolio={portfolio} currency={game.currency} />
      {portfolio.shortLiability > 0 && <FirstHint id="margin" />}
      {game.groupId && <FirstHint id="group" />}
      {sync && <FirstHint id="synchro" />}
    </>
  );

  const tour = (
    <GuidedTour
      layout={isDesktop ? 'desk' : 'mobile'}
      date={f.date(game.currentDate)}
      cash={f.currency(portfolio.totalValue, game.currency)}
      benchmark={BENCHMARK_NAMES[scenario.benchmark] ?? scenario.benchmark}
      sync={Boolean(sync)}
      onStep={handleTourStep}
    />
  );

  const endControls = (
    <EndControls gameId={game.id} sessionsPlayed={game.sessionsPlayed} inGroup={Boolean(game.groupId)} onEnded={handleActionDone} />
  );

  const meta = (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Link href={href('/dashboard')} className="label transition-colors hover:text-paper">
          {m.game.back}
        </Link>
        <div className="mt-1 flex items-center gap-3">
          <h1 className="font-display text-2xl font-semibold text-paper md:text-3xl">
            {fmt(m.game.openedOn, { date: f.date(game.startDate) })}
          </h1>
          {isDesktop && <HelpMenu withLabel />}
        </div>
      </div>
      <dl className="flex flex-wrap gap-5 text-right">
        <div>
          <dt className="label text-[10px]">{m.scenarios.label}</dt>
          <dd className="font-display text-paper">{scenarioName}</dd>
        </div>
        <div>
          <dt className="label text-[10px]">{m.game.serial}</dt>
          <dd className="num text-paper">{fmt(m.game.serialValue, { serial })}</dd>
        </div>
        <div>
          <dt className="label text-[10px]">{m.game.currency}</dt>
          <dd className="num text-paper">{game.currency}</dd>
        </div>
        <div>
          <dt className="label text-[10px]">{m.game.fees}</dt>
          <dd className="num text-paper">{f.percent(game.settings.transaction_fees, 2, false)}</dd>
        </div>
      </dl>
    </header>
  );

  // ---------- Les Nouvelles du monde ----------

  const newsItems = editionData?.items ?? [];
  const newsUnseen = newsItems.length > 0 && newsSeen !== game.currentDate;
  const paperProps = {
    gameId: game.id,
    currentDate: game.currentDate,
    startDate: game.startDate,
    session: game.sessionsPlayed + 1,
    edition: editionData,
    error: edition.error,
    onSelectAsset: selectFromNews,
  };

  // En-tête de partie du bureau : une seule ligne, la manchette prend la place libérée
  const metaLine = (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-1">
      <Link href={href('/dashboard')} className="label transition-colors hover:text-paper">
        {m.game.back}
      </Link>
      <h1 className="font-display text-lg font-semibold text-paper">{fmt(m.game.openedOn, { date: f.date(game.startDate) })}</h1>
      <HelpMenu withLabel />
      <dl className="ml-auto flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm">
        {[
          [m.scenarios.label, scenarioName, 'font-display'],
          [m.game.serial, fmt(m.game.serialValue, { serial }), 'num'],
          [m.game.currency, game.currency, 'num'],
          [m.game.fees, f.percent(game.settings.transaction_fees, 2, false), 'num'],
        ].map(([label, value, font]) => (
          <div key={label} className="flex items-baseline gap-1.5">
            <dt className="label text-[10px]">{label}</dt>
            <dd className={cn(font, 'text-paper')}>{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );

  // ---------- Bureau ----------

  if (isDesktop) {
    return (
      <div>
        {tickerItems.length >= 3 && <TickerTape items={tickerItems} />}

        <div className="container mx-auto space-y-6 px-4 py-6">
          {metaLine}
          <NewsBand
            edition={editionData}
            error={edition.error}
            session={game.sessionsPlayed + 1}
            fresh={freshDate === game.currentDate}
            onOpen={openNews}
          />
          {marginCall}

          <section className="grid grid-cols-[minmax(0,42fr)_minmax(0,46fr)_minmax(0,48fr)] items-stretch gap-5">
            <PlayerPlate achievements={game.achievementsUnlocked} sessions={game.sessionsPlayed} groupRank={groupRank} />
            <div data-tour="value" className="contents">
              <ValueCounter portfolio={portfolio} session={session} currency={game.currency} rollKey={game.currentDate} />
            </div>
            <div data-tour="session" className="contents">
              <Frame className="h-full px-4 py-2.5">{nextDay('desk')}</Frame>
            </div>
          </section>

          <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1.1fr)]">
            <div className="xl:sticky xl:top-20">{book}</div>

            <div className="min-w-0 space-y-6">
              {chart}
              <div data-tour="desk" className="contents">
                <Frame className="space-y-4 p-5">
                  <Plate>{t.desk}</Plate>
                  {ticket(true)}
                </Frame>
              </div>
            </div>

            <div className="col-span-2 grid gap-6 lg:grid-cols-2 xl:col-span-1 xl:grid-cols-1">
              {positions}
              <NextAchievement gameId={game.id} currency={game.currency} refreshKey={refreshKey} />
              {game.groupId && <Frame className="p-3">{groupPanel(true)}</Frame>}
              {endControls}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            {journal}
            {history}
          </section>
        </div>

        {newsView && <NewsDrawer {...paperProps} view={paperView} onView={setPaperView} onClose={() => setNewsView(null)} />}
        {special && newsItems[0] && (
          <SpecialEdition
            item={newsItems[0]}
            date={game.currentDate}
            session={game.sessionsPlayed + 1}
            onClose={() => setSpecial(false)}
            onRead={() => {
              setSpecial(false);
              openNews('today');
            }}
          />
        )}
        <MedalOverlay />
        {tour}
      </div>
    );
  }

  // ---------- Téléphone et petite tablette ----------

  const tabs: MobileTab[] = ['chart', 'positions', 'book', 'news', 'market', ...(game.groupId ? (['group'] as const) : [])];
  const up = (session?.change ?? 0) >= 0;

  return (
    <div className="pb-28">
      {/* Bandeau collant : le joueur et sa valeur */}
      <div data-tour="value" className="wood sticky top-16 z-30 border-b-2 border-brass-deep shadow-[0_6px_14px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <PlayerPlate compact achievements={game.achievementsUnlocked} sessions={game.sessionsPlayed} className="flex-1" />
          <div className="shrink-0 text-right">
            <p className="num text-lg font-semibold text-paper">{f.currency(portfolio.totalValue, game.currency)}</p>
            <p className={cn('num text-xs', up ? 'text-gain' : 'text-loss')} title={m.game.summary.session}>
              {up ? '▲ +' : '▼ '}
              {f.currency(session?.change ?? 0, game.currency)} · {f.percent(session?.percent ?? 0, 2)}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-black/30 px-4 py-1">
          <span className="w-6" aria-hidden />
          <p className="num text-center text-xs text-paper-dim">
            {f.date(game.currentDate)} · {fmt(t.session, { count: game.sessionsPlayed })}
          </p>
          <HelpMenu className="h-6 w-6 text-sm" />
        </div>
      </div>

      {/* Onglets en plaques */}
      <nav aria-label={t.tabsLabel} className="flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((id) => (
          <button
            key={id}
            type="button"
            data-tab={id}
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={cn(
              'relative flex min-h-[44px] shrink-0 flex-col items-center justify-center rounded px-4 leading-tight',
              tab === id ? 'plate' : 'border border-wood-edge bg-black/20 text-paper-dim'
            )}
          >
            <span className="font-label text-xs font-semibold uppercase tracking-label">{t.tabs[id]}</span>
            <span className="text-[10px] normal-case opacity-75">{t.tabHints[id]}</span>
            {id === 'news' && tab !== 'news' && newsUnseen && (
              <span
                key={game.currentDate}
                className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] animate-stamp place-items-center rounded-full bg-loss-deep px-1 font-label text-[11px] font-bold text-[#fff3e6] shadow-[0_0_0_2px_theme(colors.ink.DEFAULT)]"
              >
                {newsItems.length}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="space-y-6 px-4">
        {marginCall}
        {tab !== 'news' && newsUnseen && <NewsStrip item={newsItems[0]} onOpen={() => setTab('news')} />}
        {tab === 'chart' && (
          <>
            {chart}
            <NextAchievement gameId={game.id} currency={game.currency} refreshKey={refreshKey} />
          </>
        )}
        {tab === 'positions' && (
          <>
            <ValueCounter compact portfolio={portfolio} session={session} currency={game.currency} rollKey={game.currentDate} />
            <Frame className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="label text-[10px]">{m.game.summary.cash}</p>
                <p className="num text-lg text-paper">{f.currency(portfolio.availableCash, game.currency)}</p>
              </div>
              <Gauge value={cashShare} label={t.cashShare} size={84} />
            </Frame>
            {positions}
            {endControls}
          </>
        )}
        {tab === 'book' && book}
        {tab === 'news' && (
          <div className="newsprint rounded-md px-3.5 py-4">
            <NewsPaper {...paperProps} view="today" onView={() => undefined} compact />
          </div>
        )}
        {tab === 'market' && (
          <>
            {journal}
            {history}
          </>
        )}
        {tab === 'group' && game.groupId && <Frame className="p-2">{groupPanel(true)}</Frame>}
        {meta}
      </div>

      {/* Barre d'action : les deux gestes du jeu sous le pouce */}
      <div data-tour="session" className="wood fixed inset-x-0 bottom-0 z-40 border-t-2 border-brass-deep px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_16px_rgba(0,0,0,0.55)]">
        <div className="mx-auto flex max-w-xl gap-3">
          <EnamelButton
            data-tour="order-button"
            tone="green"
            className="min-h-[52px] flex-1 whitespace-nowrap px-3 text-sm"
            onClick={() => selection && setTicketOpen(true)}
            disabled={!selection}
          >
            {t.order}
          </EnamelButton>
          <div className="flex-[1.4]">{nextDay('bar')}</div>
        </div>
      </div>

      {ticketOpen && ticket(false)}
      <MedalOverlay />
      {tour}
    </div>
  );
}
