import { useRef, useState, useCallback, useEffect } from "react";

const MIN_WIDTH = 60;
const DEFAULT_CONTENT_PAD = 15;
const DEFAULT_PARENT_NOTIFY_DELAY = 80;
const DEFAULT_PROGRAMMATIC_SUPPRESS_MS = 350;

export default function useTabScroller({
  tabCount = 0,
  contentPad = DEFAULT_CONTENT_PAD,
  parentNotifyDelay = DEFAULT_PARENT_NOTIFY_DELAY,
  programmaticSuppressMs = DEFAULT_PROGRAMMATIC_SUPPRESS_MS,
  minWidth = MIN_WIDTH,
  onTabPress = () => {},
}) {
  const listRef = useRef(null);
  const widthsRef = useRef(new Array(tabCount).fill(null));
  const isUserInteractingRef = useRef(false);
  const suppressAutoRef = useRef(false);
  const scrollXRef = useRef(0);

  const [containerWidth, setContainerWidth] = useState(0);

  // keep widths length in sync
  useEffect(() => {
    if (widthsRef.current.length !== tabCount) {
      widthsRef.current = new Array(tabCount)
        .fill(null)
        .map((v, i) => widthsRef.current[i] ?? v);
    }
  }, [tabCount]);

  const computeOffsetsAndContent = useCallback(() => {
    const w = widthsRef.current;
    const offsets = new Array(w.length);
    let cur = 0;
    for (let i = 0; i < w.length; i++) {
      offsets[i] = cur;
      cur += w[i] || minWidth;
    }
    const contentWidth = cur + contentPad * 2;
    return { offsets, contentWidth };
  }, [contentPad, minWidth]);

  const computeOffsetForIndex = useCallback(
    (index) => {
      const { offsets, contentWidth } = computeOffsetsAndContent();
      const left = offsets[index] ?? 0;
      const width = widthsRef.current[index] ?? minWidth;
      const maxOffset = Math.max(0, contentWidth - containerWidth);

      if (!containerWidth) return { offset: left, maxOffset };

      let offset = left - (containerWidth / 2 - width / 2) + containerWidth / 8;
      if (index === tabCount - 1) return { offset: maxOffset, maxOffset };
      if (index === 0) return { offset: 0, maxOffset };

      return { offset: Math.max(0, Math.min(offset, maxOffset)), maxOffset };
    },
    [containerWidth, computeOffsetsAndContent, minWidth, tabCount]
  );

  const onItemLayout = useCallback(
    (index) => (e) => {
      const w = Math.max(e.nativeEvent.layout.width, minWidth);
      if (widthsRef.current[index] === w) return;
      widthsRef.current[index] = w;
    },
    [minWidth]
  );

  const onContainerLayout = useCallback((e) => {
    const w = e?.nativeEvent?.layout?.width;
    if (typeof w === "number") setContainerWidth(w);
  }, []);

  const onScroll = useCallback((e) => {
    scrollXRef.current = e.nativeEvent?.contentOffset?.x || 0;
  }, []);

  const onScrollBeginDrag = () => (isUserInteractingRef.current = true);
  const onScrollEndDrag = () =>
    setTimeout(() => (isUserInteractingRef.current = false), 50);
  const onMomentumScrollBegin = () => (isUserInteractingRef.current = true);
  const onMomentumScrollEnd = () => (isUserInteractingRef.current = false);

  const scrollToIndex = useCallback(
    (index, animated = true) => {
      if (isUserInteractingRef.current || suppressAutoRef.current) return;
      if (!listRef.current) return;
      const { offset, maxOffset } = computeOffsetForIndex(index);
      const diff = Math.abs(offset - (scrollXRef.current || 0));
      if (diff < 1) return;
      const isLast = index === tabCount - 1;
      const nearMax = Math.abs((scrollXRef.current || 0) - maxOffset) < 1;
      if (isLast && nearMax) return;

      suppressAutoRef.current = true;
      listRef.current.scrollToOffset({ offset, animated });
      setTimeout(
        () => (suppressAutoRef.current = false),
        programmaticSuppressMs
      );
    },
    [computeOffsetForIndex, tabCount, programmaticSuppressMs]
  );

  const handlePress = useCallback(
    (index) => {
      const isLast = index === tabCount - 1;
      const { maxOffset } = computeOffsetForIndex(index);
      const nearMax = Math.abs((scrollXRef.current || 0) - maxOffset) < 1;
      if (isLast && nearMax) {
        onTabPress(index);
        return;
      }

      if (!isUserInteractingRef.current) scrollToIndex(index, true);

      setTimeout(() => {
        onTabPress(index);
        suppressAutoRef.current = true;
        setTimeout(
          () => (suppressAutoRef.current = false),
          programmaticSuppressMs
        );
      }, parentNotifyDelay);
    },
    [
      computeOffsetForIndex,
      onTabPress,
      parentNotifyDelay,
      programmaticSuppressMs,
      scrollToIndex,
      tabCount,
    ]
  );

  return {
    listRef,
    onItemLayout,
    onContainerLayout,
    onScroll,
    onScrollBeginDrag,
    onScrollEndDrag,
    onMomentumScrollBegin,
    onMomentumScrollEnd,
    scrollToIndex,
    handlePress,
    scrollXRef,
    containerWidth,
    widthsRef,
  };
}
