import { AdLicense, Listing } from '../types';
import { CheckCircleIcon, MapPinIcon } from '@heroicons/react/24/outline';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

interface Props {
  listing: Listing;
  license?: AdLicense;
}

const formatSAR = (value: number) => new Intl.NumberFormat('en-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(value);

const ListingCard = ({ listing, license }: Props) => {
  const statusBadge = `badge badge--status-${listing.status.toLowerCase()}`;
  const licenseBadge = license
    ? `badge badge--license-${license.status.toLowerCase()}`
    : 'badge badge--license-revoked';

  return (
    <article className="listing-card">
      <div className="listing-card__header">
        <h3>{formatSAR(listing.price)}</h3>
        <div className="listing-card__meta">
          <span className={statusBadge}>{listing.status}</span>
          <span className="badge">
            {listing.purpose} · {listing.category}
          </span>
          {listing.verifiedAt && (
            <span className="badge badge--verified">
              <CheckCircleIcon width={16} /> Verified
            </span>
          )}
        </div>
      </div>

      <div className="listing-card__meta">
        <span>
          {listing.beds ?? '—'} beds · {listing.baths ?? '—'} baths · {listing.areaSqm ?? '—'} sqm
        </span>
        <span>
          <MapPinIcon width={16} /> {listing.districtId ?? 'District TBD'}
        </span>
      </div>

      <div className="listing-card__footer">
        {license ? (
          <span className={licenseBadge}>
            License {license.number} · {license.status}
          </span>
        ) : (
          <span className="badge badge--license-revoked">No active license</span>
        )}
        <span className="badge">
          Updated {dayjs(listing.updatedAt).fromNow()}
        </span>
      </div>
    </article>
  );
};

export default ListingCard;
