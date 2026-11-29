import { normalizeLocale } from '@/lib/i18n/get-dictionary';
import { LandingView } from '@/components/landing/LandingView';

export default async function WelcomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  return <LandingView locale={locale} />;
}
