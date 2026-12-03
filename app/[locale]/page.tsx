/**
 * PASTFOLIO - PAGE: Accueil
 * Direction artistique « La Corbeille », réveillée par la couleur : caricatures
 * d'époque (Puck, Currier & Ives) et pictos en émail.
 * Comprendre en cinq secondes, avoir envie en trente :
 * 1. Haut de page : ce qu'est le jeu, la période jouable, l'écran de jeu
 * 2. Comment ça marche, en trois pictos
 * 3. Bande de cotations et chiffres du jeu
 * 4. Exemple de scénario (le krach du Covid), puis les autres crises à revivre
 * 5. En groupe
 * 6. Présentation, questions et La Gazette ; certificat final
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { TickerTape } from '@/components/brand/ticker-tape';
import { CrashScene } from '@/components/landing/crash-scene';
import { CrisisCards, type CrisisCard } from '@/components/landing/crisis-cards';
import { FlipCounters } from '@/components/landing/flip-counters';
import { GroupTeaser } from '@/components/landing/group-teaser';
import { Hero, type HeroSession } from '@/components/landing/hero';
import { HowItWorks } from '@/components/landing/how-it-works';
import { StampedCertificate } from '@/components/landing/stamped-certificate';
import { Footer } from '@/components/layout/footer';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { JsonLd } from '@/components/seo/json-ld';
import { InstallTelegram } from '@/components/pwa/install';
import { wikidataThings, wikidataUrl } from '@/lib/wikidata';
import { ArticleCard } from '@/components/mag/article-card';
import { CRISIS_PRESETS, type CrisisPresetId } from '@/lib/game/groups';
import { CRISIS_VISUALS } from '@/lib/game/visuals';
import { getTickerData, type TickerData } from '@/lib/market/ticker';
import { coverageParams, coverageYears, faqWithCoverage, loadCoverage } from '@/lib/market/coverage-display';
import { getI18n, resolveLocale } from '@/lib/i18n/server';
import { LOCALES } from '@/lib/i18n/config';
import { articlePath, listArticles } from '@/content/mag';
import { absoluteUrl, pageMetadata } from '@/lib/seo';

// Bande de cotations recalculée au plus toutes les heures
export const revalidate = 3600;

// ==========================================
// DONNÉES
// ==========================================

async function loadTicker(): Promise<TickerData | null> {
  try {
    return await getTickerData();
  } catch (error) {
    // L'accueil doit s'afficher même si la base prix est injoignable
    console.error('[Home] Ticker indisponible:', error);
    return null;
  }
}

/** Séances du tableau d'affichage (jours de bourse jouables), dans l'ordre */
const HERO_SESSIONS = [
  { id: 'chine-2015', date: '2015-08-24' },
  { id: 'brexit-2016', date: '2016-06-24' },
  { id: 'trump-2016', date: '2016-11-09' },
  { id: 'covid-2020', date: '2020-03-16' },
  { id: 'svb-2023', date: '2023-03-10' },
  { id: 'nvidia-2024', date: '2024-06-18' },
] as const;

/** Crises en cartes (le Covid a sa propre scène) et leur caricature d'époque */
/** Crises présentées en cartes (le Covid a sa propre scène juste au-dessus) */
const HOME_CRISES: CrisisPresetId[] = ['chine-2015', 'brexit-2016', 'bitcoin-2017', 'automne-2018', 'inflation-2022', 'banques-2023'];

/** Questions de la FAQ reprises sur l'accueil */
const HOME_FAQ_COUNT = 4;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { site } = getI18n(locale);
  return pageMetadata({ locale, path: '/', title: site.seo.homeTitle, absoluteTitle: true });
}

