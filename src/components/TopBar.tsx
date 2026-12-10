import { StyleSheet, Text, View } from 'react-native';
import { APP_NAME } from '../lib/constants';

type Props = {
  textColor: string;
  mutedColor: string;
  remaining: number;
};

export function TopBar({ textColor, mutedColor, remaining }: Props) {
  return (
    <View style={styles.row}>
      <Text style={[styles.brand, { color: textColor }]}>{APP_NAME}</Text>
      <Text style={[styles.meta, { color: mutedColor }]}>
        {remaining} dans la file
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 12,
  },
  brand: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 28,
    letterSpacing: -0.6,
  },
  meta: {
    marginTop: 2,
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
  },
});
