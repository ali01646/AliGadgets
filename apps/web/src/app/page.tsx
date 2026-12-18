import App from '@/App';
import { getInitialCatalog } from '@/lib/serverApi';

export const dynamic = 'force-dynamic';

export default async function StorefrontPage() {
  const initialCatalog = await getInitialCatalog();
  return <App initialCatalog={initialCatalog} />;
}
