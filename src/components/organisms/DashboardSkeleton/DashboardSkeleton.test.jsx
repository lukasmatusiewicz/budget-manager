import { render } from '@testing-library/react';
import DashboardSkeleton from './DashboardSkeleton.jsx';

describe('DashboardSkeleton', () => {
  it('renders 3 summary card skeletons and 5 recent activity item skeletons', () => {
    const { container } = render(<DashboardSkeleton />);

    expect(container.querySelector('.dashboard-skeleton')).toBeInTheDocument();
    expect(container.querySelectorAll('.card-skeleton')).toHaveLength(3);
    expect(container.querySelectorAll('.list-item-skeleton')).toHaveLength(5);
    expect(container.querySelector('.title-skeleton')).toBeInTheDocument();
    expect(container.querySelectorAll('.skeleton-loader').length).toBeGreaterThan(10);
  });
});
