import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import * as Location from 'expo-location';

import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import type { Booking, TutoringSession } from '@/types/tutoring';

jest.mock('@/hooks/useSessions', () => ({
  useSessionQuery: jest.fn(),
}));

jest.mock('@/hooks/useBookings', () => ({
  useConfirmedBooking: jest.fn(),
  useCheckInBooking: jest.fn(),
  useCancelBooking: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
  })),
}));

jest.mock('@/hooks/useReminder', () => ({
  useReminderId: jest.fn(() => ({
    reminderId: null,
    reload: jest.fn(),
  })),
}));

jest.mock('@/services/reminderStore', () => ({
  setReminderId: jest.fn(),
  takeReminderId: jest.fn(),
}));

jest.mock('@/utils/notifications', () => ({
  scheduleSessionReminder: jest.fn(),
  cancelSessionReminder: jest.fn(),
}));

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  PermissionStatus: {
    GRANTED: 'granted',
    DENIED: 'denied',
    UNDETERMINED: 'undetermined',
  },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

import { useSessionQuery } from '@/hooks/useSessions';
import {
  useConfirmedBooking,
  useCheckInBooking,
} from '@/hooks/useBookings';

const mockUseSessionQuery = jest.mocked(useSessionQuery);
const mockUseConfirmedBooking = jest.mocked(useConfirmedBooking);
const mockUseCheckInBooking = jest.mocked(useCheckInBooking);

const session: TutoringSession = {
  id: 1,
  subject: 'Technical Writing',
  tutor: 'Juan Dela Cruz',
  program: 'BSIT 4',
  category: 'Languages',
  schedule: 'Monday - 1:00 PM - 3:00 PM',
  room: 'Room 204',
  description: 'Technical writing tutoring session.',
  seats: 5,
  booked: false,
  color: '#2563EB',
  date: '2026-12-28',
  startTime: '13:00:00',
  endTime: '15:00:00',
  latitude: 8.58342,
  longitude: 125.08355,
};

const booking: Booking = {
  id: 'booking-1',
  sessionId: 1,
  studentId: '2023123456',
  topic: 'Technical Writing',
  bookedAt: '2026-12-20T10:00:00.000Z',
  status: 'confirmed',
  checkedInAt: null,
};

const navigation = {
  navigate: jest.fn(),
} as unknown as ComponentProps<typeof SessionDetailsScreen>['navigation'];

const route = {
  key: 'SessionDetails',
  name: 'SessionDetails',
  params: { sessionId: 1 },
} as ComponentProps<typeof SessionDetailsScreen>['route'];

const mutateAsync = jest.fn();

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <SessionDetailsScreen navigation={navigation} route={route} />
    </QueryClientProvider>,
  );
}

describe('SessionDetailsScreen check-in', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseSessionQuery.mockReturnValue({
      data: session,
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useSessionQuery>);

    mockUseConfirmedBooking.mockReturnValue({
      booking,
    } as unknown as ReturnType<typeof useConfirmedBooking>);

    mockUseCheckInBooking.mockReturnValue({
      mutateAsync,
      isPending: false,
    } as unknown as ReturnType<typeof useCheckInBooking>);

    jest.mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        granted: true,
        canAskAgain: true,
        status: Location.PermissionStatus.GRANTED,
        expires: 'never',
      });

    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
      coords: {
        latitude: 8.58342,
        longitude: 125.08355,
        accuracy: 5,
        altitude: 0,
        altitudeAccuracy: 5,
        heading: 0,
        speed: 0,
      },
      timestamp: Date.now(),
    });

    mutateAsync.mockResolvedValue({
      ...booking,
      checkedInAt: '2026-12-28T05:00:00.000Z',
    });
  });

  it('shows a location permission message when permission is denied', async () => {
    jest.mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        granted: false,
        canAskAgain: true,
        status: Location.PermissionStatus.DENIED,
        expires: 'never',
      });

    const rendered = await renderScreen();

    await act(async () => {
      fireEvent.press(rendered.getByText('Check In'));
    });

    expect(
      await rendered.findByText(
        'Location permission is needed to check in. Tap Check In again and allow access.',
      ),
    ).toBeTruthy();

    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('rejects check-in when the student is outside the allowed radius', async () => {
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
      coords: {
        latitude: 8.60000,
        longitude: 125.10000,
        accuracy: 5,
        altitude: 0,
        altitudeAccuracy: 5,
        heading: 0,
        speed: 0,
      },
      timestamp: Date.now(),
    });

    const rendered = await renderScreen();

    await act(async () => {
      fireEvent.press(rendered.getByText('Check In'));
    });

    expect(
      await rendered.findByText(/Check-in needs 200 m or closer/),
    ).toBeTruthy();

    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('checks in successfully when the student is within the allowed radius', async () => {
    const rendered = await renderScreen();

    await act(async () => {
      fireEvent.press(rendered.getByText('Check In'));
    });

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(booking);
      expect(
        rendered.getByText(/Checked in at Room 204/),
      ).toBeTruthy();
    });
  });

  it('shows an error when the check-in update fails', async () => {
    mutateAsync.mockRejectedValueOnce(
      new Error('Database update failed'),
    );

    const rendered = await renderScreen();

    await act(async () => {
      fireEvent.press(rendered.getByText('Check In'));
    });

    expect(
      await rendered.findByText(
        'Check-in failed: Database update failed',
      ),
    ).toBeTruthy();
  });
});