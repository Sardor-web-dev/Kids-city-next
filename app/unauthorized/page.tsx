import { getTranslations } from 'next-intl/server';
import StatusPage from '@/components/store/StatusPage';

export default async function UnauthorizedPage() {
  const t = await getTranslations('Store');
  return <StatusPage big="403" title={t('noAccessTitle')} text={t('noAccessText')} />;
}
