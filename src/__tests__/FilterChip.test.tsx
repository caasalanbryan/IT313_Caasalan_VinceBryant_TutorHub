
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import { FilterChip } from '@/components/FilterChip';

describe('FilterChip', () => {
  it('renders the category label', async () => {
    const rendered = await render(
      <FilterChip
        label="Languages"
        selected={false}
        onPress={jest.fn()}
      />,
    );

    expect(rendered.getByText('Languages')).toBeTruthy();
  });

  it('provides the correct accessibility label and role', async () => {
    const rendered = await render(
      <FilterChip
        label="Mathematics"
        selected={false}
        onPress={jest.fn()}
      />,
    );

    const chip = rendered.getByRole('button', {
      name: 'Mathematics category',
    });

    expect(chip).toBeTruthy();
  });

  it('exposes selected state when selected is true', async () => {
    const rendered = await render(
      <FilterChip
        label="Science"
        selected
        onPress={jest.fn()}
      />,
    );

    const chip = rendered.getByRole('button', {
      name: 'Science category',
      selected: true,
    });

    expect(chip).toBeTruthy();
  });

  it('exposes unselected state when selected is false', async () => {
    const rendered = await render(
      <FilterChip
        label="English"
        selected={false}
        onPress={jest.fn()}
      />,
    );

    const chip = rendered.getByRole('button', {
      name: 'English category',
      selected: false,
    });

    expect(chip).toBeTruthy();
  });

  it('calls onPress when the chip is pressed', async () => {
    const onPress = jest.fn();

    const rendered = await render(
      <FilterChip
        label="Programming"
        selected={false}
        onPress={onPress}
      />,
    );

    fireEvent.press(rendered.getByText('Programming'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
