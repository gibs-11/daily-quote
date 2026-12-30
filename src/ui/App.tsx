import { HashRouter, Route, Routes } from 'react-router';

import { FavoriteDetailScreen } from './screens/FavoriteDetailScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { TodayScreen } from './screens/TodayScreen';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<TodayScreen />} />
        <Route path="/favorites" element={<FavoritesScreen />} />
        <Route path="/favorites/:quoteId" element={<FavoriteDetailScreen />} />
      </Routes>
    </HashRouter>
  );
}
