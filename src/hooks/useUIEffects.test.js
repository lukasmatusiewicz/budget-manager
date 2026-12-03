import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useUIEffects } from './useUIEffects.js';
import { useSelector } from 'react-redux';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('useUIEffects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.documentElement.className = '';
  });

  it('applies theme classes correctly', () => {
    useSelector.mockImplementation((selector) => {
      if (selector.name === 'selectThemeMode') return 'dark';
      if (selector.name === 'selectAccessibility') return { fontSize: 'medium' };
      return null;
    });

    renderHook(() => useUIEffects());

    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
    expect(document.documentElement.classList.contains('light-theme')).toBe(false);
  });

  it('applies accessibility classes correctly', () => {
    useSelector.mockImplementation((selector) => {
      if (selector.name === 'selectThemeMode') return 'light';
      if (selector.name === 'selectAccessibility') return { 
        highContrast: true, 
        reducedMotion: true, 
        fontSize: 'large' 
      };
      return null;
    });

    renderHook(() => useUIEffects());

    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('reduced-motion')).toBe(true);
    expect(document.documentElement.classList.contains('font-large')).toBe(true);
  });
});
