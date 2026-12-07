import { render, screen } from '@testing-library/react';
import App from './App';

test('renders pet boarding landing page', () => {
  render(<App />);
  const headerElement = screen.getByText(/pet gallery/i);
  expect(headerElement).toBeInTheDocument();
});
