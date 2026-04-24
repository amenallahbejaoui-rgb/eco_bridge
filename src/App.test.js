import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the dashboard landing page', () => {
  render(<App />);
  expect(screen.getByText(/EcoBridge/i)).toBeInTheDocument();
});
