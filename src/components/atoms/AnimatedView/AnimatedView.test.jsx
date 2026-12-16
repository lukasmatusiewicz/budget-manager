import { render, screen } from '@testing-library/react';
import AnimatedView from './AnimatedView.jsx';

describe('AnimatedView', () => {
  it('renders its children inside the animated container', () => {
    render(
      <AnimatedView>
        <h1>Page Content</h1>
        <p>Body text</p>
      </AnimatedView>
    );

    expect(screen.getByRole('heading', { name: 'Page Content' })).toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeInTheDocument();
  });

  it('applies full-width inline style to the wrapper', () => {
    const { container } = render(
      <AnimatedView>
        <span>Child</span>
      </AnimatedView>
    );

    expect(container.firstChild).toHaveStyle({ width: '100%' });
  });
});
