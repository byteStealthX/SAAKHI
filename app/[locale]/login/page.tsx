import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { LoginClient } from './client';

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);
  return <LoginClient locale={locale} dict={dict} />;
}
