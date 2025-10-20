import { useEffect, useState } from 'react';
import { ListingCategory, ListingFilters, ListingPurpose, ListingStatus } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  value: ListingFilters;
  loading?: boolean;
  onChange: (filters: ListingFilters) => void;
}

const purposes: Array<ListingPurpose | 'ANY'> = ['ANY', 'SALE', 'RENT'];
const categories: Array<ListingCategory | 'ANY'> = ['ANY', 'APARTMENT', 'VILLA', 'LAND', 'OFFICE', 'RETAIL', 'WAREHOUSE', 'FARM', 'CHALET', 'OTHER'];
const statuses: ListingStatus[] = ['ACTIVE', 'DRAFT', 'UNPUBLISHED'];

const ListingFiltersForm = ({ value, onChange, loading }: Props) => {
  const { t, language } = useTranslation();
  const [localFilters, setLocalFilters] = useState<ListingFilters>(value);
  const [districtInput, setDistrictInput] = useState<string>(value.districts?.join(', ') ?? '');
  const anyLabel = language === 'ar' ? 'الكل' : 'Any';

  useEffect(() => {
    setLocalFilters(value);
    setDistrictInput(value.districts?.join(', ') ?? '');
  }, [value]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const districts = districtInput
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean);
    onChange({ ...localFilters, districts });
  };

  const handleReset = () => {
    const defaults: ListingFilters = { status: 'ACTIVE' };
    setLocalFilters(defaults);
    setDistrictInput('');
    onChange(defaults);
  };

  return (
    <form className="filters-form" onSubmit={handleSubmit}>
      <label>
        {t('filters.purpose')}
        <select
          value={localFilters.purpose ?? 'ANY'}
          onChange={(event) => setLocalFilters((prev) => ({ ...prev, purpose: event.target.value as ListingPurpose | 'ANY' }))}
        >
          {purposes.map((purpose) => (
            <option key={purpose} value={purpose}>
              {purpose === 'ANY' ? anyLabel : purpose}
            </option>
          ))}
        </select>
      </label>

      <label>
        {t('filters.category')}
        <select
          value={localFilters.category ?? 'ANY'}
          onChange={(event) => setLocalFilters((prev) => ({ ...prev, category: event.target.value as ListingCategory | 'ANY' }))}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category === 'ANY' ? anyLabel : category.charAt(0) + category.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </label>

      <label>
        {t('filters.status')}
        <select
          value={localFilters.status ?? 'ACTIVE'}
          onChange={(event) => setLocalFilters((prev) => ({ ...prev, status: event.target.value as ListingStatus }))}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </label>

      <label>
        {t('filters.minPrice')}
        <input
          type="number"
          min={0}
          value={localFilters.minPrice ?? ''}
          onChange={(event) =>
            setLocalFilters((prev) => ({
              ...prev,
              minPrice: event.target.value ? Number(event.target.value) : undefined,
            }))
          }
        />
      </label>

      <label>
        {t('filters.maxPrice')}
        <input
          type="number"
          min={0}
          value={localFilters.maxPrice ?? ''}
          onChange={(event) =>
            setLocalFilters((prev) => ({
              ...prev,
              maxPrice: event.target.value ? Number(event.target.value) : undefined,
            }))
          }
        />
      </label>

      <label>
        {t('filters.beds')}
        <input
          type="number"
          min={0}
          value={localFilters.beds ?? ''}
          onChange={(event) =>
            setLocalFilters((prev) => ({
              ...prev,
              beds: event.target.value ? Number(event.target.value) : undefined,
            }))
          }
        />
      </label>

      <label>
        {t('filters.districts')}
        <input value={districtInput} onChange={(event) => setDistrictInput(event.target.value)} placeholder="riyadh-olaya, riyadh-sulaimaniyah" />
      </label>

      <div className="form-footer">
        <button type="submit" className="button" disabled={loading}>
          {t('filters.apply')}
        </button>
        <button type="button" className="button secondary" onClick={handleReset} disabled={loading}>
          {t('filters.reset')}
        </button>
      </div>
    </form>
  );
};

export default ListingFiltersForm;
