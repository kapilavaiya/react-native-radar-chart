import { StyleSheet } from 'react-native';

export const createStyles = (containerStyle?: any) => {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      ...containerStyle,
    },
  });
};

export default createStyles();
