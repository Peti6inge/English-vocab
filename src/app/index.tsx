import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AtmosphereBackground } from '../components/AtmosphereBackground';
import { EmptyQueue } from '../components/EmptyQueue';
import { SwipeCard } from '../components/SwipeCard';
import { ImportExportActions } from '../components/ImportExportActions';
import { TopBar } from '../components/TopBar';
import { useAtmosphere } from '../hooks/useAtmosphere';
import { useVocabSession } from '../hooks/useVocabSession';

export default function HomeScreen() {
  const atmosphere = useAtmosphere();
  const session = useVocabSession();

  const isNightish =
    atmosphere.dayPart === 'night' || atmosphere.dayPart === 'dusk';
  const textColor = isNightish ? '#F4F1EA' : '#1A1A17';
  const mutedColor = isNightish ? 'rgba(244,241,234,0.72)' : 'rgba(26,26,23,0.62)';
  const cardBg = isNightish ? 'rgba(18,22,30,0.78)' : 'rgba(255,252,247,0.88)';

  return (
    <View style={styles.root}>
      <AtmosphereBackground atmosphere={atmosphere} />
      <StatusBar style={atmosphere.statusStyle} />
      <SafeAreaView style={styles.safe}>
        <TopBar
          textColor={textColor}
          mutedColor={mutedColor}
          remaining={session.remaining}
        />

        <View style={styles.stage}>
          {!session.ready ? (
            <ActivityIndicator color={textColor} />
          ) : session.current ? (
            <SwipeCard
              key={session.current.id}
              word={session.current}
              revealed={session.revealed}
              allowRightBeforeReveal={session.undoAvailable}
              onReveal={session.onReveal}
              onSwipeLeft={session.onSwipeLeft}
              onSwipeRight={session.onSwipeRight}
              textColor={textColor}
              mutedColor={mutedColor}
              cardBg={cardBg}
            />
          ) : (
            <EmptyQueue textColor={textColor} mutedColor={mutedColor} />
          )}
        </View>

        <ImportExportActions
          textColor={textColor}
          onExport={session.onExport}
          onImport={session.onImport}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#12161E',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
});
