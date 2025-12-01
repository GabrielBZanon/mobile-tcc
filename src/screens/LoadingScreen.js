import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { globalStyles } from '../styles/global';
import { colors } from '../styles/colors';

const LoadingScreen = () => {
  return (
    <View style={[globalStyles.container, globalStyles.center]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[globalStyles.text, globalStyles.mt_md, { color: colors.gray }]}>
        Carregando...
      </Text>
    </View>
  );
};

export default LoadingScreen;