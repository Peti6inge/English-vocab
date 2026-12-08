import { StyleSheet, Text, View } from 'react-native';
import { APP_NAME } from '../lib/constants';

type Props = {
  textColor: string;
  mutedColor: string;
};

export function EmptyQueue({ textColor, mutedColor }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={[styles.brand, { color: textColor }]}>{APP_NAME}</Text>
      <Text style={[styles.title, { color: textColor }]}>À jour</Text>
      <Text style={[styles.copy, { color: mutedColor }]}>
        Aucun mot à réviser pour le moment. Revenez plus tard selon la courbe
        d’oubli.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  brand: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 42,
    letterSpacing: -1,
  },
  title: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 20,
  },
  copy: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 320,
  },
});
