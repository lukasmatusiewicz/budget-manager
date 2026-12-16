import { render, screen } from '@testing-library/react';
import Legal from './Legal.jsx';

describe('Legal', () => {
  it('renders impressum and agb sections with contact mailto link', () => {
    const { container } = render(<Legal />);

    expect(container.querySelector('#impressum')).toBeInTheDocument();
    expect(container.querySelector('#agb')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'legal.impressum_title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'legal.agb_title' })).toBeInTheDocument();

    expect(screen.getByText(/Portfolio Demo Maintainer/)).toBeInTheDocument();
    const mailLink = screen.getByRole('link', { name: 'demo@example.com' });
    expect(mailLink).toHaveAttribute('href', 'mailto:demo@example.com');

    expect(screen.getByRole('heading', { name: '1. legal.agb_scope_title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '5. legal.agb_changes_title' })).toBeInTheDocument();
  });
});
