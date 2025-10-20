import { ClientProfileStatus, MarketplaceSummary } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  activeSection: 'overview' | 'pipeline' | 'campaigns' | 'analytics';
  summary: MarketplaceSummary | null;
  onSelect: (section: 'overview' | 'pipeline' | 'campaigns' | 'analytics') => void;
}

/**
 * Sidebar navigation that mirrors mobile CRM flows, giving agents one-click access to each workspace module.
 */
const AgentSidebar = ({ activeSection, summary, onSelect }: Props) => {
  const { t, language } = useTranslation();
  const numberFormatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-SA');
  const navItems: Array<{ id: Props['activeSection']; label: string }> = [
    { id: 'overview', label: t('nav.overview') },
    { id: 'pipeline', label: t('nav.pipeline') },
    { id: 'campaigns', label: t('nav.campaigns') },
    { id: 'analytics', label: t('nav.analytics') },
  ];

  const stageLabels: Record<ClientProfileStatus, { en: string; ar: string }> = {
    NEW: { en: 'New', ar: 'جديد' },
    CONTACTED: { en: 'Contacted', ar: 'تم التواصل' },
    QUALIFIED: { en: 'Qualified', ar: 'مؤهل' },
    PROPOSAL: { en: 'Proposal', ar: 'عرض مرسل' },
    CLOSED: { en: 'Closed', ar: 'مغلق' },
  };

  const stageOrder: ClientProfileStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'CLOSED'];

  return (
    <aside className="agent-sidebar">
      <nav>
        <ul>
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={item.id === activeSection ? 'active' : ''}
                onClick={() => onSelect(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {summary && (
        <div className="sidebar-metrics">
          <h4>{t('summary.pipelineTotal')}</h4>
          <p>{numberFormatter.format(summary.clientPipeline.total)}</p>
          <h4>{t('summary.pipelineStage')}</h4>
          <ul>
            {stageOrder.map((stage) => (
              <li key={stage}>
                <span>{language === 'ar' ? stageLabels[stage].ar : stageLabels[stage].en}</span>
                <strong>{numberFormatter.format(summary.clientPipeline.stages[stage])}</strong>
              </li>
            ))}
          </ul>
          <h4>{t('summary.campaignActive')}</h4>
          <p>{numberFormatter.format(summary.campaignOverview.active)}</p>
          <h4>{t('summary.campaignPlanned')}</h4>
          <p>{numberFormatter.format(summary.campaignOverview.planned)}</p>
          <h4>{t('summary.campaignBudget')}</h4>
          <p>{numberFormatter.format(summary.campaignOverview.totalBudget)}</p>
        </div>
      )}
    </aside>
  );
};

export default AgentSidebar;
