import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import type { StudiableWord } from '../types';

type Props = {
  word: StudiableWord;
  revealed: boolean;
  /** Allows right pan before reveal (e.g. one-step undo on the next card). */
  allowRightBeforeReveal?: boolean;
  onReveal: () => void;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  textColor: string;
  mutedColor: string;
  cardBg: string;
};

const SWIPE_THRESHOLD = 120;

export function SwipeCard({
  word,
  revealed,
  allowRightBeforeReveal = false,
  onReveal,
  onSwipeLeft,
  onSwipeRight,
  textColor,
  mutedColor,
  cardBg,
}: Props) {
  const allowRight = revealed || allowRightBeforeReveal;
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const enter = useSharedValue(0);

  useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
    enter.value = 0;
    enter.value = withTiming(1, { duration: 420 });
  }, [enter, translateX, translateY, word.id]);

  const finishLeft = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSwipeLeft();
  };

  const finishRight = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSwipeRight();
  };

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = allowRight ? e.translationX : Math.min(0, e.translationX);
      translateY.value = e.translationY * 0.15;
    })
    .onEnd((e) => {
      const wentLeft = translateX.value < -SWIPE_THRESHOLD || e.velocityX < -900;
      const wentRight =
        allowRight && (translateX.value > SWIPE_THRESHOLD || e.velocityX > 900);

      if (wentLeft) {
        translateX.value = withTiming(-width * 1.2, { duration: 220 }, () => {
          runOnJS(finishLeft)();
        });
        return;
      }

      if (wentRight) {
        translateX.value = withTiming(width * 1.2, { duration: 220 }, () => {
          runOnJS(finishRight)();
        });
        return;
      }

      translateX.value = withSpring(0, { damping: 18, stiffness: 180 });
      translateY.value = withSpring(0, { damping: 18, stiffness: 180 });
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-width, 0, width],
      [-12, 0, 12],
      Extrapolation.CLAMP,
    );
    return {
      opacity: enter.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value + (1 - enter.value) * 24 },
        { rotate: `${rotate}deg` },
        { scale: 0.96 + enter.value * 0.04 },
      ],
    };
  });

  const leftHint = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -24, 0], [1, 0.35, 0], Extrapolation.CLAMP),
  }));

  const rightHint = useAnimatedStyle(() => ({
    opacity: revealed
      ? interpolate(translateX.value, [0, 24, SWIPE_THRESHOLD], [0, 0.35, 1], Extrapolation.CLAMP)
      : 0,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, { backgroundColor: cardBg }, cardStyle]}>
        <Animated.Text style={[styles.hintLeft, leftHint]}>Je sais</Animated.Text>
        <Animated.Text style={[styles.hintRight, rightHint]}>Revoir</Animated.Text>

        <Pressable style={styles.press} onPress={onReveal}>
          <Text style={[styles.rank, { color: mutedColor }]}>#{word.rank}</Text>
          <Text style={[styles.word, { color: textColor }]}>{word.word}</Text>

          {revealed ? (
            <View style={styles.reveal}>
              <Text style={[styles.translation, { color: textColor }]}>
                {word.translationFr}
              </Text>
              <Text style={[styles.example, { color: mutedColor }]}>{word.example}</Text>
            </View>
          ) : (
            <Text style={[styles.cue, { color: mutedColor }]}>Toucher pour révéler</Text>
          )}
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 420,
    minHeight: 340,
    borderRadius: 28,
    paddingHorizontal: 28,
    paddingVertical: 36,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
  },
  press: {
    alignItems: 'center',
    gap: 14,
  },
  rank: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  word: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 48,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  cue: {
    marginTop: 18,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
  },
  reveal: {
    marginTop: 10,
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
  },
  translation: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 22,
    textAlign: 'center',
  },
  example: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  hintLeft: {
    position: 'absolute',
    top: 22,
    right: 24,
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: '#2F6B4F',
  },
  hintRight: {
    position: 'absolute',
    top: 22,
    left: 24,
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: '#8A4B2E',
  },
});
