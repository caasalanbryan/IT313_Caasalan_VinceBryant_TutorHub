import { render } from '@testing-library/react-native';

import { Avatar } from '@/components/Avatar';

describe('Avatar', () => {
  it('displays the uppercase initial when no photo is provided', async () => {
    const rendered = await render(
      <Avatar photoUri={null} name="juan dela cruz" />,
    );

    expect(rendered.getByText('J')).toBeTruthy();
  });

  it('trims spaces before displaying the initial', async () => {
    const rendered = await render(
      <Avatar photoUri={null} name="   Maria Santos" />,
    );

    expect(rendered.getByText('M')).toBeTruthy();
  });

  it('displays the profile photo when a photo URI is provided', async () => {
    const rendered = await render(
      <Avatar
        photoUri="https://example.com/profile.jpg"
        name="Juan Dela Cruz"
      />,
    );

    const photo = rendered.getByLabelText(
      'Profile photo of Juan Dela Cruz',
    );

    expect(photo).toBeTruthy();
    expect(photo.props.source).toEqual({
      uri: 'https://example.com/profile.jpg',
    });
  });

  it('uses the default avatar size of 96', async () => {
    const rendered = await render(
      <Avatar photoUri={null} name="Juan" />,
    );

    const initial = rendered.getByText('J');

    expect(initial.parent?.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          width: 96,
          height: 96,
        }),
      ]),
    );
  });

  it('supports a custom avatar size', async () => {
    const rendered = await render(
      <Avatar photoUri={null} name="Juan" size={120} />,
    );

    const initial = rendered.getByText('J');

    expect(initial.parent?.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          width: 120,
          height: 120,
        }),
      ]),
    );
  });

  it('handles an empty name without displaying an initial', async () => {
    const rendered = await render(
      <Avatar photoUri={null} name="   " />,
    );

    expect(rendered.queryByText('J')).toBeNull();
    expect(rendered.queryByText('M')).toBeNull();
  });
});