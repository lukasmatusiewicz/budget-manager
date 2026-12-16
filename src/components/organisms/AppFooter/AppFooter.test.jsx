import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppFooter from './AppFooter.jsx';

describe('AppFooter', () => {
  it('renders legal links, license link, and copyright notice', () => {
    render(
      <MemoryRouter>
        <AppFooter />
      </MemoryRouter>
    );

    const impressumLink = screen.getByRole('link', { name: 'legal.impressum_title' });
    const agbLink = screen.getByRole('link', { name: 'legal.agb_title' });
    const licenseLink = screen.getByRole('link', { name: 'MIT License' });

    expect(impressumLink).toHaveAttribute('href', '/legal#impressum');
    expect(agbLink).toHaveAttribute('href', '/legal#agb');
    expect(licenseLink).toHaveAttribute('href', '/LICENSE');
    expect(licenseLink).toHaveAttribute('target', '_blank');
    expect(licenseLink).toHaveAttribute('rel', 'noopener noreferrer');

    const currentYear = String(new Date().getFullYear());
    expect(screen.getByText(new RegExp(`© ${currentYear} Lukas Matusiewicz\\. All rights reserved\\.`))).toBeInTheDocument();
  });
});
