import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import ListingFilters from './components/ListingFilters';
import ListingCard from './components/ListingCard';
import SummaryTiles from './components/SummaryTiles';
import RecommendationPanel from './components/RecommendationPanel';
import BuyerRequestPanel from './components/BuyerRequestPanel';
import ExpiringLicenseList from './components/ExpiringLicenseList';
import DistrictInsights from './components/DistrictInsights';
import LanguageSwitcher from './components/LanguageSwitcher';
import AgentSidebar from './components/AgentSidebar';
import ClientIntakeForm from './components/ClientIntakeForm';
import ClientPipelineBoard from './components/ClientPipelineBoard';
import EngagementTimeline from './components/EngagementTimeline';
import CampaignBoard from './components/CampaignBoard';
import {
  fetchAdLicenses,
  fetchBuyerRequests,
  fetchClientProfiles,
  fetchListings,
  fetchMarketplaceSummary,
  fetchMatchesForRequest,
  fetchRecommendations,
  requestRecommendationsForRequest,
  createClientProfile,
  fetchAgentEngagements,
  scheduleAgentEngagement,
  fetchCampaigns,
} from './api';
import {
  AdLicense,
  AgentEngagement,
  BuyerRequest,
  ClientProfile,
  Listing,
  ListingFilters as ListingFiltersType,
  MarketplaceSummary,
  MarketingCampaign,
  Recommendation,
  RequestMatch,
} from './types';
import { useTranslation } from './i18n';

