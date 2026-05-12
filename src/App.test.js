import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the Petal Buddy storefront', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /your buddy for every bloom/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /order now/i })).toBeInTheDocument();
  expect(screen.getByText(/free delivery around san jose/i)).toBeInTheDocument();
});
