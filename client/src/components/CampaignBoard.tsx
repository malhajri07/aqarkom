import dayjs from 'dayjs';
import 'dayjs/locale/ar';
import { MarketingCampaign } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  campaigns: MarketingCampaign[];
}

/**
 * Campaign overview component that surfaces ongoing growth initiatives and performance metrics.
 */
const CampaignBoard = ({ campaigns }: Props) => {
  const { t, language } = useTranslation();
  const formatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-SA');
  const currencyLabel = language === 'ar' ? ' ر.س' : ' SAR';

  return (
    <div className="campaign-board">
      {campaigns.map((campaign) => (
        <article key={campaign.id}>
          <header>
            <h4>{campaign.name}</h4>
            <span>{campaign.status}</span>
          </header>
          <p>{campaign.objective}</p>
          <dl>
            <div>
              <dt>{t('table.channel')}</dt>
              <dd>{campaign.channel}</dd>
            </div>
            <div>
              <dt>{t('table.timeline')}</dt>
              <dd>
                {dayjs(campaign.startDate)
                  .locale(language === 'ar' ? 'ar' : 'en')
                  .format('DD MMM YYYY')}{' '}
                –{' '}
                {dayjs(campaign.endDate).locale(language === 'ar' ? 'ar' : 'en').format('DD MMM YYYY')}
              </dd>
            </div>
            <div>
              <dt>{t('campaigns.budgetSummary')}</dt>
              <dd>{`${formatter.format(campaign.budget)}${currencyLabel}`}</dd>
            </div>
            <div>
              <dt>{t('campaigns.leads')}</dt>
              <dd>{formatter.format(campaign.leadsGenerated)}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
};

export default CampaignBoard;
