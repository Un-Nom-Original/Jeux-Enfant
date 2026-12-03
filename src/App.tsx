import { Suspense, useState } from 'react';
import { DictationModal } from './components/DictationModal';
import { AppShell } from './components/Layout/AppShell';
import { RecordsPage } from './components/RecordsPage';
import { GradeProvider } from './context/GradeContext';
import { SoundProvider } from './context/SoundContext';
import { GAMES_REGISTRY } from './games/registry';
import { loadDictationConfig } from './utils/customWords';

export function App() {
  const [activeGameId, setActiveGameId] = useState<string>(GAMES_REGISTRY[0].id);
  const [showRecords, setShowRecords] = useState(false);
  const [isDictationOpen, setIsDictationOpen] = useState(false);
  const [dictationVersion, setDictationVersion] = useState(0);
  const [dictationActive, setDictationActive] = useState(() => loadDictationConfig().enabled);

  const activeGame =
    GAMES_REGISTRY.find((game) => game.id === activeGameId) ?? GAMES_REGISTRY[0];
  const ActiveComponent = activeGame.component;

  const handleSelectGame = (id: string) => {
    setShowRecords(false);
    setActiveGameId(id);
  };

  return (
    <SoundProvider>
      <GradeProvider>
        <AppShell
          games={GAMES_REGISTRY}
          activeGame={activeGame}
          isRecordsActive={showRecords}
          onSelectGame={handleSelectGame}
          onOpenRecords={() => setShowRecords(true)}
          onOpenDictation={() => setIsDictationOpen(true)}
          dictationActive={dictationActive}
        >
          {showRecords ? (
            <RecordsPage
              onOpenDictation={() => setIsDictationOpen(true)}
              onSelectGame={handleSelectGame}
            />
          ) : (
            <Suspense
              fallback={
                <div className="flex flex-col items-center gap-3 py-12 text-amber-900/70">
                  <span className="text-4xl animate-bounce">🎮</span>
                  <p className="font-display text-lg font-bold">Chargement du jeu...</p>
                </div>
              }
            >
              {ActiveComponent ? <ActiveComponent key={`${activeGame.id}-${dictationVersion}`} /> : null}
            </Suspense>
          )}
        </AppShell>

        <DictationModal
          isOpen={isDictationOpen}
          onClose={() => setIsDictationOpen(false)}
          onChanged={() => {
            setDictationActive(loadDictationConfig().enabled);
            setDictationVersion((v) => v + 1);
          }}
        />
      </GradeProvider>
    </SoundProvider>
  );
}

export default App;
