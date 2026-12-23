'use client';
import { AppShell } from './AppShell';
import { Course, LessonView, Missing } from './Course';
import { EpisodeView } from './Episode';
import { Home } from './Home';
import { Practice, ResultView } from './Practice';
import { Progress, Settings } from './Progress';
import { Review } from './Review';
import { AppProvider, useApp } from './store';
import { Write } from './Write';

function Router() {
  const { route } = useApp();
  switch (route.page) {
    case 'inicio': return <Home />;
    case 'curso': return <Course />;
    case 'leccion': return <LessonView />;
    case 'practica': return <Practice />;
    case 'resultado': return <ResultView />;
    case 'repasar': return <Review />;
    case 'escribir': return <Write />;
    case 'progreso': return <Progress />;
    case 'episodio': return <EpisodeView />;
    case 'ajustes': return <Settings />;
    default: return <Missing />;
  }
}

export function MugiApp() {
  return (
    <AppProvider>
      <AppShell><Router /></AppShell>
    </AppProvider>
  );
}
