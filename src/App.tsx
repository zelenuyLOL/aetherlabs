import { useCallback, useState } from 'react';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { DemoSection } from './components/DemoSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InspectorDock } from './components/InspectorDock';
import { InteractiveLab } from './components/InteractiveLab';
import { MetricsStrip } from './components/MetricsStrip';
import { SpatialCanvas } from './components/SpatialCanvas';
import {
  DEFAULT_SCENE_SETTINGS,
  type SceneSettings,
} from './utils/choreography';

export default function App() {
  const [sceneSettings, setSceneSettings] = useState<SceneSettings>(DEFAULT_SCENE_SETTINGS);
  const [dockOpen, setDockOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const handleUpdateScene = useCallback((patch: Partial<SceneSettings>) => {
    setSceneSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetScene = useCallback(() => {
    setSceneSettings(DEFAULT_SCENE_SETTINGS);
  }, []);

  const handleBookDemo = useCallback(() => {
    const target = document.getElementById('request-demo');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const nameInput = document.getElementById('demo-fullName');
    window.setTimeout(() => nameInput?.focus({ preventScroll: true }), 450);
  }, []);

  const handleExploreDemo = useCallback(() => {
    setDockOpen(true);
    setDockCollapsed(false);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050508] text-[#F8FAFC]">
      {/* Fixed full-viewport interactive 3D background */}
      <SpatialCanvas settings={sceneSettings} />

      {/* Floating glass top navigation */}
      <Header onBookDemo={handleBookDemo} />

      {/* Main layered content */}
      <main className="relative z-10">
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
      </main>

      <Footer />

      {/* Collapsible bottom 3D control dock */}
      <InspectorDock
        open={dockOpen}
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
