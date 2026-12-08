"use client";;
import { useEffect, useEffectEvent } from "react";

/**
 * Subscribes `onFrame` to a frame source. The callback can change on every
 * render without resubscribing.
 */
export const useFrameSource = (
  source,
  onFrame,
  {
    enabled = true
  } = {}
) => {
  const handleFrame = useEffectEvent(onFrame);

  useEffect(() => {
    if (!(source && enabled)) {
      return;
    }
    return source.subscribe((frame) => {
      handleFrame(frame);
    });
  }, [source, enabled]);
};
