import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';

import { createAppServices } from './application/services';
import { createDb } from './infrastructure/db';
import {
  DexieAcknowledgementRepository,
  DexieDailyPickRepository,
  DexieFavoriteRepository,
} from './infrastructure/dexieRepositories';
import { bundledQuotes, createQuoteCatalog } from './infrastructure/quoteCatalog';
import { mathRandom, requestPersistentStorage, systemClock } from './infrastructure/system';
import { App } from './ui/App';
import { ServicesProvider } from './ui/services';
import './ui/styles/tokens.css';
import './ui/styles/app.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Missing #root element');
}

const db = createDb();
const services = createAppServices({
  catalog: createQuoteCatalog(bundledQuotes()),
  dailyPicks: new DexieDailyPickRepository(db),
  acknowledgements: new DexieAcknowledgementRepository(db),
  favorites: new DexieFavoriteRepository(db),
  clock: systemClock,
  random: mathRandom,
});
void requestPersistentStorage();
// The service worker caches the whole app, so it also starts without a network.
// A new version takes effect on the next launch: the empty `onNeedReload` stops the
// default of reloading the page as soon as an update is ready.
registerSW({ immediate: true, onNeedReload: () => {} });

createRoot(root).render(
  <StrictMode>
    <ServicesProvider services={services}>
      <App />
    </ServicesProvider>
  </StrictMode>,
);