const App = () => {
  const { language, t } = useTranslation();
  const [activeSection, setActiveSection] = useState<'overview' | 'pipeline' | 'campaigns' | 'analytics'>('overview');
  const [filters, setFilters] = useState<ListingFiltersType>({ status: 'ACTIVE' });
  const [listings, setListings] = useState<Listing[]>([]);
  const [licenses, setLicenses] = useState<AdLicense[]>([]);
  const [buyerRequests, setBuyerRequests] = useState<BuyerRequest[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [summary, setSummary] = useState<MarketplaceSummary | null>(null);
  const [matchesByRequest, setMatchesByRequest] = useState<Record<string, RequestMatch[]>>({});
  const [requestRecommendations, setRequestRecommendations] = useState<Record<string, Recommendation[]>>({});
  const [clientProfiles, setClientProfiles] = useState<ClientProfile[]>([]);
  const [engagements, setEngagements] = useState<AgentEngagement[]>([]);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingRequestId, setLoadingRequestId] = useState<string | null>(null);
  const [intakeSubmitting, setIntakeSubmitting] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const licenseById = useMemo(() => new Map(licenses.map((license) => [license.id, license])), [licenses]);
  const listingDictionary = useMemo(() => {
    const dictionary = new Map<string, Listing>();
    summary?.recentListings.forEach((listing) => dictionary.set(listing.id, listing));
    listings.forEach((listing) => dictionary.set(listing.id, listing));
    return dictionary;
  }, [summary, listings]);

  const loadListings = useCallback(async (appliedFilters: ListingFiltersType) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchListings(appliedFilters);
      setListings(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadConsole = useCallback(async () => {
    try {
      const [nextSummary, nextRecommendations, nextLicenses, nextCampaigns] = await Promise.all([
        fetchMarketplaceSummary(),
        fetchRecommendations(),
        fetchAdLicenses(),
        fetchCampaigns(),
      ]);
      setSummary(nextSummary);
      setRecommendations(nextRecommendations);
      setLicenses(nextLicenses);
      setCampaigns(nextCampaigns);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  const loadRequests = useCallback(async () => {
    try {
      const data = await fetchBuyerRequests();
      setBuyerRequests(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  const loadPipeline = useCallback(async () => {
    try {
      const [profiles, timeline] = await Promise.all([fetchClientProfiles(), fetchAgentEngagements()]);
      setClientProfiles(profiles);
      setEngagements(timeline);
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    void loadConsole();
    void loadRequests();
    void loadPipeline();
  }, [loadConsole, loadRequests, loadPipeline]);

  useEffect(() => {
    void loadListings(filters);
  }, [filters, loadListings]);

  const handleFiltersChange = (nextFilters: ListingFiltersType) => {
    setFilters(nextFilters);
  };

  const handleLoadMatches = async (requestId: string) => {
    setLoadingRequestId(requestId);
    setError(null);
    try {
      const data = await fetchMatchesForRequest(requestId);
      setMatchesByRequest((prev) => ({ ...prev, [requestId]: data }));
      await loadConsole();
      await loadRequests();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingRequestId(null);
    }
  };

  const handleGenerateRecommendations = async (requestId: string) => {
    setLoadingRequestId(requestId);
    setError(null);
    try {
      const data = await requestRecommendationsForRequest(requestId);
      setRequestRecommendations((prev) => ({ ...prev, [requestId]: data }));
      await loadConsole();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingRequestId(null);
    }
  };

  const handleCreateClientProfile = async (
    payload: Parameters<typeof createClientProfile>[0],
  ) => {
    setIntakeSubmitting(true);
    setError(null);
    try {
      await createClientProfile(payload);
      await loadPipeline();
      await loadConsole();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIntakeSubmitting(false);
    }
  };

  const handleScheduleEngagement = async (
    payload: { clientId: string; channel: AgentEngagement['channel']; summary: string; scheduledFor: string },
  ) => {
    setScheduling(true);
    setError(null);
    try {
      await scheduleAgentEngagement({
        clientId: payload.clientId,
        agentId: 'agent-001',
        channel: payload.channel,
        summary: payload.summary,
        scheduledFor: payload.scheduledFor,
      });
      await loadPipeline();
      await loadConsole();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setScheduling(false);
    }
  };

  const isRtl = language === 'ar';

  return (
    <div className={`app-layout ${isRtl ? 'rtl' : ''}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <AgentSidebar activeSection={activeSection} summary={summary} onSelect={setActiveSection} />
      <main className="app-main">
        <header className="app-header">
          <div>
            <h1>{t('app.title')}</h1>
            <p>{t('app.subtitle')}</p>
          </div>
          <LanguageSwitcher />
        </header>

        {error && <div className="error-banner">{error}</div>}

        {activeSection === 'overview' && (
          <>
            <SummaryTiles summary={summary} />

            <section className="section-card">
              <h2>{t('overview.listings')}</h2>
              <ListingFilters value={filters} onChange={handleFiltersChange} loading={loading} />
              {loading ? (
                <p>{language === 'ar' ? 'جاري تحميل العقارات...' : 'Loading listings…'}</p>
              ) : listings.length === 0 ? (
                <p>{language === 'ar' ? 'لا توجد عقارات مطابقة' : 'No listings match the current filters.'}</p>
              ) : (
                <div className="listing-grid">
                  {listings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      license={listing.adLicenseId ? licenseById.get(listing.adLicenseId) : undefined}
                    />
                  ))}
                </div>
              )}
            </section>

            <div className="grid-two-column" style={{ marginTop: '2rem' }}>
              <div className="section-card">
                <h2>{t('overview.recommendations')}</h2>
                <RecommendationPanel recommendations={recommendations.slice(0, 6)} listings={listingDictionary} />
              </div>
              <div className="section-card">
                <h2>{t('overview.licenses')}</h2>
                <ExpiringLicenseList
                  licenses={summary?.expiringLicenses ?? []}
                  title={language === 'ar' ? 'تنتهي خلال ٦٠ يوم' : 'Expiring within 60 days'}
                  emptyMessage={language === 'ar' ? 'لا توجد تراخيص شارفت على الانتهاء.' : 'No licenses expiring in the next 60 days.'}
                />
                <ExpiringLicenseList
                  licenses={summary?.expiredLicenses ?? []}
                  title={language === 'ar' ? 'تراخيص منتهية' : 'Expired licenses'}
                  emptyMessage={
                    language === 'ar'
                      ? 'جميع الإعلانات النشطة مرخصة ضمن الفترة النظامية.'
                      : 'All active listings are licensed within the valid window.'
                  }
                />
              </div>
            </div>

            <div className="grid-two-column" style={{ marginTop: '2rem' }}>
              <div className="section-card">
                <h2>{t('overview.requests')}</h2>
                <BuyerRequestPanel
                  requests={buyerRequests}
                  matches={matchesByRequest}
                  requestRecommendations={requestRecommendations}
                  listings={listingDictionary}
                  loadingRequestId={loadingRequestId}
                  onLoadMatches={handleLoadMatches}
                  onGenerateRecommendations={handleGenerateRecommendations}
                />
              </div>
              <div className="section-card">
                <h2>{t('overview.districts')}</h2>
                <DistrictInsights districts={summary?.topDistricts ?? []} />
              </div>
            </div>
          </>
        )}

        {activeSection === 'pipeline' && (
          <section className="section-card">
            <h2>{t('pipeline.title')}</h2>
            <h3>{t('pipeline.intakeHeading')}</h3>
            <ClientIntakeForm onSubmit={handleCreateClientProfile} submitting={intakeSubmitting} />
            <h3>{t('pipeline.timelineHeading')}</h3>
            <EngagementTimeline
              engagements={engagements}
              clients={clientProfiles}
              onSchedule={handleScheduleEngagement}
              scheduling={scheduling}
            />
            <ClientPipelineBoard clients={clientProfiles} />
          </section>
        )}

        {activeSection === 'campaigns' && (
          <section className="section-card">
            <h2>{t('campaigns.title')}</h2>
            <CampaignBoard campaigns={campaigns} />
          </section>
        )}

        {activeSection === 'analytics' && (
          <div className="grid-two-column">
            <div className="section-card">
              <h2>{t('analytics.title')}</h2>
              <p>
                {`${t('analytics.engagementCompleted')}: ${summary ? summary.engagementPulse.completedThisWeek : 0}`}
              </p>
              <p>
                {`${t('analytics.engagementUpcoming')}: ${summary ? summary.engagementPulse.upcoming : 0}`}
              </p>
            </div>
            <div className="section-card">
              <h2>{t('overview.recommendations')}</h2>
              <RecommendationPanel recommendations={summary?.recommendations ?? []} listings={listingDictionary} />
            </div>
            <div className="section-card full-width">
              <h2>{t('overview.districts')}</h2>
              <DistrictInsights districts={summary?.topDistricts ?? []} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
