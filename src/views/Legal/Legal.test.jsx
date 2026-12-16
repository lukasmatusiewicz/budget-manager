import { render, screen } from '@testing-library/react';
import Legal from './Legal.jsx';

describe('Legal', () => {
  it('renders impressum and agb sections with contact mailto link', () => {
    const { container } = render(<Legal />);

    expect(container.querySelector('#impressum')).toBeInTheDocument();
    expect(container.querySelector('#agb')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'legal.impressum_title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'legal.agb_title' })).toBeInTheDocument();

    const mailLink = screen.getByRole('link', { name: 'matusiewiczlukas@gmail.com' });
    expect(mailLink).toHaveAttribute('href', 'mailto:matusiewiczlukas@gmail.com');

    expect(screen.getByRole('heading', { name: '1. legal.agb_scope_title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '5. legal.agb_changes_title' })).toBeInTheDocument();
  });
});
