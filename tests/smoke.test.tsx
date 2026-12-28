import { render, screen } from '@testing-library/react';

describe('test setup', () => {
  it('provides IndexedDB', () => {
    expect(typeof indexedDB.open).toBe('function');
  });

  it('renders React into a DOM that jest-dom can assert on', () => {
    render(<p>Daily Quote</p>);

    expect(screen.getByText('Daily Quote')).toBeInTheDocument();
  });
});
