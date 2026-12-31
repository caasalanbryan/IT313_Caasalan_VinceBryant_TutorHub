
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { fetchSessions } from '@/services/sessionsService';
import { SessionsScreen } from '@/screens/SessionsScreen';
import type { TutoringSession } from '@/types/tutoring';

jest.mock('@/services/sessionsService', () => ({
  fetchSessions: jest.fn(),
  fetchSessionById: jest.fn(),
  sessionsQueryKey: ['sessions'],
}));

jest.mock('@/hooks/useBookings', () => ({
  useHasConflict: jest.fn(() => () => null),
}));

const mockFetchSessions = jest.mocked(fetchSessions);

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
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <SessionsScreen navigation={navigation} route={route} />
    </QueryClientProvider>,
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays sessions returned by the mocked service', async () => {
    mockFetchSessions.mockResolvedValueOnce([sampleSession]);

    const screen = await renderSessionsScreen();

    await waitFor(() => {
      expect(screen.getByText('Data Structures')).toBeTruthy();
    });

    expect(screen.getByText('Juan Dela Cruz · BSIT 4')).toBeTruthy();
   expect(screen.getAllByText('Programming').length).toBeGreaterThan(0);
  });

  it('displays an error when the mocked service fails', async () => {
    mockFetchSessions.mockRejectedValueOnce(
      new Error('Network unavailable'),
    );

    const screen = await renderSessionsScreen();

    await waitFor(() => {
      expect(screen.getByText('Could not load sessions')).toBeTruthy();
    });

    expect(screen.getByText('Network unavailable')).toBeTruthy();
    expect(screen.getByText('Retry')).toBeTruthy();
  });
});
