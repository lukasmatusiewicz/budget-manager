import { render } from '@testing-library/react';
import Skeleton from './Skeleton.jsx';

describe('Skeleton', () => {
  it('renders with default dimensions, border radius, and base class', () => {
    const { container } = render(<Skeleton />);
    const el = container.firstChild;

    expect(el).toHaveClass('skeleton-loader');
    expect(el).toHaveStyle({
      width: '100%',
      height: '1rem',
    });
    expect(el.style.borderRadius).toBe('4px');
  });

  it('applies custom width, height, borderRadius, and className', () => {
    const { container } = render(
      <Skeleton width="120px" height="40px" borderRadius="50%" className="avatar-skeleton" />
    );
    const el = container.firstChild;

    expect(el).toHaveClass('skeleton-loader', 'avatar-skeleton');
    expect(el).toHaveStyle({
      width: '120px',
      height: '40px',
    });
    expect(el.style.borderRadius).toBe('50%');
  });
});
