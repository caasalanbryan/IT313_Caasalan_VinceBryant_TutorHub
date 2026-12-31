
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import {
  useCancelBooking,
  useCheckInBooking,
  useConfirmedBooking,
} from '@/hooks/useBookings';
import { useReminderId } from '@/hooks/useReminder';
import { useSessionQuery } from '@/hooks/useSessions';
import { setReminderId, takeReminderId } from '@/services/reminderStore';
import {
  cancelSessionReminder,
  scheduleSessionReminder,
} from '@/utils/notifications';
import type { RootStackParamList } from '@/navigation/types';
import {
  CHECK_IN_RADIUS_METERS,
  formatDistance,
  haversineDistance,
  isWithinCheckInRadius,
} from '@/utils/haversine';
import { formatCheckInTime, nextSessionStart } from '@/utils/schedule';
import { cardShadow, colors, radius, spacing, typography } from '@/utils/theme';

type SessionDetailsProps = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export function SessionDetailsScreen({
  navigation,
  route,
}: SessionDetailsProps) {
  const sessionQuery = useSessionQuery(route.params.sessionId);
  const { booking } = useConfirmedBooking(route.params.sessionId);
  const checkInMutation = useCheckInBooking();
  const cancelMutation = useCancelBooking();

  const { reminderId, reload: reloadReminder } = useReminderId(booking?.id);

  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isReminderLoading, setIsReminderLoading] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);

  const session = sessionQuery.data;

  const handleCancel = useCallback(() => {
    if (booking === undefined) {
      return;
    }

    Alert.alert(
      'Cancel this booking?',
      'Your seat is released and the reminder is removed.',
      [
        { text: 'Keep booking', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: () => {
            cancelMutation.mutate(booking);
          },
        },
      ],
    );
  }, [booking, cancelMutation]);

  const handleToggleReminder = useCallback(async () => {
    if (
      booking === undefined ||
      session === undefined ||
      isReminderLoading
    ) {
      return;
    }

    setIsReminderLoading(true);
    setCheckInMessage(null);

    try {
      if (reminderId !== null) {
        const saved = await takeReminderId(booking.id);
        await cancelSessionReminder(saved);
        reloadReminder();

        setCheckInMessage('Reminder cancelled.');
        return;
      }

      const newReminderId = await scheduleSessionReminder(session);

      if (newReminderId === null) {
        setCheckInMessage(
          'Could not set reminder. Please allow notifications and try again.',
        );
        return;
      }

      await setReminderId(booking.id, newReminderId);
      reloadReminder();

      setCheckInMessage(
  'Reminder set for 30 minutes before the session.',
  );
    } catch {
      setCheckInMessage(
        'Something went wrong while updating the reminder.',
      );
    } finally {
      setIsReminderLoading(false);
    }
  }, [
    booking,
    session,
    reminderId,
    isReminderLoading,
    reloadReminder,
  ]);

  const handleCheckIn = useCallback(async () => {
    if (session === undefined || booking === undefined) {
      return;
    }

    const roomLatitude = session.latitude;
    const roomLongitude = session.longitude;

    if (roomLatitude === null || roomLongitude === null) {
      setCheckInMessage(
        'Check-in is not open for this room yet. Ask your tutor to confirm the room.',
      );
      return;
    }

    setIsCheckingIn(true);
    setCheckInMessage(null);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        if (permission.canAskAgain) {
          setCheckInMessage(
            'Location permission is needed to check in. Tap Check In again and allow access.',
          );
        } else {
          Alert.alert(
            'Location blocked',
            'Location access is blocked for TutorHub. Open Settings and allow location.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => {
                  void Linking.openSettings();
                },
              },
            ],
          );
        }

        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const distance = haversineDistance(
        {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        },
        {
          latitude: roomLatitude,
          longitude: roomLongitude,
        },
      );

      if (!isWithinCheckInRadius(distance)) {
        setCheckInMessage(
          `You are ${formatDistance(distance)} from ${session.room}. Check-in needs ${CHECK_IN_RADIUS_METERS} m or closer.`,
        );
        return;
      }

      const updated = await checkInMutation.mutateAsync(booking);

      setCheckInMessage(
        `Checked in at ${session.room} · ${formatDistance(distance)} away at ${formatCheckInTime(updated.checkedInAt ?? new Date().toISOString())}.`,
      );
    } catch (error) {
      setCheckInMessage(
        error instanceof Error
          ? `Check-in failed: ${error.message}`
          : 'Could not read your location. Move to an open area and try again.',
      );
    } finally {
      setIsCheckingIn(false);
    }
  }, [session, booking, checkInMutation]);

  if (sessionQuery.isLoading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.navy} />
        </View>
      </SafeAreaView>
    );
  }

  if (sessionQuery.isError || session === undefined) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.content}>
          <StatusView
            tone="error"
            title="Session not found"
            message={
              sessionQuery.error instanceof Error
                ? sessionQuery.error.message
                : 'This tutoring session is no longer available.'
            }
            actionLabel="Retry"
            onAction={() => {
              void sessionQuery.refetch();
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const details = [
    { label: 'Category', value: session.category },
    { label: 'Schedule', value: session.schedule },
    {
      label: 'Next session',
      value: nextSessionStart(session).toLocaleString(),
    },
    { label: 'Room', value: session.room },
    { label: 'Tutor', value: `${session.tutor} · ${session.program}` },
    {
      label: 'Seats',
      value: session.booked
        ? 'Fully booked'
        : `${session.seats} seats available`,
    },
    {
      label: 'Check-in',
      value:
        session.latitude === null
          ? 'Not available'
          : 'Within 200 m of the room',
    },
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, cardShadow]}>
          <View style={styles.heroTop}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: session.color },
              ]}
            >
              <Text style={styles.avatarText}>
                {session.subject.charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.heroText}>
              <Text style={styles.subject}>{session.subject}</Text>
              <Text style={styles.tutor}>
                {session.tutor} · {session.program}
              </Text>
            </View>

            {booking !== undefined ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Booked</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.description}>{session.description}</Text>

          <View style={styles.detailList}>
            {details.map((detail) => (
              <View key={detail.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {detail.label}
                </Text>
                <Text style={styles.detailValue}>
                  {detail.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {booking !== undefined ? (
          <View style={[styles.card, cardShadow]}>
            <Text style={styles.cardTitle}>Your booking</Text>

            <Text style={styles.meta}>
              Topic: {booking.topic}
            </Text>

            <Text style={styles.meta}>
              Student ID: {booking.studentId}
            </Text>

            <View style={styles.reminderRow}>
              <Ionicons
                name={
                  reminderId !== null
                    ? 'notifications'
                    : 'notifications-off'
                }
                size={16}
                color={
                  reminderId !== null
                    ? colors.success
                    : colors.textMuted
                }
              />

              <Text style={styles.meta}>
                {reminderId !== null
                  ? 'Reminder is set.'
                  : 'No reminder set.'}
              </Text>
            </View>

            {booking.checkedInAt !== null ? (
              <View style={styles.checkedIn}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={colors.success}
                />

                <Text style={styles.checkedInText}>
                  Checked in {formatCheckInTime(booking.checkedInAt)}
                </Text>
              </View>
            ) : null}

            {checkInMessage !== null ? (
              <Text style={styles.checkInMessage}>
                {checkInMessage}
              </Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {booking !== undefined ? (
          <>
            <PrimaryButton
              label={
                reminderId !== null
                  ? 'Cancel Reminder'
                  : 'Remind me'
              }
              icon={
                reminderId !== null
                  ? 'notifications-off-outline'
                  : 'notifications-outline'
              }
              onPress={() => {
                void handleToggleReminder();
              }}
              loading={isReminderLoading}
            />

            {booking.checkedInAt === null ? (
              <PrimaryButton
                label="Check In"
                icon="location-outline"
                onPress={() => {
                  void handleCheckIn();
                }}
                loading={isCheckingIn}
                style={styles.footerGap}
              />
            ) : null}

            <PrimaryButton
              label="Cancel Booking"
              variant="danger"
              onPress={handleCancel}
              loading={cancelMutation.isPending}
              style={styles.footerGap}
            />
          </>
        ) : (
          <PrimaryButton
            label={session.booked ? 'Session full' : 'Book Session'}
            icon="calendar-outline"
            disabled={session.booked}
            onPress={() =>
              navigation.navigate('BookSession', {
                sessionId: session.id,
              })
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.textOnNavy,
    fontSize: typography.title,
    fontWeight: '800',
  },
  heroText: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  subject: {
    fontSize: typography.title,
    fontWeight: '800',
    color: colors.text,
  },
  tutor: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textMuted,
  },
  badge: {
    backgroundColor: colors.successSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: typography.tiny,
    fontWeight: '800',
    color: colors.success,
    textTransform: 'uppercase',
  },
  description: {
    marginTop: spacing.lg,
    fontSize: typography.body,
    lineHeight: 22,
    color: colors.text,
  },
  detailList: {
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.lg,
  },
  detailLabel: {
    fontSize: typography.small,
    color: colors.textMuted,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.text,
  },
  card: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  cardTitle: {
    fontSize: typography.body,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  meta: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    color: colors.textMuted,
    lineHeight: 19,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  checkedIn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  checkedInText: {
    flex: 1,
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.success,
  },
  checkInMessage: {
    marginTop: spacing.md,
    fontSize: typography.small,
    color: colors.navySoft,
    lineHeight: 19,
  },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerGap: {
    marginTop: spacing.sm,
  },
});
