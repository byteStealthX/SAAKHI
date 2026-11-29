import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { getProviders } from '@/lib/data';
import { getLocalizedText } from '@/lib/utils';
import type { Provider } from '@/lib/types';
import { CareClientPage } from './client';

export default async function CarePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const [{ locale: rawLocale }, sp] = await Promise.all([params, searchParams]);
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);

  const { district, type, q, free } = sp;
  const providers = await getProviders({
    district: district || undefined,
    type: type || undefined,
    q: q || undefined,
    free: free === 'true',
  });

  return (
    <CareClientPage
      providers={providers}
      locale={locale}
      dict={dict}
      initialDistrict={district || ''}
      initialType={type || ''}
      initialQ={q || ''}
      initialFree={free === 'true'}
    />
  );
}
