import React, { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
};

export default function ScreenContainer({ children, scroll = true, contentStyle }: Props) {
  const Inner = scroll ? ScrollView : View;
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <Inner
        style={styles.flex}
        contentContainerStyle={scroll ? [styles.content, contentStyle] : undefined}
      >
        {scroll ? children : <View style={[styles.content, contentStyle]}>{children}</View>}
      </Inner>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
});
