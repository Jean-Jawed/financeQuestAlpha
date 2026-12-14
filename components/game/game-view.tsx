/**
 * PASTFOLIO - COMPONENT: GameView
 * La partie, charte « Titre au porteur » (.titre, app/globals.css) : papier de titre
 * clair, encre vert-noir, filets gravés. Le site autour reste dans la salle sombre ;
 * son en-tête et son pied s'effacent, l'en-tête de partie (GameTopBar) en tient lieu.
 *
 * Bureau (1024 px et plus) : en-tête de partie, manchette des Nouvelles du monde ;
 * fiche du joueur, compteur de valeur et pupitre de séance ; puis carnet de cotes,
 * l'actif choisi (courbe et guichet posé) et le portefeuille ; enfin mouvements du
 * marché et livre d'ordres.
 * Téléphone : en-tête de partie, valeur du joueur et bandeau des nouvelles, collés en
 * haut ; quatre onglets (Portefeuille, Carnet, Marché, Groupe) ; barre d'action en bas
 * (passer un ordre, séance suivante). Une valeur touchée ouvre sa fiche en tiroir
 * (courbe et ordre) ; le bandeau ouvre le journal, seul après une séance qui fait la une.
 *
 * Partie de groupe : panneau du groupe et, en tempo synchronisé, séance commune.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { FirstHint } from '@/components/tutorial/first-hint';
import { useTutorial } from '@/lib/tutorial/store';
import { Frame, Plate } from '@/components/machine/frame';
import { EnamelButton, Gauge } from '@/components/machine/instruments';
import { NewsBand, NewsTicker, type NewsView } from '@/components/news/news-band';
import { NewsDrawer, SpecialEdition } from '@/components/news/news-paper';
import { GameTopBar } from '@/components/game/game-top-bar';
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

type MobileTab = 'portfolio' | 'book' | 'market' | 'group';

/** Visite guidée sur téléphone : l'onglet à ouvrir pour chaque étape */
const TOUR_TABS: Partial<Record<TourStepId, MobileTab>> = {
  welcome: 'portfolio',
  value: 'portfolio',
  book: 'book',
  positions: 'portfolio',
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
  const [tab, setTab] = useState<MobileTab>('portfolio');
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
    // Les Nouvelles du monde : le journal ouvert d'office se range pour laisser voir le bandeau
    if (id === 'news') {
      setNewsView(null);
      setSpecial(false);
    }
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
  // l'édition spéciale tombe (bureau) ou le journal s'ouvre (téléphone)
  useEffect(() => {
    if (!editionData || !advance || editionData.date === advance.from) return;
    setFreshDate(editionData.date);
    if (advance.kind === 'session' && editionData.items[0]?.importance === 3) {
      if (isDesktop) {
        setSpecial(true);
      } else {
        setPaperView('today');
        setNewsView('today');
      }
    }
    setAdvance(null);
  }, [editionData, advance, isDesktop]);

  // Journal ouvert : la pastille du bandeau s'efface pour cette séance
  useEffect(() => {
    if (newsView && game?.currentDate) setNewsSeen(game.currentDate);
  }, [newsView, game?.currentDate]);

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
    return (
      <div data-modal-root className="titre min-h-screen">
        <LoadingPage />
      </div>
    );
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
  const topBar = (layout: 'desk' | 'mobile', details?: React.ReactNode) => (
    <GameTopBar
      layout={layout}
      scenarioName={scenarioName}
      currentDate={game.currentDate}
      session={game.sessionsPlayed + 1}
      details={details}
    />
  );

  if (game.status === 'completed') {
    return (
      <div data-modal-root className="titre min-h-screen">
        {topBar(isDesktop ? 'desk' : 'mobile')}
        <div className="container mx-auto space-y-10 px-4 py-10">
          <GameSummary state={{ game, portfolio, holdings, recentTransactions: transactions, summary }} />
          {game.groupId && <div className="mx-auto max-w-3xl">{groupPanel(false)}</div>}
          <div className="mx-auto max-w-3xl">
            <TransactionHistory transactions={transactions} currency={game.currency} />
          </div>
          <MedalOverlay />
        </div>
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

  // Téléphone, en bas de chaque onglet : la fiche de la partie
  const meta = (
    <header className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
      <h1 className="font-display text-xl font-semibold text-paper">{fmt(m.game.openedOn, { date: f.date(game.startDate) })}</h1>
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

  // En-tête de partie du bureau : la fiche de la partie à droite du scénario
  const deskDetails = (
    <dl className="hidden items-baseline gap-x-5 text-sm xl:flex">
      {[
        [m.game.serial, fmt(m.game.serialValue, { serial })],
        [m.game.currency, game.currency],
        [m.game.fees, f.percent(game.settings.transaction_fees, 2, false)],
      ].map(([label, value]) => (
        <div key={label} className="flex items-baseline gap-1.5">
          <dt className="label text-[10px]">{label}</dt>
          <dd className="num text-paper">{value}</dd>
        </div>
      ))}
    </dl>
  );

  // ---------- Bureau ----------

  if (isDesktop) {
    return (
      <div data-modal-root className="titre min-h-screen">
        <div className="sticky top-0 z-40">{topBar('desk', deskDetails)}</div>
        {tickerItems.length >= 3 && <TickerTape items={tickerItems} />}

        <div className="container mx-auto space-y-6 px-4 py-6">
          <div data-tour="news" className="contents">
            <NewsBand
              edition={editionData}
              error={edition.error}
              session={game.sessionsPlayed + 1}
              fresh={freshDate === game.currentDate}
              onOpen={openNews}
            />
          </div>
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

  const tabs: MobileTab[] = ['portfolio', 'book', 'market', ...(game.groupId ? (['group'] as const) : [])];
  const up = (session?.change ?? 0) >= 0;

  return (
    <div data-modal-root className="titre min-h-screen pb-28">
      {/* Collés en haut : la partie, le joueur et sa valeur, les nouvelles */}
      <div className="sticky top-0 z-30 shadow-[0_6px_14px_rgb(16_37_30/0.18)]">
        {topBar('mobile')}
        <div data-tour="value" className="salle flex items-center gap-3 border-b border-brass-deep/60 bg-ink-2 px-3 py-2">
          <PlayerPlate compact achievements={game.achievementsUnlocked} sessions={game.sessionsPlayed} className="flex-1" />
          <div className="shrink-0 text-right">
            <p className="num text-lg font-semibold text-paper">{f.currency(portfolio.totalValue, game.currency)}</p>
            <p className={cn('num text-xs', up ? 'text-gain' : 'text-loss')} title={m.game.summary.session}>
              {up ? '▲ +' : '▼ '}
              {f.currency(session?.change ?? 0, game.currency)} · {f.percent(session?.percent ?? 0, 2)}
            </p>
          </div>
        </div>
        <div data-tour="news">
          <NewsTicker edition={editionData} unseen={newsUnseen} onOpen={() => openNews('today')} />
        </div>
      </div>

      {/* Onglets : un sélecteur d'encre, quatre sections au plus */}
      <nav aria-label={t.tabsLabel} className="flex px-4 pb-1 pt-3">
        {tabs.map((id, index) => (
          <button
            key={id}
            type="button"
            data-tab={id}
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={cn(
              'min-h-[40px] min-w-0 flex-1 truncate border border-paper px-1 font-label text-xs font-semibold uppercase tracking-label transition-colors',
              index > 0 && 'border-l-0',
              index === 0 && 'rounded-l',
              index === tabs.length - 1 && 'rounded-r',
              tab === id ? 'bg-paper text-ink-2' : 'bg-ink-2 text-paper hover:bg-ink-3'
            )}
          >
            {t.tabs[id]}
          </button>
        ))}
      </nav>

      <div className="space-y-6 px-4 pt-3">
        {marginCall}
        {tab === 'portfolio' && (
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
            <NextAchievement gameId={game.id} currency={game.currency} refreshKey={refreshKey} />
            {endControls}
          </>
        )}
        {tab === 'book' && book}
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
      <div
        data-tour="session"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-wood-edge bg-ink-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_16px_rgb(16_37_30/0.12)]"
      >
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
      {newsView && <NewsDrawer {...paperProps} view={paperView} onView={setPaperView} onClose={() => setNewsView(null)} />}
      <MedalOverlay />
      {tour}
    </div>
  );
}
