import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import StatusPill from '../components/StatusPill';
import { MOCK_DOGS, MOCK_SESSIONS, Session, formatDateTime } from '../data/mock';
import { colors, radius, spacing } from '../theme';
import { RootStackParamList } from '../../App';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Filter = 'upcoming' | 'past';

const statusTone = (s: Session['status']) => {
  switch (s) {
    case 'scheduled':
      return 'primary' as const;
    case 'completed':
      return 'success' as const;
    case 'cancelled':
      return 'danger' as const;
  }
};

export default function ScheduleScreen() {
  const navigation = useNavigation<Nav>();
  const [filter, setFilter] = useState<Filter>('upcoming');

  const sessions = useMemo(() => {
    const now = Date.now();
    const list = MOCK_SESSIONS.filter((s) => {
      const ts = new Date(s.dateISO).getTime();
      return filter === 'upcoming' ? ts >= now : ts < now;
    });
    list.sort((a, b) =>
      filter === 'upcoming'
        ? a.dateISO.localeCompare(b.dateISO)
        : b.dateISO.localeCompare(a.dateISO),
    );
    return list;
  }, [filter]);

  const dogName = (id: string) => MOCK_DOGS.find((d) => d.id === id)?.name ?? 'Dog';

  return (
    <ScreenContainer scroll={false}>
      <Text style={styles.title}>Schedule</Text>

      <View style={styles.tabs}>
        {(['upcoming', 'past'] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.tab, filter === f && styles.tabActive]}
          >
            <Text style={[styles.tabLabel, filter === f && styles.tabLabelActive]}>
              {f === 'upcoming' ? 'Upcoming' : 'Past'}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xl }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {filter === 'upcoming'
              ? 'No upcoming sessions yet.'
              : 'No past sessions to show.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('SessionDetail', { sessionId: item.id })}
          >
            <Card>
              <View style={styles.rowBetween}>
                <Text style={styles.program}>{item.programName}</Text>
                <StatusPill
                  label={item.status}
                  tone={statusTone(item.status)}
                />
              </View>
              <Text style={styles.when}>{formatDateTime(item.dateISO)}</Text>
              <Text style={styles.meta}>
                {dogName(item.dogId)} • {item.location}
              </Text>
              <Text style={styles.meta}>
                {item.durationMinutes} min with {item.trainer}
              </Text>
            </Card>
          </Pressable>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.surfaceAlt,
  },
  tabLabel: {
    color: colors.textMuted,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: colors.text,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  program: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  when: {
    color: colors.primary,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 2,
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
