export const computeSnapOffsets = (
  data = [],
  SNAP_INTERVAL,
  visiblePadding
) => {
  return data.map((_, i) => Math.max(i * SNAP_INTERVAL - visiblePadding, 0));
};
