import React from 'react';
import { HostDashboardView } from './components/host/HostDashboardView';
import { AppHeader } from './components/layout/AppHeader';
import { MobileNav } from './components/layout/MobileNav';
import { DiscoveryView } from './components/student/DiscoveryView';
import { EventDetailModal } from './components/student/EventDetailModal';
import { MyRsvpsView } from './components/student/MyRsvpsView';
import { Toast } from './components/ui/Toast';
import { CampusGuideProvider, useCampusGuide } from './state/CampusGuideContext';

const CampusGuideShell: React.FC = () => {
  const { role, studentTab } = useCampusGuide();

  return (
    <div className="app-shell">
      <AppHeader />

      <main className="app-main">
        {role === 'host' ? (
          <HostDashboardView />
        ) : studentTab === 'rsvps' ? (
          <MyRsvpsView />
        ) : (
          <DiscoveryView />
        )}
      </main>

      <MobileNav />
      <EventDetailModal />
      <Toast />
    </div>
  );
};

export function App() {
  return (
    <CampusGuideProvider>
      <CampusGuideShell />
    </CampusGuideProvider>
  );
}

export default App;
