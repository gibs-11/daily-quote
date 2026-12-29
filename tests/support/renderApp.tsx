import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { AppDeps } from '../../src/application/ports';
import { createAppServices } from '../../src/application/services';
import { App } from '../../src/ui/App';
import { ServicesProvider } from '../../src/ui/services';
import { makeDeps } from './fakes';

/** Renders the whole app at a route, on in-memory dependencies. */
export function renderApp(overrides: Partial<AppDeps> = {}, route = '/') {
  const deps = makeDeps(overrides);
  window.location.hash = `#${route}`;
  const user = userEvent.setup();

  render(
    <ServicesProvider services={createAppServices(deps)}>
      <App />
    </ServicesProvider>,
  );

  return { deps, user };
}
