// Bild im Text (Regeln in study/lesson-images.ts):
// - Ziel "storage:lesson-images/<org>/<sha256>.<typ>": beim ersten Anzeigen mit der Anmeldung der App aus dem
//   privaten Bucket geholt (kurzlebige signierte Adresse) und unter Dokumente/lesson-images/<sha256>.<typ>
//   gespeichert. Danach immer aus dieser Datei - auch offline. Der Name ist der Inhalt (SHA-256), daher
//   veraltet die Kopie nie.
// - Anzeige in voller Breite, Seitenverhaeltnis aus dem Bild; Bildunterschrift darunter (auch Alternativtext).
// - Antippen: Vollbild (Modal, die Lektion bleibt mit ihrer Scrollposition stehen) mit Zoom per zwei Fingern,
//   Verschieben, Doppeltipp (2,5-fach / zurueck). Schliessen-Knopf oder Zurueck-Taste (Android).
//   Gesten mit react-native-gesture-handler + react-native-reanimated (schon in der APK enthalten).
// - Anderes Ziel (z. B. lokaler Pfad, nicht gesendet): Hinweis statt Bild.

import { File, Directory, Paths } from 'expo-file-system';
import { Image, type ImageLoadEventData } from 'expo-image';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { supabase } from '@/core/supabase/client';
import { radius, spacing, usePalette } from '@/shared/ui/theme';

import { LESSON_IMAGE_BUCKET, parseStorageSrc } from '../study/lesson-images';

const CACHE_DIR = 'lesson-images';
const MAX_ZOOM = 5;
const DOUBLE_TAP_ZOOM = 2.5;

// Gleiches Bild mehrfach im Text: nur einmal laden
const loading = new Map<string, Promise<string>>();

async function download(objectPath: string, fileName: string): Promise<string> {
  const dir = new Directory(Paths.document, CACHE_DIR);
  dir.create({ intermediates: true, idempotent: true });
  const file = new File(dir, fileName);
  if (file.exists) return file.uri;
  const { data, error } = await supabase.storage.from(LESSON_IMAGE_BUCKET).createSignedUrl(objectPath, 300);
  if (error || !data) throw new Error(error?.message ?? 'signed url');
  const saved = await File.downloadFileAsync(data.signedUrl, file, { idempotent: true });
  return saved.uri;
}

/** Lokale Adresse des Bilds (aus dem Zwischenspeicher oder frisch geladen). */
export function cachedImageUri(src: string): Promise<string> {
  const parsed = parseStorageSrc(src);
  if (!parsed) return Promise.reject(new Error('not a storage image'));
  let promise = loading.get(parsed.fileName);
  if (!promise) {
    promise = download(parsed.objectPath, parsed.fileName);
    // Fehler nicht merken: beim naechsten Anzeigen (z. B. wieder online) neu versuchen
    promise.catch(() => loading.delete(parsed.fileName));
    loading.set(parsed.fileName, promise);
  }
  return promise;
}

type State = { status: 'loading' } | { status: 'ready'; uri: string } | { status: 'error' } | { status: 'unsent' };

