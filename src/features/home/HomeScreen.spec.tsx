import { fireEvent, render, screen } from '@testing-library/react';

import { HomeScreen } from './HomeScreen';

describe('HomeScreen', () => {
  it('renders the authenticated trainer details and signs out', () => {
    const onSignOut = jest.fn();

    render(
      <HomeScreen
        onSignOut={onSignOut}
        user={{
          email: 'trainer@adlerclub.tech',
          id: 'trainer-1',
          name: 'Trainer',
          role: 'Trainer',
        }}
      />,
    );

    fireEvent.click(screen.getByTestId('sign-out-button'));

    expect(screen.getByText(/Welcome,/)).toBeTruthy();
    expect(screen.getByText(/trainer@adlerclub\.tech/)).toBeTruthy();
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});
