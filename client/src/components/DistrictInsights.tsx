import { DistrictInsight } from '../types';

interface Props {
  districts: DistrictInsight[];
}

const DistrictInsights = ({ districts }: Props) => {
  if (districts.length === 0) return <p>No district activity available yet.</p>;

  return (
    <div className="district-grid">
      {districts.map((district) => (
        <div key={district.districtId} className="district-card">
          <strong>{district.districtId}</strong>
          <span>{district.activeListings} active listings</span>
          <span>
            Avg price:{' '}
            {district.averagePrice ? `${district.averagePrice.toLocaleString('en-SA')} SAR` : '—'}
          </span>
        </div>
      ))}
    </div>
  );
};

export default DistrictInsights;
