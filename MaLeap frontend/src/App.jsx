import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './screens/Dashboard';
import { MyExpenses } from './screens/MyExpenses';
import { BehaviorAnalysis } from './screens/BehaviorAnalysis';
import { Simulation } from './screens/Simulation';
import { Risk } from './screens/Risk';
import { Recommendations } from './screens/Recommendations';
import { Settings } from './screens/Settings';

export default function App() {
  const [activeScreen, setActiveScreen] = useState('dashboard');

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <Dashboard onNavigate={setActiveScreen} />;
      case 'myexpenses':
        return <MyExpenses />;
      case 'analytics':
        return <BehaviorAnalysis />;
      case 'simulation':
        return <Simulation />;
      case 'risk':
        return <Risk />;
      case 'recommendations':
        return <Recommendations />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={setActiveScreen} />;
    }
  };

  return (
    <div className="size-full flex bg-[#1A1F36]">
      <Sidebar activeScreen={activeScreen} onNavigate={setActiveScreen} />

      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <TopBar />

        <main className="flex-1 overflow-y-auto">
          {renderScreen()}
        </main>
      </div>
    </div>
  );
}