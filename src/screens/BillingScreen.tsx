import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import ScreenContainer from '../components/ScreenContainer';
import Card from '../components/Card';
import Button from '../components/Button';
import StatusPill from '../components/StatusPill';
import { MOCK_INVOICES, formatCurrency } from '../data/mock';
import { colors, spacing } from '../theme';

export default function BillingScreen() {
  const unpaidTotal = MOCK_INVOICES
    .filter((i) => !i.paid)
    .reduce((sum, i) => sum + i.amountCents, 0);

  return (
    <ScreenContainer scroll={false}>
      <Text style={styles.title}>Billing</Text>

      <Card style={{ alignItems: 'center' }}>
        <Text style={styles.balanceLabel}>Balance due</Text>
        <Text style={styles.balance}>{formatCurrency(unpaidTotal)}</Text>
        {unpaidTotal > 0 && (
          <Button
            title="Pay all"
            onPress={() => {}}
            style={{ marginTop: spacing.md, alignSelf: 'stretch' }}
          />
        )}
      </Card>

      <FlatList
        data={MOCK_INVOICES}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xl }}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.rowBetween}>
              <Text style={styles.descr}>{item.description}</Text>
              <StatusPill
                label={item.paid ? 'Paid' : 'Due'}
                tone={item.paid ? 'success' : 'warning'}
              />
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.meta}>Due {item.dueDate}</Text>
              <Text style={styles.amount}>{formatCurrency(item.amountCents)}</Text>
            </View>
          </Card>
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
  balanceLabel: {
    color: colors.textMuted,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balance: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  descr: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.sm,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  amount: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
