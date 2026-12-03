/**
 * PASTFOLIO - PAGE: Le jeu
 * Tout ce qu'il faut savoir avant d'ouvrir une partie, en couleur et en images :
 * 1. Haut de page : le principe, une lithographie (Currier & Ives) et un sommaire en pictos
 * 2. Les quatre règles, chacune avec un extrait de l'écran de jeu
 * 3. Les six scénarios, illustrés (Puck, Hokusai)
 * 4. En groupe : tempos et modes (GroupShowcase)
 * 5. La cote (lue en base) par famille, et les devises de jeu
 */

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Rosette } from '@/components/brand/guilloche';
import { GroupShowcase } from '@/components/landing/group-showcase';
import { ArticleCard } from '@/components/mag/article-card';
import { articlePath, listArticles } from '@/content/mag';
import { ENAMELS, Picto, type Enamel, type PictoName } from '@/components/landing/pictos';
import { getCatalogSummary, type CatalogCategory } from '@/lib/market/assets';
import { loadCoverage } from '@/lib/market/coverage-display';
import { GAME_CURRENCIES, STARTING_CAPITAL, type GameCurrency } from '@/lib/game/currency';
import { SHORT_MARGIN_RATIO } from '@/lib/game/portfolio-math';
import { SCENARIOS, type ScenarioId } from '@/lib/game/scenarios';
import { INTL_LOCALE } from '@/lib/i18n/config';
import { getServerMessages } from '@/lib/i18n/messages';
import { getI18n, resolveLocale } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils/cn';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { site } = getI18n(locale);
  return pageMetadata({
    locale,
    path: '/about',
    title: site.seo.aboutTitle,
    description: site.seo.aboutDescription,
  });
}

// ==========================================
// DONNÉES
// ==========================================

async function loadCatalog(): Promise<CatalogCategory[]> {
  try {
    return await getCatalogSummary();
  } catch (error) {
    console.error('[About] Base prix indisponible:', error);
    return [];
  }
}

/** Sommaire : ancre, picto */
const NAV: Array<{ anchor: string; key: 'rules' | 'scenarios' | 'groups' | 'catalog' | 'currencies'; picto: PictoName; enamel: Enamel }> = [
  { anchor: 'regles', key: 'rules', picto: 'document', enamel: 'amber' },
  { anchor: 'scenarios', key: 'scenarios', picto: 'flag', enamel: 'red' },
  { anchor: 'groupe', key: 'groups', picto: 'users', enamel: 'violet' },
  { anchor: 'cote', key: 'catalog', picto: 'building', enamel: 'blue' },
  { anchor: 'devises', key: 'currencies', picto: 'exchange', enamel: 'green' },
];

/** Extrait de l'écran de jeu pour chaque règle, et sa couleur */
const RULE_VISUALS: Array<{ image: string; width: number; height: number; enamel: Enamel }> = [
  { image: '/landing/ui-seance.webp', width: 446, height: 192, enamel: 'green' },
  { image: '/landing/ui-cote.webp', width: 308, height: 304, enamel: 'blue' },
  { image: '/landing/ui-guichet.webp', width: 610, height: 148, enamel: 'red' },
  { image: '/landing/ui-valeur.webp', width: 424, height: 172, enamel: 'amber' },
];

/** Illustration et couleur de chaque scénario */
/** Dossiers de la Gazette proposés en fin de page, dans cet ordre */
const READING_IDS = ['krachs', 'avant-de-trader', 'pourquoi-traders-perdent'];

const SCENARIO_VISUALS: Record<ScenarioId, { image: string; enamel: Enamel; focus?: string }> = {
  libre: { image: '/landing/dragon.webp', enamel: 'green', focus: 'center 35%' },
  'ruee-bancaire': { image: '/landing/chateau-cartes.webp', enamel: 'red', focus: 'center 25%' },
  ours: { image: '/landing/dresseur-ours.webp', enamel: 'amber' },
  crypto: { image: '/landing/klondike.webp', enamel: 'violet', focus: 'center 45%' },
  orient: { image: '/landing/mitsui.webp', enamel: 'teal' },
  diamant: { image: '/landing/vague.webp', enamel: 'blue' },
};

