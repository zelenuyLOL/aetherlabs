import { useCallback, useEffect, useState } from 'react';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { DemoSection } from './components/DemoSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InspectorDock } from './components/InspectorDock';
import { InteractiveLab } from './components/InteractiveLab';
import { MetricsStrip } from './components/MetricsStrip';
import { NotFoundPage } from './components/NotFoundPage';
import { SpatialCanvas } from './components/SpatialCanvas';
import {
  DEFAULT_SCENE_SETTINGS,
  type SceneSettings,
} from './utils/choreography';
import { buildHomeUrl, resolveRoute } from './utils/router';

const APP_BASE = import.meta.env.BASE_URL || '/';

function getCurrentRoute() {
  if (typeof window === 'undefined') {
    return { isNotFound: false, missingPath: '' };
  }
  return resolveRoute(
    window.location.pathname,
    window.location.hash,
    window.location.protocol,
    APP_BASE,
  );
}

export default function App() {
  const [sceneSettings, setSceneSettings] = useState<SceneSettings>(DEFAULT_SCENE_SETTINGS);
  const [dockOpen, setDockOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [route, setRoute] = useState(getCurrentRoute);

  useEffect(() => {
    const syncRoute = () => setRoute(getCurrentRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const resetUrlToHome = useCallback((sectionHash?: string) => {
    const protocol = window.location.protocol;
    if (protocol === 'http:' || protocol === 'https:') {
      const nextUrl = buildHomeUrl(APP_BASE, sectionHash);
      window.history.pushState(null, '', nextUrl);
    } else {
      window.location.hash = sectionHash || '#top';
    }
    setRoute({ isNotFound: false, missingPath: '' });
  }, []);

  const handleGoHome = useCallback(() => {
    resetUrlToHome();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [resetUrlToHome]);

  const handleNavigateSection = useCallback(
    (hash: string) => {
      const id = hash.replace(/^#/, '');
      if (route.isNotFound) {
        resetUrlToHome(hash);
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
        return;
      }
      if (window.location.hash !== hash) {
        window.history.pushState(null, '', hash);
      }
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [route.isNotFound, resetUrlToHome],
  );

  const handleUpdateScene = useCallback((patch: Partial<SceneSettings>) => {
    setSceneSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetScene = useCallback(() => {
    setSceneSettings(DEFAULT_SCENE_SETTINGS);
  }, []);

  const handleBookDemo = useCallback(() => {
    handleNavigateSection('#request-demo');
    window.setTimeout(() => {
      document.getElementById('demo-fullName')?.focus({ preventScroll: true });
    }, 450);
  }, [handleNavigateSection]);

  const handleExploreDemo = useCallback(() => {
    setDockOpen(true);
    setDockCollapsed(false);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050508] text-[#F8FAFC] flex flex-col">
      {/* Fixed full-viewport interactive 3D background */}
      <SpatialCanvas settings={sceneSettings} />

      {/* Floating glass top navigation */}
      <Header
        onGoHome={handleGoHome}
        onNavigateSection={handleNavigateSection}
        onBookDemo={handleBookDemo}
      />

      {/* Main layered content or custom 404 route */}
      <main className="relative z-10 flex-1">
        {route.isNotFound ? (
          <NotFoundPage
            accent={sceneSettings.accent}
            missingPath={route.missingPath}
            onGoHome={handleGoHome}
            onBookDemo={handleBookDemo}
          />
        ) : (
          <>
            <HeroSection
              accent={sceneSettings.accent}
              hideScrollCue={dockOpen}
              onBookDemo={handleBookDemo}
              onExploreDemo={handleExploreDemo}
            />
            <MetricsStrip />
            <CapabilitiesBento accent={sceneSettings.accent} />
            <InteractiveLab
              settings={sceneSettings}
              onUpdate={handleUpdateScene}
              onReset={handleResetScene}
            />
            <DemoSection />
          </>
        )}
      </main>

      <Footer onGoHome={handleGoHome} onNavigateSection={handleNavigateSection} />

      {/* Collapsible bottom 3D control dock */}
      <InspectorDock
        open={dockOpen && !route.isNotFound}
        collapsed={dockCollapsed}
        settings={sceneSettings}
        onUpdate={handleUpdateScene}
        onReset={handleResetScene}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
        onClose={() => setDockOpen(false)}
      />
    </div>
  );
}
