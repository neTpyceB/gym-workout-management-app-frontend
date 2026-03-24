import { fireEvent, render, screen } from '@testing-library/react';

import { LoginScreen } from './LoginScreen';

describe('LoginScreen', () => {
  it('renders the required copy and dispatches the Google action', () => {
    const onGooglePress = jest.fn();

    render(<LoginScreen errorMessage={null} isSubmitting={false} onGooglePress={onGooglePress} />);

    fireEvent.click(screen.getByTestId('google-sign-in-button'));

    expect(screen.getByText('Gym Sign-up')).toBeTruthy();
    expect(screen.getByText('Sign Up')).toBeTruthy();
    expect(
      screen.getByText((content) => content.includes('Welcome! Manage, Track')),
    ).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();
    expect(onGooglePress).toHaveBeenCalledTimes(1);
  });

  it('renders the failure message', () => {
    render(
      <LoginScreen
        errorMessage="Google sign-in could not be completed."
        isSubmitting={false}
        onGooglePress={jest.fn()}
      />,
    );

    expect(
      screen.getByText((content) => content.includes('Google sign-in could not be completed.')),
    ).toBeTruthy();
  });
});
