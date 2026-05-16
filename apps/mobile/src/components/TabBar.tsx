import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export function TabBar() {
  return (
    <View style={styles.container}>
      <Text>Tab Bar</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
});
