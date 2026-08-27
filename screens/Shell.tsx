/**
 * PENDANT — screens/Shell.tsx
 * The main module: a horizontal pager with the darkroom countdown as page
 * one and the gallery pages to its left-swipe. The nav bar rides along the
 * whole way; on the countdown page nothing in it is active — the countdown
 * is home, not a tab.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Nav, { Tab } from './Nav';
import { darkroom, gallery } from '../theme';

// pages: feed · discover · HOME · activity · you — countdown in the middle
const PAGES: (Tab | 'home')[] = ['gallery', 'home', 'you'];
const HOME_INDEX = 1;

export default function Shell({
  live,
  unread,
  onShoot,
  index,
  onIndex,
  renderHome,
  renderGallery,
  renderYou,
}: {
  live: boolean;
  unread: boolean;
  onShoot: () => void;
  index: number;
  onIndex: (i: number) => void;
  renderHome: () => React.ReactNode;
  renderGallery: () => React.ReactNode;
  renderYou: () => React.ReactNode;
}) {
  const W = Dimensions.get('window').width;
  const setIndex = onIndex;
  const sv = useRef<ScrollView>(null);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / W));
  };

  const goTab = (t: Tab) => {
    const i = PAGES.indexOf(t);
    sv.current?.scrollTo({ x: i * W, animated: true });
    setIndex(i);
  };

  useEffect(() => {
    sv.current?.scrollTo({ x: index * W, animated: false });
  }, [index, W]);

  const onDark = index === HOME_INDEX;

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: onDark ? darkroom.bg : gallery.bg }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar barStyle={onDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        ref={sv}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onEnd}
        contentOffset={{ x: HOME_INDEX * W, y: 0 }}
        style={styles.pager}
      >
        <View style={[styles.page, { width: W, backgroundColor: gallery.bg }]}>
          {renderGallery()}
        </View>
        <View style={[styles.page, { width: W, backgroundColor: darkroom.bg }]}>
          {renderHome()}
        </View>
        <View style={[styles.page, { width: W, backgroundColor: gallery.bg }]}>
          {renderYou()}
        </View>
      </ScrollView>

      <Nav
        active={index === HOME_INDEX ? 'none' : (PAGES[index] as Tab)}
        live={live}
        unread={unread}
        onTab={goTab}
        onShoot={onShoot}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pager: { flex: 1 },
  page: { flex: 1 },
});