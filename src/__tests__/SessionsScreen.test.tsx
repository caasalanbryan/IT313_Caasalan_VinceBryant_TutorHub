
import { render } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { useHasConflict } from '@/hooks/useBookings';
import { useSessionsQuery } from '@/hooks/useSessions';
import { SessionsScreen } from '@/screens/SessionsScreen';
import type { TutoringSession } from '@/types/tutoring';

jest.mock('@/hooks/useSessions', () => ({
  useSessionsQuery: jest.fn(),
}));

jest.mock('@/hooks/useBookings', () => ({
  useHasConflict: jest.fn(),
}));

const mockUseSessionsQuery = jest.mocked(useSessionsQuery);
const mockUseHasConflict = jest.mocked(useHasConflict);

const sampleSession: TutoringSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Juan Dela Cruz',
  program: 'BSIT 4',
  category: 'Programming',
  schedule: 'Monday - 1:00 PM - 3:00 PM',
  room: 'Room 101',
  description: 'Learn data structures and algorithms.',
  seats: 5,
  booked: false,
  color: '#2563EB',
  date: '2026-12-28',
  startTime: '13:00:00',
  endTime: '15:00:00',
  latitude: null,
  longitude: null,
};

const navigation = {
  navigate: jest.fn(),
} as unknown as ComponentProps<typeof SessionsScreen>['navigation'];

const route = {
  key: 'Sessions',
  name: 'Sessions',
} as ComponentProps<typeof SessionsScreen>['route'];

async function renderSessionsScreen() {
  return render(
    <SessionsScreen navigation={navigation} route={route} />,
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseHasConflict.mockReturnValue(() => null);
  });

  it('displays sessions after successful loading', async () => {
    mockUseSessionsQuery.mockReturnValue({
      data: [sampleSession],
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useSessionsQuery>);

    const screen = await renderSessionsScreen();

    expect(screen.getByText('Data Structures')).toBeTruthy();
  });

  it('displays an error message when sessions fail to load', async () => {
    mockUseSessionsQuery.mockReturnValue({
      data: undefined,
      error: new Error('Network unavailable'),
      isLoading: false,
      isError: true,
      isRefetching: false,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useSessionsQuery>);

    const screen = await renderSessionsScreen();

    expect(screen.getByText('Could not load sessions')).toBeTruthy();
    expect(screen.getByText('Network unavailable')).toBeTruthy();
    expect(screen.getByText('Retry')).toBeTruthy();
  });
});
