import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  textColor: string;
  onExport: () => void;
  onImport: () => void;
};

export function ImportExportActions({ textColor, onExport, onImport }: Props) {
  return (
    <View style={styles.wrap}>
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
  wrap: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 8,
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