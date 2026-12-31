
import { Text } from 'react-native';
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import { FormField } from '@/components/FormField';

describe('FormField', () => {
  it('renders the label, value, and placeholder', async () => {
    const rendered = await render(
      <FormField
        label="Email"
        value="student@example.com"
        onChangeText={jest.fn()}
        placeholder="Enter your email"
        testID="email-input"
      />,
    );

    expect(rendered.getByText('Email')).toBeTruthy();
    expect(rendered.getByTestId('email-input').props.value).toBe(
      'student@example.com',
    );
    expect(
      rendered.getByPlaceholderText('Enter your email'),
    ).toBeTruthy();
  });

  it('calls onChangeText when the input changes', async () => {
    const onChangeText = jest.fn();

    const rendered = await render(
      <FormField
        label="Full Name"
        value=""
        onChangeText={onChangeText}
        testID="name-input"
      />,
    );

    fireEvent.changeText(
      rendered.getByTestId('name-input'),
      'Juan Dela Cruz',
    );

    expect(onChangeText).toHaveBeenCalledWith('Juan Dela Cruz');
  });

  it('displays the error message when an error is provided', async () => {
    const rendered = await render(
      <FormField
        label="Password"
        value=""
        onChangeText={jest.fn()}
        error="Password is required."
        hint="Enter your password."
      />,
    );

    expect(rendered.getByText('Password is required.')).toBeTruthy();
    expect(rendered.queryByText('Enter your password.')).toBeNull();
  });

  it('displays the hint when there is no error', async () => {
    const rendered = await render(
      <FormField
        label="Student ID"
        value=""
        onChangeText={jest.fn()}
        hint="Enter your 10-digit student ID."
      />,
    );

    expect(
      rendered.getByText('Enter your 10-digit student ID.'),
    ).toBeTruthy();
  });

  it('supports read-only input', async () => {
    const rendered = await render(
      <FormField
        label="Student ID"
        value="2023123456"
        onChangeText={jest.fn()}
        editable={false}
        testID="student-id-input"
      />,
    );

    expect(
      rendered.getByTestId('student-id-input').props.editable,
    ).toBe(false);
  });

  it('supports secure text entry', async () => {
    const rendered = await render(
      <FormField
        label="Password"
        value="password123"
        onChangeText={jest.fn()}
        secureTextEntry
        testID="password-input"
      />,
    );

    expect(
      rendered.getByTestId('password-input').props.secureTextEntry,
    ).toBe(true);
  });

  it('renders a right accessory', async () => {
    const rendered = await render(
      <FormField
        label="Password"
        value=""
        onChangeText={jest.fn()}
        rightAccessory={<Text>Show</Text>}
      />,
    );

    expect(rendered.getByText('Show')).toBeTruthy();
  });

  it('supports multiline input', async () => {
    const rendered = await render(
      <FormField
        label="Bio"
        value="About me"
        onChangeText={jest.fn()}
        multiline
        testID="bio-input"
      />,
    );

    expect(
      rendered.getByTestId('bio-input').props.multiline,
    ).toBe(true);
  });

  it('calls onSubmitEditing when submitted', async () => {
    const onSubmitEditing = jest.fn();

    const rendered = await render(
      <FormField
        label="Email"
        value="student@example.com"
        onChangeText={jest.fn()}
        onSubmitEditing={onSubmitEditing}
        returnKeyType="next"
        testID="email-input"
      />,
    );

    fireEvent(
      rendered.getByTestId('email-input'),
      'submitEditing',
    );

    expect(onSubmitEditing).toHaveBeenCalledTimes(1);
  });
});
