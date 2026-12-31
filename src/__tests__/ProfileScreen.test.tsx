import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { useAuth } from '@/data/auth';
import {
  useProfileQuery,
  useRemoveAvatar,
  useUpdateProfile,
  useUploadAvatar,
} from '@/hooks/useProfile';
import type { UserProfile } from '@/services/profileService';
import { ProfileScreen } from '@/screens/ProfileScreen';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

jest.mock('@/data/auth', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/data/profilePhoto', () => ({
  useProfilePhotoStore: (
    selector: (state: {
      userId: string;
      avatarUrl: string | null;
    }) => unknown,
  ) =>
    selector({
      userId: 'user-1',
      avatarUrl: null,
    }),
}));

jest.mock('@/hooks/useProfile', () => ({
  useProfileQuery: jest.fn(),
  useUpdateProfile: jest.fn(),
  useUploadAvatar: jest.fn(),
  useRemoveAvatar: jest.fn(),
}));

jest.mock('@/utils/imagePicker', () => ({
  pickPhotoFromLibrary: jest.fn(),
  takePhotoWithCamera: jest.fn(),
}));

const mockRefreshUser = jest.fn();
const mockSignOut = jest.fn();
const mockUpdateProfile = jest.fn();
const mockUploadAvatar = jest.fn();
const mockRemoveAvatar = jest.fn();

const sampleProfile: UserProfile = {
  id: 'user-1',
  fullName: 'Juan Dela Cruz',
  email: 'juan@example.com',
  avatarUrl: null,
  bio: 'I enjoy programming.',
  studentId: '2023123456',
  program: 'BSIT',
  yearLevel: '3',
  campus: 'USTP Villanueva Campus',
};

function setupMocks(profile: UserProfile = sampleProfile) {
  jest.mocked(useAuth).mockReturnValue({
    user: {
      id: 'user-1',
      fullName: profile.fullName,
      email: profile.email,
      studentId: profile.studentId,
    },
    signOut: mockSignOut,
    refreshUser: mockRefreshUser,
  } as never);

  jest.mocked(useProfileQuery).mockReturnValue({
    data: profile,
    isLoading: false,
    isError: false,
    isSuccess: true,
    error: null,
    refetch: jest.fn(),
  } as never);

  jest.mocked(useUpdateProfile).mockReturnValue({
    mutateAsync: mockUpdateProfile,
    isPending: false,
  } as never);

  jest.mocked(useUploadAvatar).mockReturnValue({
    mutateAsync: mockUploadAvatar,
    isPending: false,
  } as never);

  jest.mocked(useRemoveAvatar).mockReturnValue({
    mutate: mockRemoveAvatar,
    isPending: false,
  } as never);
}

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockRefreshUser.mockResolvedValue(undefined);
    mockSignOut.mockResolvedValue(undefined);
    mockUpdateProfile.mockResolvedValue(sampleProfile);
    mockUploadAvatar.mockResolvedValue(sampleProfile);

    setupMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('displays the student profile information', async () => {
    const screen = await render(<ProfileScreen />);

    expect(screen.getAllByText('Juan Dela Cruz').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2023123456').length).toBeGreaterThan(0);
    expect(screen.getByText('juan@example.com')).toBeTruthy();
    expect(screen.getByText('BSIT')).toBeTruthy();
    expect(screen.getByText('Account information')).toBeTruthy();
  });

  it('opens edit mode and restores the original profile when cancelled', async () => {
    const screen = await render(<ProfileScreen />);

    await fireEvent.press(screen.getByText('Edit Profile').parent!);

    await waitFor(() => {
      expect(screen.getByTestId('profile-name')).toBeTruthy();
      expect(screen.getByTestId('profile-student-id')).toBeTruthy();
    });

    await fireEvent.changeText(
      screen.getByTestId('profile-name'),
      'Changed Name',
    );

    await waitFor(() => {
      expect(screen.getByTestId('profile-name').props.value).toBe('Changed Name');
    });

    await fireEvent.press(screen.getByText('Cancel Editing').parent!);

    await waitFor(() => {
      expect(screen.queryByTestId('profile-name')).toBeNull();
    });

    expect(screen.getAllByText('Juan Dela Cruz').length).toBeGreaterThan(0);
    expect(mockUpdateProfile).not.toHaveBeenCalled();
  });

  it('does not save when the student ID is invalid', async () => {
    const screen = await render(<ProfileScreen />);

    await fireEvent.press(screen.getByText('Edit Profile').parent!);

    await waitFor(() => {
      expect(screen.getByTestId('profile-student-id')).toBeTruthy();
    });

    await fireEvent.changeText(
      screen.getByTestId('profile-student-id'),
      '123',
    );

    await fireEvent.press(screen.getByText('Save Changes').parent!);

    expect(mockUpdateProfile).not.toHaveBeenCalled();
  });

  it('saves valid profile changes and refreshes the authenticated user', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');

    const updatedProfile: UserProfile = {
      ...sampleProfile,
      fullName: 'Juan Updated',
    };

    mockUpdateProfile.mockResolvedValueOnce(updatedProfile);

    const screen = await render(<ProfileScreen />);

    await fireEvent.press(screen.getByText('Edit Profile').parent!);

    await waitFor(() => {
      expect(screen.getByTestId('profile-name')).toBeTruthy();
    });

    await fireEvent.changeText(
      screen.getByTestId('profile-name'),
      'Juan Updated',
    );

    await fireEvent.press(screen.getByText('Save Changes').parent!);

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith({
        fullName: 'Juan Updated',
        studentId: '2023123456',
        bio: 'I enjoy programming.',
        program: 'BSIT',
        yearLevel: '3',
        campus: 'USTP Villanueva Campus',
      });
    });

    await waitFor(() => {
      expect(mockRefreshUser).toHaveBeenCalledTimes(1);
    });

    expect(alertSpy).toHaveBeenCalledWith(
      'Profile saved',
      'Your changes are saved in TutorHub.',
    );

    await waitFor(() => {
      expect(screen.queryByTestId('profile-name')).toBeNull();
    });
  });

  it('shows an alert when saving the profile fails', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');

    mockUpdateProfile.mockRejectedValueOnce(
      new Error('Network unavailable'),
    );

    const screen = await render(<ProfileScreen />);

    await fireEvent.press(screen.getByText('Edit Profile').parent!);

    await waitFor(() => {
      expect(screen.getByTestId('profile-name')).toBeTruthy();
    });

    await fireEvent.press(screen.getByText('Save Changes').parent!);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        'Could not save your profile',
        'Network unavailable',
      );
    });

    expect(mockRefreshUser).not.toHaveBeenCalled();
  });
});