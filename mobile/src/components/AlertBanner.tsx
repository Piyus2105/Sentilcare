/**
 * AlertBanner.tsx
 * Dismissible alert/warning strip shown at top of screens.
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity, StyleSheet } from 'react-native';
import { Theme } from '../theme';

interface AlertBannerProps {
  message: string;
  type: 'warning' | 'danger' | 'info' | 'success';
  onDismiss?: () => void;
  theme: Theme;
}

export function AlertBanner({ message, type, onDismiss, theme }: AlertBannerProps) {
  const slideAnim = useRef(new Animated.Value(-60)).current;

  const colors = {
    warning: theme.warning,
    danger: theme.danger,
    info: theme.info,
    success: theme.success,
  };

  const icons = {
    warning: '⚠️',
    danger: '🚨',
    info: 'ℹ️',
    success: '✅',
  };

  const bgColor = colors[type] + '22';
  const borderColor = colors[type];

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 15,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          backgroundColor: bgColor,
          borderColor,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.icon}>{icons[type]}</Text>
      <Text style={[styles.message, { color: colors[type] }]} numberOfLines={2}>
        {message}
      </Text>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} style={styles.dismissBtn}>
          <Text style={[styles.dismiss, { color: colors[type] }]}>✕</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  icon: { fontSize: 16 },
  message: { flex: 1, fontSize: 13, fontWeight: '600' },
  dismissBtn: { padding: 4 },
  dismiss: { fontSize: 14, fontWeight: '700' },
});
