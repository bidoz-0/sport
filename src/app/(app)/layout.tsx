import { TabBar } from '@/components/TabBar';
import { requireSession } from '@/lib/server/session';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return (
    <>
      <main className="screen">{children}</main>
      <TabBar />
    </>
  );
}
