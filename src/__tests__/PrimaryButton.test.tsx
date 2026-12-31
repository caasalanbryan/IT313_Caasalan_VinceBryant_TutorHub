
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import { PrimaryButton } from '@/components/PrimaryButton';

describe('PrimaryButton', () => {
  it('renders the button label', async () => {
    const screen = await render(
      <PrimaryButton label="Continue" onPress={jest.fn()} />,
    );

    expect(screen.getByText('Continue')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();

    const screen = await render(
      <PrimaryButton label="Continue" onPress={onPress} />,
    );

    fireEvent.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();

    const screen = await render(
      <PrimaryButton
        label="Continue"
        onPress={onPress}
        disabled
      />,
    );

    expect(screen.getByRole('button').props.accessibilityState.disabled)
      .toBe(true);

    fireEvent.press(screen.getByRole('button'));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows a loading indicator and disables the button while loading', async () => {
    const onPress = jest.fn();

    const screen = await render(
      <PrimaryButton
        label="Saving"
        onPress={onPress}
        loading
      />,
    );

    expect(screen.queryByText('Saving')).toBeNull();
    expect(screen.getByRole('button').props.accessibilityState.busy)
      .toBe(true);
    expect(screen.getByRole('button').props.accessibilityState.disabled)
      .toBe(true);

    fireEvent.press(screen.getByRole('button'));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders the secondary variant', async () => {
    const screen = await render(
      <PrimaryButton
        label="Cancel"
        onPress={jest.fn()}
        variant="secondary"
      />,
    );

    expect(screen.getByText('Cancel')).toBeTruthy();
  });

  it('renders the danger variant', async () => {
    const screen = await render(
      <PrimaryButton
        label="Delete"
        onPress={jest.fn()}
        variant="danger"
      />,
    );

    expect(screen.getByText('Delete')).toBeTruthy();
  });

  it('renders the ghost variant', async () => {
    const screen = await render(
      <PrimaryButton
        label="Skip"
        onPress={jest.fn()}
        variant="ghost"
      />,
    );

    expect(screen.getByText('Skip')).toBeTruthy();
  });

  it('renders an icon when provided', async () => {
    const screen = await render(
      <PrimaryButton
        label="Add session"
        onPress={jest.fn()}
        icon="add"
      />,
    );

    expect(screen.getByText('Add session')).toBeTruthy();
  });

  it('supports a custom testID', async () => {
    const screen = await render(
      <PrimaryButton
        label="Submit"
        onPress={jest.fn()}
        testID="submit-button"
      />,
    );

    expect(screen.getByTestId('submit-button')).toBeTruthy();
  });
});
