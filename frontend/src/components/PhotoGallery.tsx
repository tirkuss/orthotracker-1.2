import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Modal,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector, ScrollView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { getThumbUri } from '../photos';

const C = {
  surface: '#FFFFFF',
  surface2: '#F2F2EF',
  border: '#E2E2DE',
  text: '#1C1C1A',
  textMuted: '#8A8A85',
  accent: '#6F8E7C',
};

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface Props {
  photos: string[];
  initialLayout?: 'grid' | 'list';
  toggle?: boolean;
  emptyText?: string;
  columns?: number;
}

export const PhotoGallery: React.FC<Props> = ({
  photos,
  initialLayout = 'grid',
  toggle = true,
  emptyText = 'No photos',
  columns = 3,
}) => {
  const [layout, setLayout] = useState<'grid' | 'list'>(initialLayout);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  if (!photos || photos.length === 0) {
    return <Text style={styles.empty}>{emptyText}</Text>;
  }

  const gap = 8;
  const gridSize = Math.floor((SCREEN_W - 32 - gap * (columns - 1)) / columns);

  return (
    <View>
      {toggle && (
        <View style={styles.toggleRow}>
          <Text style={styles.count}>
            {photos.length} photo{photos.length === 1 ? '' : 's'}
          </Text>
          <View style={styles.segCtl}>
            <TouchableOpacity
              style={[styles.segBtn, layout === 'grid' && styles.segBtnActive]}
              onPress={() => setLayout('grid')}
              testID="gallery-toggle-grid"
            >
              <Ionicons name="grid-outline" size={14} color={layout === 'grid' ? C.text : C.textMuted} />
              <Text style={[styles.segTxt, layout === 'grid' && styles.segTxtActive]}>Grid</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, layout === 'list' && styles.segBtnActive]}
              onPress={() => setLayout('list')}
              testID="gallery-toggle-list"
            >
              <Ionicons name="list-outline" size={14} color={layout === 'list' ? C.text : C.textMuted} />
              <Text style={[styles.segTxt, layout === 'list' && styles.segTxtActive]}>List</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {layout === 'grid' ? (
        <FlatList
          data={photos}
          keyExtractor={(uri, i) => `${uri}-${i}`}
          numColumns={columns}
          scrollEnabled={false}
          columnWrapperStyle={{ gap }}
          contentContainerStyle={{ gap }}
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => setViewerIndex(index)} activeOpacity={0.85}>
              <Image
                source={{ uri: getThumbUri(item) }}
                recyclingKey={item}
                contentFit="cover"
                transition={150}
                style={[styles.gridCell, { width: gridSize, height: gridSize }]}
              />
            </TouchableOpacity>
          )}
        />
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(uri, i) => `${uri}-${i}`}
          scrollEnabled={false}
          contentContainerStyle={{ gap: 12 }}
          renderItem={({ item, index }) => (
            <TouchableOpacity onPress={() => setViewerIndex(index)} activeOpacity={0.9} style={styles.listItem}>
              <Image
                source={{ uri: getThumbUri(item) }}
                recyclingKey={item}
                contentFit="contain"
                transition={150}
                style={styles.listImg}
              />
            </TouchableOpacity>
          )}
        />
      )}

      <ImageViewerModal
        photos={photos}
        startIndex={viewerIndex ?? 0}
        visible={viewerIndex !== null}
        onClose={() => setViewerIndex(null)}
      />
    </View>
  );
};

/** Full-screen viewer with horizontal swipe + pinch-to-zoom + pan-while-zoomed. */
const ImageViewerModal: React.FC<{
  photos: string[];
  startIndex: number;
  visible: boolean;
  onClose: () => void;
}> = ({ photos, startIndex, visible, onClose }) => {
  const [page, setPage] = useState(startIndex);
  const scrollRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (visible) {
      setPage(startIndex);
      // Defer to allow ScrollView to mount before scrolling.
      setTimeout(() => {
        scrollRef.current?.scrollTo?.({ x: startIndex * SCREEN_W, animated: false });
      }, 50);
    }
  }, [visible, startIndex]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.viewerRoot}>
        <Pressable style={styles.viewerCloseBtn} onPress={onClose} testID="viewer-close">
          <Ionicons name="close" size={28} color="#fff" />
        </Pressable>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const p = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
            setPage(p);
          }}
        >
          {photos.map((uri, i) => (
            <ZoomableImage key={`${uri}-${i}`} uri={uri} />
          ))}
        </ScrollView>

        <View style={styles.viewerFooter} pointerEvents="none">
          <Text style={styles.viewerFooterTxt}>
            {page + 1} / {photos.length}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

/** Single image with pinch-zoom + pan-when-zoomed. Double-tap to reset. */
const ZoomableImage: React.FC<{ uri: string }> = ({ uri }) => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      const next = Math.max(1, Math.min(savedScale.value * e.scale, 5));
      scale.value = next;
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value <= 1.02) {
        scale.value = withTiming(1);
        tx.value = withTiming(0);
        ty.value = withTiming(0);
        savedScale.value = 1;
        savedTx.value = 0;
        savedTy.value = 0;
      }
    });

  const pan = Gesture.Pan()
    .averageTouches(true)
    .onUpdate((e) => {
      if (scale.value <= 1) return;
      tx.value = savedTx.value + e.translationX;
      ty.value = savedTy.value + e.translationY;
    })
    .onEnd(() => {
      savedTx.value = tx.value;
      savedTy.value = ty.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = withTiming(1);
        tx.value = withTiming(0);
        ty.value = withTiming(0);
        savedScale.value = 1;
        savedTx.value = 0;
        savedTy.value = 0;
      } else {
        scale.value = withTiming(2.5);
        savedScale.value = 2.5;
      }
    });

  const composed = Gesture.Simultaneous(pinch, pan, doubleTap);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <View style={styles.zoomPage}>
      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.zoomBox, animStyle]}>
          <Image source={{ uri }} contentFit="contain" style={styles.zoomImg} transition={120} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  empty: { color: C.textMuted, fontSize: 13, lineHeight: 18 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  count: { color: C.textMuted, fontSize: 12, fontWeight: '600' },
  segCtl: { flexDirection: 'row', backgroundColor: C.surface2, borderRadius: 10, padding: 3, gap: 2 },
  segBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
  segBtnActive: { backgroundColor: C.surface },
  segTxt: { fontSize: 12, color: C.textMuted, fontWeight: '600' },
  segTxtActive: { color: C.text },
  gridCell: { borderRadius: 12, backgroundColor: C.surface2 },
  listItem: { backgroundColor: C.surface2, borderRadius: 14, overflow: 'hidden' },
  listImg: { width: '100%', aspectRatio: 4 / 3 },
  viewerRoot: { flex: 1, backgroundColor: '#000' },
  viewerCloseBtn: { position: 'absolute', top: 40, right: 20, padding: 10, zIndex: 10 },
  viewerFooter: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  viewerFooterTxt: { color: '#fff', fontSize: 13, opacity: 0.85, fontWeight: '600' },
  zoomPage: { width: SCREEN_W, height: SCREEN_H, alignItems: 'center', justifyContent: 'center' },
  zoomBox: { width: SCREEN_W, height: SCREEN_H * 0.85 },
  zoomImg: { width: '100%', height: '100%' },
});