// ==========================================
// PAGE
// ==========================================

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const { ui, site, f, fmt, href } = getI18n(locale);
  const t = site.home;
  const landing = t.landing;
  const [ticker, coverage] = await Promise.all([loadTicker(), loadCoverage('Home')]);
  const period = coverage ? coverageParams(coverage, f) : null;
  const articles = listArticles(locale, 'article').slice(0, 2);
  const fiches = listArticles(locale, 'fiche');

  const inWindow = (date: string) => !coverage || (date >= coverage.start && date <= coverage.end);
  const years = coverage ? coverageYears(coverage) : null;
  const assetCount = ticker ? f.number(ticker.assetCount, 0) : '250';

  const sessions: HeroSession[] = HERO_SESSIONS.filter((s) => inWindow(s.date)).map((s) => ({
    date: s.date,
    label: landing.sessions[s.id],
  }));
  // « Revivre cette crise » : inscription (ou connexion), puis le formulaire de
  // nouvelle partie ouvert sur cette crise
  const crisisHref = (id: CrisisPresetId) =>
    `${href('/signup')}?redirect=${encodeURIComponent(`${href('/dashboard')}?crise=${id}`)}`;

  const crisisCards: CrisisCard[] = CRISIS_PRESETS.flatMap((preset) => {
    const id = preset.id as (typeof HOME_CRISES)[number] & keyof typeof landing.crises.cards;
    if (!HOME_CRISES.includes(id) || !inWindow(preset.start)) return [];
    return [{ id, start: preset.start, image: CRISIS_VISUALS[id].image, imagePosition: CRISIS_VISUALS[id].focus, href: crisisHref(id), ...landing.crises.cards[id] }];
  });

  const stats = [
    { value: assetCount, label: t.stats.assets },
    { value: ticker ? f.number(ticker.marketCount, 0) : '15', label: t.stats.markets },
    { value: years ? String(years) : '10+', label: t.stats.years },
    { value: ticker ? f.number(ticker.sessionCount, 0) : '3 000', label: t.stats.sessions },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'VideoGame',
          '@id': `${absoluteUrl(href('/'))}#game`,
          name: site.seo.siteName,
          url: absoluteUrl(href('/')),
          description: site.seo.defaultDescription,
          // Genre en clair, puis les genres Wikidata correspondants
          genre: [site.seo.gameGenre, ...(['Q7617907', 'Q1610017', 'Q848991', 'Q1140363'] as const).map(wikidataUrl)],
          about: wikidataThings(['Q475000', 'Q3997173', 'Q4290', 'Q1416374'], locale),
          isPartOf: { '@id': `${absoluteUrl(href('/'))}#website` },
          gamePlatform: 'Web browser',
          applicationCategory: 'GameApplication',
          operatingSystem: 'Any',
          inLanguage: [...LOCALES],
          image: absoluteUrl('/gravures/corbeille.webp'),
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
          author: { '@type': 'Organization', name: 'Virgule Studio', url: 'https://virgule-studio.fr' },
        }}
      />

      {/* Barre */}
      <div className="absolute inset-x-0 top-0 z-20">
      {/* Télégramme d'installation, puis la barre */}
      <InstallTelegram />
      <header className="container mx-auto flex h-20 items-center justify-between gap-4 px-4">
        <Logo size="md" />
        <nav className="flex items-center gap-5 sm:gap-6">
          <Link
            href={href('/about')}
            className="hidden font-label text-sm font-semibold uppercase tracking-label text-paper-dim transition-colors hover:text-paper md:block"
          >
            {ui.nav.game}
          </Link>
          <Link
            href={href('/mag')}
            className="hidden font-label text-sm font-semibold uppercase tracking-label text-paper-dim transition-colors hover:text-paper md:block"
          >
            {ui.nav.mag}
          </Link>
          <LanguageSwitcher />
          <Link
            href={href('/login')}
            className="hidden whitespace-nowrap font-label text-sm font-semibold uppercase tracking-label text-brass transition-colors hover:text-brass-bright sm:block"
          >
            {t.login}
          </Link>
        </nav>
      </header>
      </div>

      <main className="flex-1">
        <Hero
          eyebrow={t.eyebrow}
          title={t.title}
          tagline={t.subtitle}
          period={fmt(landing.period, {
            start: coverage ? coverage.start.slice(0, 4) : '2015',
            end: coverage ? coverage.end.slice(0, 4) : '2026',
          })}
          periodDetail={fmt(landing.periodDetail, { years: years ?? 10, assets: assetCount })}
          ctaPrimary={t.ctaPrimary}
          ctaSecondary={t.ctaSecondary}
          signupHref={href('/signup')}
          loginHref={href('/login')}
          bellLabel={landing.bellLabel}
          boardTitle={landing.boardTitle}
          screenshotAlt={landing.screenshotAlt}
          sessions={sessions}
          chips={[
            { picto: 'gift', enamel: 'green', label: landing.chips.free },
            { picto: 'shield', enamel: 'blue', label: landing.chips.noCard },
            { picto: 'coins', enamel: 'amber', label: landing.chips.fakeMoney },
          ]}
        />

        {/* Comment ça marche */}
        <HowItWorks
          eyebrow={t.stepsEyebrow}
          title={t.stepsTitle}
          steps={t.steps}
          cta={{ label: t.ctaPrimary, href: href('/signup') }}
          more={{ label: landing.howMore, href: href('/about') }}
        />

        {/* Cotations et chiffres du jeu */}
        <section className="border-y border-line bg-ink-2" aria-label={t.tickerTitle}>
          {ticker && ticker.items.length > 0 && (
            <>
              <p className="label pt-6 text-center text-[10px] text-paper-faint">
                {fmt(t.tickerTitlePeriod, { start: f.date(ticker.from), end: f.date(ticker.to) })}
              </p>
              <TickerTape items={ticker.items} className="mt-3 border-x-0" />
            </>
          )}
          <FlipCounters counters={stats.map((stat) => ({ value: stat.value, label: stat.label }))} />
          {period && (
            <p className="container mx-auto px-4 pb-8 text-center text-sm text-paper-dim">
              {fmt(t.coverageLine, period)}
              {coverage?.updatedAt && <> · {fmt(t.coverageUpdated, period)}</>}
            </p>
          )}
        </section>

        {/* Exemple de scénario, puis les autres crises */}
        <CrashScene {...landing.crash} ctaHref={crisisHref('covid-2020')} />
        <CrisisCards
          eyebrow={landing.crises.eyebrow}
          title={landing.crises.title}
          intro={landing.crises.intro}
          cards={crisisCards}
          cta={landing.crises.cta}
          href={href('/signup')}
          formatDate={(date) => f.date(date)}
          more={{ label: landing.crises.more, href: `${href('/about')}#scenarios` }}
          article={{ label: landing.crises.article, href: href(articlePath('krachs', locale)) }}
        />

        {/* En groupe */}
        <GroupTeaser
          eyebrow={site.groupsShowcase.eyebrow}
          title={landing.group.title}
          text={landing.group.text}
          points={landing.group.points}
          imageAlt={landing.group.imageAlt}
          cta={site.groupsShowcase.cta}
          ctaHref={href('/signup')}
          more={landing.group.more}
          moreHref={href('/about')}
        />

        {/* Présentation : ce qu'est le jeu, en texte (pour les joueurs et les moteurs) */}
        <section className="container mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="label text-brass">{t.introEyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-paper md:text-4xl">{t.introTitle}</h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-paper-dim">
            {t.introParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Questions et La Gazette, côte à côte */}
        <section className="border-y border-line bg-ink-2">
          <div className="container mx-auto grid gap-14 px-4 py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="label text-brass">{t.faqEyebrow}</p>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-paper md:text-4xl">{t.faqTitle}</h2>
                </div>
                <Link
                  href={href('/faq')}
                  className="font-label text-sm font-semibold uppercase tracking-label text-brass transition-colors hover:text-brass-bright"
                >
                  {t.faqMore} →
                </Link>
              </div>
              <dl className="mt-8 space-y-6">
                {faqWithCoverage(site.faq.items, site.faq.coverage, coverage, f).slice(0, HOME_FAQ_COUNT).map((item) => (
                  <div key={item.q}>
                    <dt className="font-display text-xl font-semibold text-paper">{item.q}</dt>
                    <dd className="mt-1.5 text-paper-dim">{item.a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {articles.length > 0 && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="label text-brass">{t.magEyebrow}</p>
                    <h2 className="mt-2 font-display text-3xl font-semibold text-paper md:text-4xl">{t.magTitle}</h2>
                  </div>
                  <Link
                    href={href('/mag')}
                    className="font-label text-sm font-semibold uppercase tracking-label text-brass transition-colors hover:text-brass-bright"
                  >
                    {t.magMore} →
                  </Link>
                </div>
                <div className="mt-8 grid gap-6">
                  {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} locale={locale} compact />
                  ))}
                </div>
                {fiches.length > 0 && (
                  <nav aria-labelledby="home-fiches" className="mt-8 flex flex-wrap items-center gap-2.5">
                    <span id="home-fiches" className="label mr-2 text-brass">
                      {site.mag.fichesTitle}
                    </span>
                    {fiches.map((fiche) => (
                      <Link
                        key={fiche.id}
                        href={href(fiche.paths[locale])}
                        className="rounded-full border border-line px-4 py-1.5 text-sm text-paper-dim transition-colors hover:border-brass/60 hover:text-paper"
                      >
                        {fiche.shortTitle}
                      </Link>
                    ))}
                  </nav>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Appel final */}
        <section className="container mx-auto px-4 py-24">
          <StampedCertificate
            eyebrow={landing.certificateEyebrow}
            title={landing.certificateTitle}
            text={landing.certificateText}
            stamp={landing.stamp}
            cta={t.ctaPrimary}
            href={href('/signup')}
          />
          <p className="mx-auto mt-10 max-w-3xl text-center text-xs text-paper-faint">{landing.credits}</p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