/** Picto et couleur des familles d'actifs (asset_types.code) */
const FAMILY_PICTOS: Record<string, { name: PictoName; enamel: Enamel }> = {
  STOCK: { name: 'building', enamel: 'blue' },
  INDEX: { name: 'orders', enamel: 'green' },
  ETF: { name: 'basket', enamel: 'teal' },
  BOND: { name: 'document', enamel: 'amber' },
  COMMODITY: { name: 'ingot', enamel: 'amber' },
  CRYPTO: { name: 'bitcoin', enamel: 'violet' },
  CURRENCY: { name: 'exchange', enamel: 'green' },
  REAL_ESTATE: { name: 'house', enamel: 'red' },
};

/** Symbole de chaque devise de jeu, et sa couleur */
const CURRENCY_STYLE: Record<GameCurrency, { symbol: string; enamel: Enamel }> = {
  EUR: { symbol: '€', enamel: 'blue' },
  USD: { symbol: '$', enamel: 'green' },
  GBP: { symbol: '£', enamel: 'red' },
  CHF: { symbol: 'Fr', enamel: 'red' },
  JPY: { symbol: '¥', enamel: 'violet' },
  CAD: { symbol: 'C$', enamel: 'amber' },
  AUD: { symbol: 'A$', enamel: 'teal' },
};

/** Pictos des trois étapes de l'appel final */
const FINAL_PICTOS: Array<{ name: PictoName; enamel: Enamel }> = [
  { name: 'users', enamel: 'violet' },
  { name: 'calendar', enamel: 'green' },
  { name: 'bell', enamel: 'amber' },
];

