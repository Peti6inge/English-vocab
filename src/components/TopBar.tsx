import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_NAME } from '../lib/constants';

type Props = {
  textColor: string;
  mutedColor: string;
  remaining: number;
  onExport: () => void;
  onImport: () => void;
};

export function TopBar({
  textColor,
  mutedColor,
  remaining,
  onExport,
  onImport,
}: Props) {
  return (
    <View style={styles.row}>
      <View>
        <Text style={[styles.brand, { color: textColor }]}>{APP_NAME}</Text>
        <Text style={[styles.meta, { color: mutedColor }]}>
          {remaining} dans la file
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable onPress={onImport} hitSlop={10} style={styles.btn}>
          <Text style={[styles.btnText, { color: textColor }]}>Importer</Text>
        </Pressable>
        <Pressable onPress={onExport} hitSlop={10} style={styles.btn}>
          <Text style={[styles.btnText, { color: textColor }]}>Exporter</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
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
  actions: {
    flexDirection: 'row',
    gap: 14,
  },
  btn: {
    paddingVertical: 6,
  },
  btnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
  },
});
