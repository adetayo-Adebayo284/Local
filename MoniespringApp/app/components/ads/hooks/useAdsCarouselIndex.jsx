import { useEffect, useState } from "react";

export default function useAdsCarouselIndex(listRef, cardWidth, spacing) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setTimeout(() => {
      listRef.current?.scrollToOffset({
        offset: activeIndex * (cardWidth + spacing),
        animated: false,
      });
    }, 50);
  }, []);

  const onMomentumScrollEnd = (ev) => {
    const index = Math.round(
      ev.nativeEvent.contentOffset.x / (cardWidth + spacing)
    );
    setActiveIndex(index);
  };

  return { activeIndex, onMomentumScrollEnd };
}
