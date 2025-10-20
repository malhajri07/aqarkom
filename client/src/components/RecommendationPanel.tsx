import { Recommendation, Listing } from '../types';

interface Props {
  recommendations: Recommendation[];
  listings: Map<string, Listing>;
  title?: string;
}

const RecommendationPanel = ({ recommendations, listings, title = 'Top recommendations' }: Props) => {
  if (!recommendations.length) {
    return <p>No recommendations yet. Generate matches from buyer requests to populate this panel.</p>;
  }

  return (
    <div className="recommendation-list">
      <h3>{title}</h3>
      {recommendations.map((recommendation) => {
        const listing = listings.get(recommendation.listingId);
        return (
          <div key={`${recommendation.listingId}-${recommendation.score}`} className="recommendation-card">
            <strong>{listing ? `${listing.category} in ${listing.districtId ?? '—'}` : recommendation.listingId}</strong>
            <div>Score: {Math.round(recommendation.score)}</div>
            <div>{recommendation.reason}</div>
            {listing && <div>SAR {listing.price.toLocaleString('en-SA')}</div>}
          </div>
        );
      })}
    </div>
  );
};

export default RecommendationPanel;
