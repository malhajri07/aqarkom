import dayjs from 'dayjs';
import { LicenseAlert } from '../types';

interface Props {
  licenses: LicenseAlert[];
  title: string;
  emptyMessage: string;
}

const ExpiringLicenseList = ({ licenses, title, emptyMessage }: Props) => (
  <div>
    <h3>{title}</h3>
    {licenses.length === 0 ? (
      <p>{emptyMessage}</p>
    ) : (
      <div className="license-list">
        {licenses.map((license) => (
          <div key={license.id} className="license-item">
            <div>
              <strong>{license.number}</strong>
              <div>{license.holderName}</div>
            </div>
            <span className={`badge badge--license-${license.status.toLowerCase()}`}>
              {license.status} · {dayjs(license.expiresAt).format('YYYY-MM-DD')}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default ExpiringLicenseList;