export function LessonImage({ src, caption }: { src: string; caption: string }) {
  const { t } = useTranslation();
  const palette = usePalette();
  const [state, setState] = useState<State>(() =>
    parseStorageSrc(src) ? { status: 'loading' } : { status: 'unsent' },
  );
  const [ratio, setRatio] = useState(4 / 3);
  const [zoomed, setZoomed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!parseStorageSrc(src)) return;
    let active = true;
    cachedImageUri(src).then(
      (uri) => active && setState({ status: 'ready', uri }),
      () => active && setState({ status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [src, attempt]);

  const onLoad = (event: ImageLoadEventData) => {
    const { width, height } = event.source;
    if (width > 0 && height > 0) setRatio(width / height);
  };

  const frame = [styles.frame, { borderColor: palette.border, backgroundColor: palette.surface }];
  return (
    <View style={styles.container}>
      {state.status === 'ready' ? (
        <Pressable
          role="button"
          aria-label={`${caption || t('flashcards.richText.image')}. ${t('flashcards.richText.imageOpen')}`}
          onPress={() => setZoomed(true)}
        >
          <Image source={{ uri: state.uri }} style={[frame, { aspectRatio: ratio }]} contentFit="contain" onLoad={onLoad} />
        </Pressable>
      ) : (
        <Pressable
          disabled={state.status !== 'error'}
          onPress={() => {
            setState({ status: 'loading' });
            setAttempt((n) => n + 1);
          }}
          style={[frame, styles.placeholder]}
          role={state.status === 'error' ? 'button' : undefined}
        >
          {state.status === 'loading' ? <ActivityIndicator color={palette.textSecondary} /> : null}
          <Text style={[styles.placeholderText, { color: palette.textSecondary }]}>
            {t(
              state.status === 'loading'
                ? 'flashcards.richText.imageLoading'
                : state.status === 'error'
                  ? 'flashcards.richText.imageError'
                  : 'flashcards.richText.imageUnsent',
            )}
          </Text>
        </Pressable>
      )}
      {caption ? <Text style={[styles.caption, { color: palette.textSecondary }]}>{caption}</Text> : null}
      {state.status === 'ready' ? (
        <ZoomModal visible={zoomed} uri={state.uri} caption={caption} onClose={() => setZoomed(false)} />
      ) : null}
    </View>
  );
}

function ZoomModal({ visible, uri, caption, onClose }: { visible: boolean; uri: string; caption: string; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} onRequestClose={onClose} animationType="fade" statusBarTranslucent>
      {/* Im Modal braucht Android einen eigenen Wurzel-View fuer die Gesten */}
      <GestureHandlerRootView style={styles.zoomRoot}>
        {visible ? <ZoomableImage uri={uri} caption={caption} /> : null}
        <Pressable role="button" onPress={onClose} style={styles.closeButton} hitSlop={12}>
          <Text style={styles.closeText}>{t('flashcards.richText.imageClose')}</Text>
        </Pressable>
        {caption ? <Text style={styles.zoomCaption}>{caption}</Text> : null}
      </GestureHandlerRootView>
    </Modal>
  );
}

function ZoomableImage({ uri, caption }: { uri: string; caption: string }) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);

  const onLayout = (event: LayoutChangeEvent) => {
    width.value = event.nativeEvent.layout.width;
    height.value = event.nativeEvent.layout.height;
  };

  const pinch = usePinchGesture({
    onUpdate: (event) => {
      'worklet';
      scale.value = Math.min(MAX_ZOOM, Math.max(1, savedScale.value * event.scale));
    },
    onDeactivate: () => {
      'worklet';
      savedScale.value = scale.value;
      if (scale.value <= 1) {
        x.value = withTiming(0);
        y.value = withTiming(0);
        savedX.value = 0;
        savedY.value = 0;
      }
    },
  });

  const pan = usePanGesture({
    onUpdate: (event) => {
      'worklet';
      if (scale.value <= 1) return;
      // nicht weiter schieben, als das vergroesserte Bild ueber den Rand ragt
      const maxX = (width.value * (scale.value - 1)) / 2;
      const maxY = (height.value * (scale.value - 1)) / 2;
      x.value = Math.min(maxX, Math.max(-maxX, savedX.value + event.translationX));
      y.value = Math.min(maxY, Math.max(-maxY, savedY.value + event.translationY));
    },
    onDeactivate: () => {
      'worklet';
      savedX.value = x.value;
      savedY.value = y.value;
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onDeactivate: () => {
      'worklet';
      const target = scale.value > 1 ? 1 : DOUBLE_TAP_ZOOM;
      scale.value = withTiming(target);
      savedScale.value = target;
      x.value = withTiming(0);
      y.value = withTiming(0);
      savedX.value = 0;
      savedY.value = 0;
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.zoomArea, animated]} onLayout={onLayout}>
        <Image source={{ uri }} style={styles.zoomImage} contentFit="contain" accessibilityLabel={caption} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: spacing.xs },
  frame: { width: '100%', borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  placeholder: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.md },
  placeholderText: { fontSize: 14, textAlign: 'center' },
  caption: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  zoomRoot: { flex: 1, backgroundColor: '#000000' },
  zoomArea: { flex: 1 },
  zoomImage: { width: '100%', height: '100%' },
  closeButton: {
    position: 'absolute',
    top: spacing.xl + spacing.md,
    end: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  closeText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  zoomCaption: {
    position: 'absolute',
    bottom: spacing.xl,
    start: spacing.md,
    end: spacing.md,
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
});
