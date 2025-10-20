import { createContext, useContext, useMemo, useState, ReactNode } from 'react';
import { PlatformLanguage } from './types';

/**
 * Translation keys enumerated for the agent workspace. Adding keys here ensures type safety across the UI.
 */
export type TranslationKey =
  | 'app.title'
  | 'app.subtitle'
  | 'nav.overview'
  | 'nav.pipeline'
  | 'nav.campaigns'
  | 'nav.analytics'
  | 'language.ar'
  | 'language.en'
  | 'overview.listings'
  | 'overview.recommendations'
  | 'overview.licenses'
  | 'overview.requests'
  | 'overview.districts'
  | 'pipeline.title'
  | 'pipeline.intakeHeading'
  | 'pipeline.timelineHeading'
  | 'pipeline.noClients'
  | 'pipeline.submit'
  | 'campaigns.title'
  | 'campaigns.activeSummary'
  | 'campaigns.plannedSummary'
  | 'campaigns.budgetSummary'
  | 'analytics.title'
  | 'analytics.engagementUpcoming'
  | 'analytics.engagementCompleted'
  | 'form.fullName'
  | 'form.phone'
  | 'form.email'
  | 'form.language'
  | 'form.purpose'
  | 'form.category'
  | 'form.budgetMin'
  | 'form.budgetMax'
  | 'form.districts'
  | 'form.notes'
  | 'form.scheduleLabel'
  | 'form.scheduleChannel'
  | 'form.scheduleSummary'
  | 'form.scheduleAction'
  | 'table.language'
  | 'table.status'
  | 'table.lastContact'
  | 'table.preferred'
  | 'table.budget'
  | 'table.objective'
  | 'table.channel'
  | 'table.timeline'
  | 'summary.pipelineTotal'
  | 'summary.pipelineStage'
  | 'summary.campaignActive'
  | 'summary.campaignPlanned'
  | 'summary.campaignBudget'
  | 'summary.medianPrice'
  | 'summary.averagePrice'
  | 'campaigns.leads'
  | 'filters.purpose'
  | 'filters.category'
  | 'filters.status'
  | 'filters.minPrice'
  | 'filters.maxPrice'
  | 'filters.beds'
  | 'filters.districts'
  | 'filters.apply'
  | 'filters.reset';

/**
 * Static dictionary containing English and Arabic copy used across the workspace.
 */
