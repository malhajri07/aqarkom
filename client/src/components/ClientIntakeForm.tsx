import { FormEvent, useState } from 'react';
import { ListingCategory, ListingPurpose, PlatformLanguage } from '../types';
import { useTranslation } from '../i18n';

interface Props {
  onSubmit: (payload: {
    fullName: string;
    phone: string;
    email?: string;
    preferredLanguage: PlatformLanguage;
    purpose: ListingPurpose;
    category: ListingCategory;
    budgetMin?: number;
    budgetMax?: number;
    preferredDistricts: string[];
    notes?: string;
  }) => Promise<void>;
  submitting: boolean;
}

const languageOptions: PlatformLanguage[] = ['ar', 'en'];
const purposeOptions: ListingPurpose[] = ['SALE', 'RENT'];
const categoryOptions: ListingCategory[] = ['APARTMENT', 'VILLA', 'LAND', 'OFFICE', 'RETAIL', 'WAREHOUSE', 'FARM', 'CHALET', 'OTHER'];

/**
 * Intake form component that mirrors concierge scripts when capturing a new buyer or tenant brief.
 */
const ClientIntakeForm = ({ onSubmit, submitting }: Props) => {
  const { t } = useTranslation();
  const [formState, setFormState] = useState({
    fullName: '',
    phone: '',
    email: '',
    preferredLanguage: 'ar' as PlatformLanguage,
    purpose: 'SALE' as ListingPurpose,
    category: 'APARTMENT' as ListingCategory,
    budgetMin: '',
    budgetMax: '',
    preferredDistricts: '',
    notes: '',
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const preferredDistricts = formState.preferredDistricts
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean);
    await onSubmit({
      fullName: formState.fullName,
      phone: formState.phone,
      email: formState.email || undefined,
      preferredLanguage: formState.preferredLanguage,
      purpose: formState.purpose,
      category: formState.category,
      budgetMin: formState.budgetMin ? Number(formState.budgetMin) : undefined,
      budgetMax: formState.budgetMax ? Number(formState.budgetMax) : undefined,
      preferredDistricts,
      notes: formState.notes || undefined,
    });
    setFormState((prev) => ({ ...prev, fullName: '', phone: '', email: '', budgetMin: '', budgetMax: '', preferredDistricts: '', notes: '' }));
  };

  return (
    <form className="client-intake-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          {t('form.fullName')}
          <input
            value={formState.fullName}
            onChange={(event) => setFormState((prev) => ({ ...prev, fullName: event.target.value }))}
            required
          />
        </label>
        <label>
          {t('form.phone')}
          <input
            value={formState.phone}
            onChange={(event) => setFormState((prev) => ({ ...prev, phone: event.target.value }))}
            required
          />
        </label>
        <label>
          {t('form.email')}
          <input
            type="email"
            value={formState.email}
            onChange={(event) => setFormState((prev) => ({ ...prev, email: event.target.value }))}
          />
        </label>
        <label>
          {t('form.language')}
          <select
            value={formState.preferredLanguage}
            onChange={(event) => setFormState((prev) => ({ ...prev, preferredLanguage: event.target.value as PlatformLanguage }))}
          >
            {languageOptions.map((option) => (
              <option key={option} value={option}>
                {option.toUpperCase()}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('form.purpose')}
          <select
            value={formState.purpose}
            onChange={(event) => setFormState((prev) => ({ ...prev, purpose: event.target.value as ListingPurpose }))}
          >
            {purposeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('form.category')}
          <select
            value={formState.category}
            onChange={(event) => setFormState((prev) => ({ ...prev, category: event.target.value as ListingCategory }))}
          >
            {categoryOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('form.budgetMin')}
          <input
            type="number"
            min={0}
            value={formState.budgetMin}
            onChange={(event) => setFormState((prev) => ({ ...prev, budgetMin: event.target.value }))}
          />
        </label>
        <label>
          {t('form.budgetMax')}
          <input
            type="number"
            min={0}
            value={formState.budgetMax}
            onChange={(event) => setFormState((prev) => ({ ...prev, budgetMax: event.target.value }))}
          />
        </label>
        <label className="full-width">
          {t('form.districts')}
          <input
            value={formState.preferredDistricts}
            onChange={(event) => setFormState((prev) => ({ ...prev, preferredDistricts: event.target.value }))}
            placeholder="riyadh-olaya, jeddah-alshati"
          />
        </label>
        <label className="full-width">
          {t('form.notes')}
          <textarea
            value={formState.notes}
            onChange={(event) => setFormState((prev) => ({ ...prev, notes: event.target.value }))}
            rows={3}
          />
        </label>
      </div>
      <div className="form-footer">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? '...' : t('pipeline.submit')}
        </button>
      </div>
    </form>
  );
};

export default ClientIntakeForm;