// ==========================================
// PAGE
// ==========================================

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveLocale(params);
  const { ui, site, f, fmt, href } = getI18n(locale);
  const t = site.about;
  const { assetTypes } = getServerMessages(locale);
  const readings = READING_IDS.flatMap((id) => listArticles(locale, 'article').filter((article) => article.id === id));
  const currencyNames = new Intl.DisplayNames([INTL_LOCALE[locale]], { type: 'currency' });

  const [catalog, coverage] = await Promise.all([loadCatalog(), loadCoverage('About')]);
  const total = catalog.reduce((sum, category) => sum + category.count, 0);

  return (
    <div>
      {/* Haut de page */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <Rosette size={640} strands={22} strokeWidth={0.35} className="absolute -left-48 -top-40 text-brass/[0.07]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_40%,rgb(194_72_46/0.14),transparent_55%)]" />
        </div>
        <div className="container mx-auto grid items-center gap-12 px-4 pb-16 pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <p className="label text-brass">{t.eyebrow}</p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] text-paper md:text-7xl">
              {t.titleLine1}
              <br />
              <span className="italic text-brass">{t.titleLine2}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-paper-dim">{t.intro}</p>

            {/* Se lancer */}
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <Link href={href('/signup')} className="inline-flex h-14 items-center rounded border border-brass-bright/60 bg-brass px-8 font-label text-lg font-semibold uppercase tracking-[0.14em] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_3px_0_#8E7034] transition-colors hover:bg-brass-bright active:translate-y-px">
                {t.ctaPrimary}
              </Link>
              <Link href={href('/login')} className="text-paper-dim underline decoration-line-strong underline-offset-8 transition-colors hover:text-paper hover:decoration-brass">
                {t.ctaSecondary}
              </Link>
            </div>
            <p className="label mt-3 text-[10px] text-paper-faint">{t.ctaNote}</p>

            {/* Sommaire */}
            <nav aria-label={t.eyebrow} className="mt-10 flex flex-wrap gap-3">
              {NAV.map((item) => (
                <a
                  key={item.anchor}
                  href={`#${item.anchor}`}
                  className="flex items-center gap-2.5 rounded-full border border-line bg-ink-2 py-1.5 pl-1.5 pr-4 text-sm text-paper transition-colors hover:border-brass/60"
                >
                  <Picto name={item.picto} enamel={item.enamel} size="h-8 w-8" />
                  {t.nav[item.key]}
                </a>
              ))}
            </nav>
          </div>

          <div className="rotate-[1deg] overflow-hidden rounded-lg border-4 border-[#EFE6D2]/90 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.85)]">
            <Image
              src="/landing/train.webp"
              alt={t.imageAlt}
              width={1600}
              height={947}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* Règles */}
      <section id="regles" className="scroll-mt-24 border-y border-line bg-ink-2">
        <div className="container mx-auto px-4 py-20">
          <p className="label text-brass">{t.rulesEyebrow}</p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-paper md:text-5xl">{t.rulesTitle}</h2>
          <p className="mt-3 text-lg text-paper-dim">{t.rulesIntro}</p>

          <ol className="mt-10 grid gap-6 md:grid-cols-2">
            {t.rules.map((rule, index) => {
              const visual = RULE_VISUALS[index % RULE_VISUALS.length];
              return (
                <li key={rule.title} className="flex flex-col overflow-hidden rounded-lg border border-line bg-ink">
                  <div className="flex items-start gap-4 p-6">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'num inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-semibold text-[#FFF8E8] ring-2 ring-black/30',
                        ENAMELS[visual.enamel]
                      )}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-paper">{rule.title}</h3>
                      <p className="mt-2 text-paper-dim">
                        {fmt(rule.text, { margin: f.percent(SHORT_MARGIN_RATIO * 100, 0, false) })}
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex h-60 items-center justify-center border-t border-line bg-[radial-gradient(ellipse_at_50%_50%,rgb(201_164_92/0.14),transparent_70%)] p-6">
                    <Image
                      src={visual.image}
                      alt=""
                      width={visual.width}
                      height={visual.height}
                      sizes="(min-width: 768px) 40vw, 90vw"
                      className="h-auto max-h-full w-auto max-w-full rounded-md object-contain shadow-[0_12px_30px_-10px_rgb(0_0_0/0.8)]"
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Scénarios */}
      <section id="scenarios" className="container mx-auto scroll-mt-24 px-4 py-20">
        <p className="label text-brass">{t.scenariosEyebrow}</p>
        <h2 className="mt-2 font-display text-4xl font-semibold text-paper md:text-5xl">{t.scenariosTitle}</h2>
        <p className="mt-3 max-w-3xl text-lg text-paper-dim">{t.scenariosIntro}</p>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SCENARIOS.map((scenario) => {
            const visual = SCENARIO_VISUALS[scenario.id];
            const texts = ui.scenarios[scenario.id];
            const period = 'period' in scenario.rules ? scenario.rules.period : undefined;
            return (
              <li key={scenario.id} className="flex flex-col overflow-hidden rounded-lg border border-line bg-ink-2">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={visual.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                    style={visual.focus ? { objectPosition: visual.focus } : undefined}
                  />
                  <span
                    className={cn(
                      'absolute left-3 top-3 rounded px-2.5 py-1 font-label text-xs font-semibold uppercase tracking-label text-[#FFF8E8] shadow',
                      ENAMELS[visual.enamel]
                    )}
                  >
                    {texts.rule}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-2xl font-semibold text-paper">{texts.name}</h3>
                  <p className="mt-2 flex-1 text-paper-dim">{texts.text}</p>
                  {period && (
                    <p className="num mt-3 text-sm text-brass">
                      {fmt(t.scenarioPeriod, { start: f.date(period.start), end: f.date(period.end) })}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex justify-center">
          <Link href={href('/signup')} className="inline-flex h-14 items-center rounded border border-brass-bright/60 bg-brass px-8 font-label text-lg font-semibold uppercase tracking-[0.14em] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_3px_0_#8E7034] transition-colors hover:bg-brass-bright active:translate-y-px">
            {t.scenariosCta}
          </Link>
        </div>
        <p className="mt-5 text-center">
          <Link href={href(articlePath('krachs', locale))} className="text-paper-dim underline decoration-brass/60 underline-offset-4 transition-colors hover:text-paper hover:decoration-brass">
            {site.home.landing.crises.article}
          </Link>
        </p>
      </section>

      {/* En groupe */}
      <GroupShowcase locale={locale} id="groupe" />

      {/* La cote */}
      {catalog.length > 0 && (
        <section id="cote" className="container mx-auto scroll-mt-24 px-4 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-brass">{t.catalogEyebrow}</p>
              <h2 className="mt-2 font-display text-4xl font-semibold text-paper md:text-5xl">
                {fmt(t.catalogTitle, { total, families: catalog.length })}
              </h2>
            </div>
            <p className="max-w-sm text-paper-dim">
              {t.catalogText}
              {coverage && <> {fmt(t.catalogPeriod, { start: f.date(coverage.start), end: f.date(coverage.end) })}</>}
            </p>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {catalog.map((category) => {
              const picto = FAMILY_PICTOS[category.code] ?? { name: 'coins' as const, enamel: 'amber' as const };
              return (
                <li key={category.code} className="rounded-lg border border-line bg-ink-2 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <Picto name={picto.name} enamel={picto.enamel} size="h-11 w-11" />
                    <span className="num text-3xl text-brass-bright">{category.count}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold text-paper">
                    {assetTypes[category.code] ?? category.label}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-paper-dim">
                    {category.examples.slice(0, 5).join(' · ')}
                    {category.count > 5 && ' …'}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Devises */}
      <section id="devises" className="scroll-mt-24 border-y border-line bg-ink-2">
        <div className="container mx-auto grid gap-10 px-4 py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div>
            <p className="label text-brass">{t.currencyEyebrow}</p>
            <h2 className="mt-2 font-display text-4xl font-semibold text-paper">{t.currencyTitle}</h2>
            <p className="mt-3 text-lg text-paper-dim">{t.currencyText}</p>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {GAME_CURRENCIES.map((code) => (
              <li key={code} className="flex items-center gap-3 rounded-lg border border-line bg-ink p-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold text-[#FFF8E8] ring-2 ring-black/30',
                    ENAMELS[CURRENCY_STYLE[code].enamel]
                  )}
                >
                  {CURRENCY_STYLE[code].symbol}
                </span>
                <span className="min-w-0">
                  <span className="num block truncate text-paper">{f.currency(STARTING_CAPITAL[code], code)}</span>
                  <span className="label block truncate text-[10px]">{currencyNames.of(code)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pour aller plus loin : dossiers de la Gazette */}
      {readings.length > 0 && (
        <section aria-labelledby="about-read" className="container mx-auto px-4 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-brass">{t.readEyebrow}</p>
              <h2 id="about-read" className="mt-2 font-display text-4xl font-semibold text-paper md:text-5xl">{t.readTitle}</h2>
              <p className="mt-3 max-w-3xl text-lg text-paper-dim">{t.readIntro}</p>
            </div>
            <Link href={href('/mag')} className="font-label text-sm font-semibold uppercase tracking-label text-brass transition-colors hover:text-brass-bright">
              {t.readMore} →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {readings.map((article) => (
              <ArticleCard key={article.id} article={article} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* Appel : trois étapes, puis s'inscrire */}
      <section className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-4xl rounded-xl border border-brass/40 bg-[radial-gradient(ellipse_at_50%_0%,rgb(201_164_92/0.16),transparent_65%)] px-6 py-12 text-center md:px-12">
          <h2 className="font-display text-4xl font-semibold text-paper md:text-5xl">{t.finalTitle}</h2>
          <p className="mt-3 text-lg text-paper-dim">{t.finalText}</p>
          <ol className="mt-10 grid gap-8 text-left sm:grid-cols-3 sm:text-center">
            {t.finalSteps.map((step, index) => (
              <li key={step.title} className="flex gap-4 sm:flex-col sm:items-center">
                <Picto name={FINAL_PICTOS[index].name} enamel={FINAL_PICTOS[index].enamel} size="h-12 w-12" />
                <div>
                  <p className="font-display text-xl font-semibold text-paper">
                    <span className="num mr-1.5 text-brass">{index + 1}.</span>
                    {step.title}
                  </p>
                  <p className="mt-1 text-sm text-paper-dim">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            <Link href={href('/signup')} className="inline-flex h-14 items-center rounded border border-brass-bright/60 bg-brass px-8 font-label text-lg font-semibold uppercase tracking-[0.14em] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_3px_0_#8E7034] transition-colors hover:bg-brass-bright active:translate-y-px">
              {t.finalCta}
            </Link>
            <Link href={href('/login')} className="text-paper-dim underline decoration-line-strong underline-offset-8 transition-colors hover:text-paper hover:decoration-brass">
              {t.ctaSecondary}
            </Link>
          </div>
          <p className="label mt-4 text-[10px] text-paper-faint">{t.ctaNote}</p>
        </div>
        <p className="mx-auto mt-12 max-w-3xl text-center text-xs text-paper-faint">{t.credits}</p>
      </section>
    </div>
  );
}
