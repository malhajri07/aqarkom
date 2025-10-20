import dayjs from 'dayjs';
import 'dayjs/locale/ar';
import { FormEvent, useEffect, useState } from 'react';
import { AgentEngagement, ClientProfile, EngagementChannel } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  engagements: AgentEngagement[];
  clients: ClientProfile[];
  onSchedule: (payload: { clientId: string; channel: EngagementChannel; summary: string; scheduledFor: string }) => Promise<void>;
  scheduling: boolean;
}

const channels: EngagementChannel[] = ['CALL', 'WHATSAPP', 'MEETING', 'EMAIL'];

/**
 * Timeline showing upcoming and recent engagements with an inline form to schedule the next touch point.
 */
const EngagementTimeline = ({ engagements, clients, onSchedule, scheduling }: Props) => {
  const { t, language } = useTranslation();
  const [formState, setFormState] = useState({
    clientId: clients[0]?.id ?? '',
    channel: 'CALL' as EngagementChannel,
    summary: '',
    scheduledFor: dayjs().add(1, 'day').minute(0).second(0).format('YYYY-MM-DDTHH:mm'),
  });

  useEffect(() => {
    if (clients.length > 0 && !formState.clientId) {
      setFormState((prev) => ({ ...prev, clientId: clients[0].id }));
    }
  }, [clients, formState.clientId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSchedule({
      clientId: formState.clientId,
      channel: formState.channel,
      summary: formState.summary,
      scheduledFor: new Date(formState.scheduledFor).toISOString(),
    });
    setFormState((prev) => ({ ...prev, summary: '' }));
  };

  return (
    <div className="engagement-timeline">
      <form className="schedule-form" onSubmit={handleSubmit}>
        <h4>{t('form.scheduleLabel')}</h4>
        <div className="form-grid">
          <label>
            {t('form.fullName')}
            <select
              value={formState.clientId}
              onChange={(event) => setFormState((prev) => ({ ...prev, clientId: event.target.value }))}
            >
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.fullName}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('form.scheduleChannel')}
            <select
              value={formState.channel}
              onChange={(event) => setFormState((prev) => ({ ...prev, channel: event.target.value as EngagementChannel }))}
            >
              {channels.map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('table.timeline')}
            <input
              type="datetime-local"
              value={formState.scheduledFor}
              onChange={(event) => setFormState((prev) => ({ ...prev, scheduledFor: event.target.value }))}
              required
            />
          </label>
          <label className="full-width">
            {t('form.scheduleSummary')}
            <textarea
              value={formState.summary}
              onChange={(event) => setFormState((prev) => ({ ...prev, summary: event.target.value }))}
              rows={2}
              required
            />
          </label>
        </div>
        <div className="form-footer">
          <button type="submit" className="button" disabled={scheduling || clients.length === 0}>
            {scheduling ? '...' : t('form.scheduleAction')}
          </button>
        </div>
      </form>

      <ul>
        {engagements.map((engagement) => (
          <li key={engagement.id}>
            <header>
              <strong>{clients.find((client) => client.id === engagement.clientId)?.fullName ?? engagement.clientId}</strong>
              <span>{engagement.channel}</span>
            </header>
            <p>{engagement.summary}</p>
            <footer>
              <time dateTime={engagement.scheduledFor}>
                {dayjs(engagement.scheduledFor)
                  .locale(language === 'ar' ? 'ar' : 'en')
                  .format('DD MMM YYYY HH:mm')}
              </time>
              <span>{engagement.outcome}</span>
            </footer>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EngagementTimeline;
