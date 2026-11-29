import { getDictionary, normalizeLocale } from '@/lib/i18n/get-dictionary';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { ServiceWorkerRegistrar } from '@/components/layout/ServiceWorkerRegistrar';

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col min-h-screen">
      <Header locale={locale} dict={dict} />
      <main className="flex-1 pt-14 pb-nav">
        {children}
      </main>
      <BottomNav locale={locale} dict={dict} />
      <ServiceWorkerRegistrar />
    </div>
  );
}