const dictionary: Record<PlatformLanguage, Record<TranslationKey, string>> = {
  en: {
    'app.title': 'Aqarkom Agent Command Center',
    'app.subtitle':
      'Operate your Saudi marketplace pipeline with bilingual client experiences, real-time insights, and concierge-grade follow-up.',
    'nav.overview': 'Overview',
    'nav.pipeline': 'Client Pipeline',
    'nav.campaigns': 'Campaigns',
    'nav.analytics': 'Analytics',
    'language.ar': 'العربية',
    'language.en': 'English',
    'overview.listings': 'Listings Intelligence',
    'overview.recommendations': 'Recommendation Spotlight',
    'overview.licenses': 'License Watch',
    'overview.requests': 'Buyer Request Command Center',
    'overview.districts': 'District insights',
    'pipeline.title': 'Client Concierge Pipeline',
    'pipeline.intakeHeading': 'Capture a new client brief',
    'pipeline.timelineHeading': 'Upcoming engagements',
    'pipeline.noClients': 'No client briefs yet — capture one to kick-start your pipeline.',
    'pipeline.submit': 'Save client brief',
    'campaigns.title': 'Growth campaigns',
    'campaigns.activeSummary': 'Active campaigns',
    'campaigns.plannedSummary': 'Planned launches',
    'campaigns.budgetSummary': 'Total allocated budget (SAR)',
    'analytics.title': 'Engagement analytics',
    'analytics.engagementUpcoming': 'Upcoming engagements',
    'analytics.engagementCompleted': 'Completed in last 7 days',
    'form.fullName': 'Full name',
    'form.phone': 'Phone number',
    'form.email': 'Email (optional)',
    'form.language': 'Preferred language',
    'form.purpose': 'Purpose',
    'form.category': 'Category',
    'form.budgetMin': 'Budget minimum (SAR)',
    'form.budgetMax': 'Budget maximum (SAR)',
    'form.districts': 'Preferred districts (comma separated)',
    'form.notes': 'Notes',
    'form.scheduleLabel': 'Book a follow-up',
    'form.scheduleChannel': 'Channel',
    'form.scheduleSummary': 'Summary',
    'form.scheduleAction': 'Schedule engagement',
    'table.language': 'Language',
    'table.status': 'Status',
    'table.lastContact': 'Last contact',
    'table.preferred': 'Preferred districts',
    'table.budget': 'Budget range',
    'table.objective': 'Objective',
    'table.channel': 'Channel',
    'table.timeline': 'Scheduled for',
    'summary.pipelineTotal': 'Clients in pipeline',
    'summary.pipelineStage': 'Stage breakdown',
    'summary.campaignActive': 'Active campaigns',
    'summary.campaignPlanned': 'Planned campaigns',
    'summary.campaignBudget': 'Campaign budget (SAR)',
    'summary.medianPrice': 'Median price (active)',
    'summary.averagePrice': 'Average price (active)',
    'campaigns.leads': 'Leads generated',
    'filters.purpose': 'Purpose',
    'filters.category': 'Category',
    'filters.status': 'Status',
    'filters.minPrice': 'Minimum price (SAR)',
    'filters.maxPrice': 'Maximum price (SAR)',
    'filters.beds': 'Bedrooms (min)',
    'filters.districts': 'District codes',
    'filters.apply': 'Apply filters',
    'filters.reset': 'Reset',
  },
  ar: {
    'app.title': 'مركز تحكم الوكلاء - عقاركم',
    'app.subtitle':
      'أدر دورة عملك في سوق العقار السعودي مع تجربة عملاء ثنائية اللغة ورؤى لحظية ومتابعة احترافية.',
    'nav.overview': 'نظرة عامة',
    'nav.pipeline': 'قناة العملاء',
    'nav.campaigns': 'الحملات التسويقية',
    'nav.analytics': 'التحليلات',
    'language.ar': 'العربية',
    'language.en': 'English',
    'overview.listings': 'تحليلات العروض',
    'overview.recommendations': 'ترشيحات مميزة',
    'overview.licenses': 'مراقبة التراخيص',
    'overview.requests': 'مركز طلبات المشترين',
    'overview.districts': 'تحليلات الأحياء',
    'pipeline.title': 'قناة خدمة العملاء',
    'pipeline.intakeHeading': 'تسجيل طلب عميل جديد',
    'pipeline.timelineHeading': 'التزامات المتابعة القادمة',
    'pipeline.noClients': 'لا توجد طلبات حتى الآن — أضف طلبًا لبدء القناة.',
    'pipeline.submit': 'حفظ الطلب',
    'campaigns.title': 'الحملات التسويقية',
    'campaigns.activeSummary': 'حملات نشطة',
    'campaigns.plannedSummary': 'إطلاقات مجدولة',
    'campaigns.budgetSummary': 'إجمالي الميزانية (ر.س)',
    'analytics.title': 'تحليلات المتابعة',
    'analytics.engagementUpcoming': 'متابعات قادمة',
    'analytics.engagementCompleted': 'المكتملة خلال ٧ أيام',
    'form.fullName': 'الاسم الكامل',
    'form.phone': 'رقم الجوال',
    'form.email': 'البريد الإلكتروني (اختياري)',
    'form.language': 'اللغة المفضلة',
    'form.purpose': 'الهدف',
    'form.category': 'الفئة',
    'form.budgetMin': 'الحد الأدنى للميزانية (ر.س)',
    'form.budgetMax': 'الحد الأعلى للميزانية (ر.س)',
    'form.districts': 'الأحياء المفضلة (افصل بفاصلة)',
    'form.notes': 'ملاحظات',
    'form.scheduleLabel': 'حجز متابعة',
    'form.scheduleChannel': 'القناة',
    'form.scheduleSummary': 'وصف المتابعة',
    'form.scheduleAction': 'تأكيد المتابعة',
    'table.language': 'اللغة',
    'table.status': 'الحالة',
    'table.lastContact': 'آخر تواصل',
    'table.preferred': 'الأحياء المفضلة',
    'table.budget': 'نطاق الميزانية',
    'table.objective': 'الهدف',
    'table.channel': 'القناة',
    'table.timeline': 'التوقيت',
    'summary.pipelineTotal': 'عدد العملاء',
    'summary.pipelineStage': 'توزيع المراحل',
    'summary.campaignActive': 'حملات نشطة',
    'summary.campaignPlanned': 'حملات مخطط لها',
    'summary.campaignBudget': 'ميزانية الحملات (ر.س)',
    'summary.medianPrice': 'السعر الوسيط (عقارات نشطة)',
    'summary.averagePrice': 'متوسط السعر (عقارات نشطة)',
    'campaigns.leads': 'العملاء المحتملون',
    'filters.purpose': 'الهدف',
    'filters.category': 'الفئة',
    'filters.status': 'الحالة',
    'filters.minPrice': 'أدنى سعر (ر.س)',
    'filters.maxPrice': 'أعلى سعر (ر.س)',
    'filters.beds': 'عدد الغرف (حد أدنى)',
    'filters.districts': 'رموز الأحياء',
    'filters.apply': 'تطبيق المرشحات',
    'filters.reset': 'إعادة التعيين',
  },
};

interface TranslationContextValue {
  language: PlatformLanguage;
  setLanguage: (language: PlatformLanguage) => void;
  t: (key: TranslationKey) => string;
}

const TranslationContext = createContext<TranslationContextValue | undefined>(undefined);

/**
 * Provider component exposing a translation helper and the active language to descendant components.
 */
export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<PlatformLanguage>('ar');

  const value = useMemo<TranslationContextValue>(() => {
    return {
      language,
      setLanguage,
      t: (key: TranslationKey) => dictionary[language][key] ?? key,
    };
  }, [language]);

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
};

/**
 * Hook returning translation helpers. Throws when used outside of the provider to surface setup issues quickly.
 */
export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};
