import { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { Atmosphere } from '../types';

type Props = {
  atmosphere: Atmosphere;
};

export function AtmosphereBackground({ atmosphere }: Props) {
  const { width, height } = useWindowDimensions();
  const pulse = useSharedValue(0);
  const drift = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 4800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    drift.value = withRepeat(
      withTiming(1, { duration: 12000, easing: Easing.linear }),
      -1,
      false,
    );
  }, [drift, pulse]);

  const celestialStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: pulse.value * 10 - 5 },
      { scale: 1 + pulse.value * 0.04 },
    ],
    opacity: 0.75 + pulse.value * 0.2,
  }));

  const particles = useMemo(
    () =>
      Array.from({ length: atmosphere.weather === 'clear' ? 0 : 18 }, (_, i) => ({
        id: i,
        left: (i * 53) % width,
        size: 2 + (i % 4),
        delay: (i * 37) % 100,
        speed: 3500 + (i % 5) * 700,
      })),
    [atmosphere.weather, width],
  );

  const showMoon = atmosphere.dayPart === 'night' || atmosphere.dayPart === 'dusk';
  const showSun =
    atmosphere.dayPart === 'day' ||
    atmosphere.dayPart === 'dawn' ||
    atmosphere.weather === 'clear';

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={atmosphere.colors} style={StyleSheet.absoluteFill} />

      {showSun && atmosphere.dayPart !== 'night' ? (
        <Animated.View
          style={[
            styles.sun,
            celestialStyle,
            {
              top: atmosphere.dayPart === 'dawn' || atmosphere.dayPart === 'dusk' ? height * 0.18 : 56,
              right: 36,
              backgroundColor: atmosphere.dayPart === 'dusk' ? '#E8A06A' : '#F2D38A',
              shadowColor: atmosphere.dayPart === 'dusk' ? '#E8A06A' : '#F2D38A',
            },
          ]}
        />
      ) : null}

      {showMoon ? (
        <Animated.View style={[styles.moon, celestialStyle, { top: 64, right: 42 }]}>
          <View style={styles.moonCrater} />
        </Animated.View>
      ) : null}

      {particles.map((p) => (
        <WeatherParticle
          key={p.id}
          kind={atmosphere.weather}
          left={p.left}
          size={p.size}
          height={height}
          speed={p.speed}
          delay={p.delay}
        />
      ))}

      <View style={[styles.vignette, { height }]} />
    </View>
  );
}

function WeatherParticle({
  kind,
  left,
  size,
  height,
  speed,
  delay,
}: {
  kind: Atmosphere['weather'];
  left: number;
  size: number;
  height: number;
  speed: number;
  delay: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, { duration: speed, easing: Easing.linear }),
      -1,
      false,
    );
  }, [delay, progress, speed]);

  const style = useAnimatedStyle(() => {
    const y = progress.value * (height + 40) - 20;
    const x =
      kind === 'snow'
        ? Math.sin((progress.value + delay / 100) * Math.PI * 2) * 18
        : kind === 'rain' || kind === 'storm'
          ? progress.value * -20
          : Math.sin(progress.value * Math.PI) * 8;

    return {
      transform: [{ translateY: y }, { translateX: x }],
      opacity: kind === 'fog' ? 0.12 : 0.55,
    };
  });

  if (kind === 'clear') return null;

  const base =
    kind === 'snow'
      ? styles.snow
      : kind === 'rain' || kind === 'storm'
        ? styles.rain
        : styles.fogDot;

  return (
    <Animated.View
      style={[
        base,
        style,
        {
          left,
          width: kind === 'rain' || kind === 'storm' ? 2 : size,
          height: kind === 'rain' || kind === 'storm' ? size * 4 : size,
          borderRadius: kind === 'snow' ? size : 1,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  sun: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: 43,
    shadowOpacity: 0.45,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  moon: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8E4D9',
    shadowColor: '#E8E4D9',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
  },
  moonCrater: {
    position: 'absolute',
    top: 16,
    left: 18,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(180,176,164,0.35)',
  },
  rain: {
    position: 'absolute',
    top: -20,
    backgroundColor: 'rgba(220,230,240,0.55)',
  },
  snow: {
    position: 'absolute',
    top: -20,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  fogDot: {
    position: 'absolute',
    top: '30%',
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  vignette: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    borderColor: 'rgba(0,0,0,0.12)',
    borderWidth: 0,
  },
});
