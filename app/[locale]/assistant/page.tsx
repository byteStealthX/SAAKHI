import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { AssistantClient } from './client';

export default async function AssistantPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  return <AssistantClient locale={locale} dict={dict} />;
}
