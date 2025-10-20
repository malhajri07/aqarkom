import { MarketplaceSummary } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  summary: MarketplaceSummary | null;
}

/**
 * Hero metrics component summarizing listings, pipeline velocity, and campaign investment at a glance.
 */
const SummaryTiles = ({ summary }: Props) => {
  const { t, language } = useTranslation();
  if (!summary) return null;

  const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-SA');
  const pricing = summary.pricing;
  const currencyLabel = language === 'ar' ? ' ر.س' : ' SAR';

  const tiles = [
    { label: t('overview.listings'), value: formatter.format(summary.totals.activeListings) },
    { label: t('overview.requests'), value: formatter.format(summary.buyerRequests.open) },
    { label: t('summary.pipelineTotal'), value: formatter.format(summary.clientPipeline.total) },
    { label: t('analytics.engagementUpcoming'), value: formatter.format(summary.engagementPulse.upcoming) },
    { label: t('summary.campaignActive'), value: formatter.format(summary.campaignOverview.active) },
    { label: t('summary.campaignBudget'), value: `${formatter.format(summary.campaignOverview.totalBudget)}${currencyLabel}` },
  ];

  return (
    <div className="summary-tiles">
      {tiles.map((tile) => (
        <div key={tile.label} className="summary-tile">
          <span>{tile.label}</span>
          <strong>{tile.value}</strong>
        </div>
      ))}
      <div className="summary-tile">
        <span>{t('summary.medianPrice')}</span>
        <strong>{pricing.median ? `${formatter.format(pricing.median)}${currencyLabel}` : '—'}</strong>
      </div>
      <div className="summary-tile">
        <span>{t('summary.averagePrice')}</span>
        <strong>{pricing.average ? `${formatter.format(pricing.average)}${currencyLabel}` : '—'}</strong>
      </div>
    </div>
  );
};

export default SummaryTiles;
