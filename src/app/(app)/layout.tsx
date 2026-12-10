import { CoachProvider } from '@/components/CoachProvider';
import { TabBar } from '@/components/TabBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <CoachProvider>
      <main className="screen">{children}</main>
      <TabBar />
    </CoachProvider>
  );
}
