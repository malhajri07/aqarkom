import dayjs from 'dayjs';
import 'dayjs/locale/ar';
import { ClientProfile } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  clients: ClientProfile[];
}

/**
 * Grid rendering of client briefs so agents can quickly scan demand signals and act.
 */
const ClientPipelineBoard = ({ clients }: Props) => {
  const { t, language } = useTranslation();
  const numberFormatter = new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-SA');
  const currencyLabel = language === 'ar' ? ' ر.س' : ' SAR';
  const dateFormatter = (value?: string) => {
    if (!value) return '—';
    return dayjs(value).locale(language === 'ar' ? 'ar' : 'en').format('DD MMM YYYY HH:mm');
  };

  if (clients.length === 0) {
    return <p>{t('pipeline.noClients')}</p>;
  }

  return (
    <div className="client-pipeline-table">
      <table>
        <thead>
          <tr>
            <th>{t('form.fullName')}</th>
            <th>{t('table.language')}</th>
            <th>{t('form.purpose')}</th>
            <th>{t('form.category')}</th>
            <th>{t('table.budget')}</th>
            <th>{t('table.preferred')}</th>
            <th>{t('table.status')}</th>
            <th>{t('table.lastContact')}</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id}>
              <td>{client.fullName}</td>
              <td>{client.preferredLanguage.toUpperCase()}</td>
              <td>{client.purpose}</td>
              <td>{client.category}</td>
              <td>
                {client.budgetMin || client.budgetMax
                  ? `${client.budgetMin ? numberFormatter.format(client.budgetMin) : '—'} – ${client.budgetMax ? numberFormatter.format(client.budgetMax) : '—'}${currencyLabel}`
                  : '—'}
              </td>
              <td>{client.preferredDistricts.join(', ') || '—'}</td>
              <td>{client.status}</td>
              <td>{dateFormatter(client.lastContactAt ?? client.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ClientPipelineBoard;
