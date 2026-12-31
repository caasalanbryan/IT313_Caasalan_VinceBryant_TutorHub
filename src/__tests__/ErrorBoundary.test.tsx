
import { Text } from 'react-native';
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import { ErrorBoundary } from '@/components/ErrorBoundary';

describe('ErrorBoundary', () => {
  let consoleErrorSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    consoleWarnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  it('renders children when there is no error', async () => {
    const rendered = await render(
      <ErrorBoundary>
        <Text>Welcome to TutorHub</Text>
      </ErrorBoundary>,
    );

    expect(rendered.getByText('Welcome to TutorHub')).toBeTruthy();
    expect(rendered.queryByText('Something went wrong')).toBeNull();
  });

  it('shows the fallback screen when a child throws an error', async () => {
    function BrokenComponent(): React.ReactElement {
      throw new Error('Test render failure');
    }

    const rendered = await render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(rendered.getByText('Something went wrong')).toBeTruthy();
    expect(
      rendered.getByText(
        'TutorHub could not show this screen. Your saved data is safe.',
      ),
    ).toBeTruthy();
    expect(rendered.getByText('Test render failure')).toBeTruthy();
    expect(rendered.getByText('Try again')).toBeTruthy();
  });

  it('logs the caught error using console.warn', async () => {
    function BrokenComponent(): React.ReactElement {
      throw new Error('Logging test failure');
    }

    await render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(consoleWarnSpy).toHaveBeenCalledWith(
      'TutorHub render error',
      'Logging test failure',
      expect.any(String),
    );
  });

  it('recovers when Try again is pressed', async () => {
    const shouldThrow = { current: true };

    function RecoverableComponent(): React.ReactElement {
      if (shouldThrow.current) {
        throw new Error('Temporary render failure');
      }

      return <Text>Screen recovered</Text>;
    }

    const rendered = await render(
      <ErrorBoundary>
        <RecoverableComponent />
      </ErrorBoundary>,
    );

    expect(rendered.getByText('Something went wrong')).toBeTruthy();
    expect(rendered.getByText('Temporary render failure')).toBeTruthy();

    shouldThrow.current = false;

    fireEvent.press(rendered.getByText('Try again'));

    expect(await rendered.findByText('Screen recovered')).toBeTruthy();
    expect(rendered.queryByText('Something went wrong')).toBeNull();
  });
});
