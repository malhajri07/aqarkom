import { BuyerRequest, Listing, Recommendation, RequestMatch } from '../types';

interface Props {
  requests: BuyerRequest[];
  matches: Record<string, RequestMatch[]>;
  requestRecommendations: Record<string, Recommendation[]>;
  listings: Map<string, Listing>;
  loadingRequestId?: string | null;
  onLoadMatches: (requestId: string) => Promise<void>;
  onGenerateRecommendations: (requestId: string) => Promise<void>;
}

const BuyerRequestPanel = ({
  requests,
  matches,
  requestRecommendations,
  listings,
  loadingRequestId,
  onLoadMatches,
  onGenerateRecommendations,
}: Props) => {
  if (!requests.length) {
    return <p>No buyer requests yet. Capture new demand to unlock automated matching.</p>;
  }

  return (
    <div className="request-list">
      {requests.map((request) => {
        const requestMatches = matches[request.id] ?? [];
        const recommendations = requestRecommendations[request.id] ?? [];
        return (
          <div key={request.id} className="request-item">
            <div className="request-header">
              <h4>
                {request.purpose} · {request.category}
              </h4>
              <span className="badge">
                {request.districts.join(', ')} · Budget {request.minPrice?.toLocaleString('en-SA') ?? '—'} -{' '}
                {request.maxPrice?.toLocaleString('en-SA') ?? '—'}
              </span>
            </div>
            {request.notes && <p>{request.notes}</p>}
            <div className="request-actions">
              <button
                className="button"
                onClick={() => onLoadMatches(request.id)}
                disabled={loadingRequestId === request.id}
              >
                {loadingRequestId === request.id ? 'Loading matches…' : 'Refresh matches'}
              </button>
              <button
                className="button secondary"
                onClick={() => onGenerateRecommendations(request.id)}
                disabled={loadingRequestId === request.id}
              >
                {loadingRequestId === request.id ? 'Preparing…' : 'Generate tailored recs'}
              </button>
            </div>
            {requestMatches.length > 0 && (
              <div className="match-list">
                {requestMatches.map((match) => {
                  const listing = match.listingId ? listings.get(match.listingId) : undefined;
                  return (
                    <div key={match.id} className="match-item">
                      <strong>Score {Math.round(match.score)}</strong> ·{' '}
                      {listing
                        ? `${listing.category} in ${listing.districtId ?? '—'} · SAR ${listing.price.toLocaleString('en-SA')}`
                        : match.listingId ?? 'Listing TBD'}
                      {match.message && <div>{match.message}</div>}
                    </div>
                  );
                })}
              </div>
            )}
            {recommendations.length > 0 && (
              <div className="recommendation-list">
                <h3>Tailored recommendations</h3>
                {recommendations.map((recommendation) => {
                  const listing = listings.get(recommendation.listingId);
                  return (
                    <div key={`${request.id}-${recommendation.listingId}`} className="recommendation-card">
                      <strong>
                        {listing ? `${listing.category} · SAR ${listing.price.toLocaleString('en-SA')}` : recommendation.listingId}
                      </strong>
                      <div>Score: {Math.round(recommendation.score)}</div>
                      <div>{recommendation.reason}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default BuyerRequestPanel;
