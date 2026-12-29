import { HashRouter, Route, Routes } from 'react-router';

import { TodayScreen } from './screens/TodayScreen';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<TodayScreen />} />
        {/* Placeholders until the Favorites screens exist. */}
        <Route path="/favorites" element={<main className="screen">Favorites</main>} />
        <Route path="/favorites/:quoteId" element={<main className="screen">Favorite</main>} />
      </Routes>
    </HashRouter>
  );
}
