"use client";;
import { mergeProps } from "@base-ui/react/merge-props";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from "react";

import {
  VolumeControl,
  VolumeControlMute,
  VolumeControlSlider,
} from "@/components/ui/volume-control";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { useFrameSource } from "@/hooks/use-frame-source";
import { clamp } from "@/lib/decibels";
import { formatTime } from "@/lib/time";
import { cn } from "@/lib/utils";

const DEFAULT_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SEEK_STEP = 5;
const SEEK_LARGE_STEP = 15;
const VOLUME_STEP = 0.05;

const AudioPlayerContext = createContext(null);

const useAudioPlayerPart = (part) => {
  const context = useContext(AudioPlayerContext);
  if (!context) {
    throw new Error(`${part} must be used inside AudioPlayer.`);
  }
  return context;
};

/** The player controller of the surrounding `AudioPlayer`. */
export const useAudioPlayerContext = () => useAudioPlayerPart("useAudioPlayerContext").player;

const InternalPlayer = ({
  options,
  children
}) => {
  const player = useAudioPlayer(options);
  return <>{children(player)}</>;
};

const isEditable = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

const inSliderTarget = (target) =>
  target.getAttribute("type") === "range" ||
  target.getAttribute("role") === "slider";

/** The player action for a key, or null to let the key through. */
const shortcutFor = (event, player) => {
  const target = event.target;
  const seekAmount = event.shiftKey ? SEEK_LARGE_STEP : SEEK_STEP;
  const togglesPlayback = !(target.tagName === "BUTTON" || isEditable(target));
  const sliderKeys = !inSliderTarget(target);
  const actions = {
    " ": togglesPlayback ? () => player.toggle() : null,
    ArrowDown: sliderKeys
      ? () => player.setVolume(clamp(player.volume - VOLUME_STEP, 0, 1))
      : null,
    ArrowLeft: sliderKeys
      ? () => player.seek(player.currentTime - seekAmount)
      : null,
    ArrowRight: sliderKeys
      ? () => player.seek(player.currentTime + seekAmount)
      : null,
    ArrowUp: sliderKeys
      ? () => player.setVolume(clamp(player.volume + VOLUME_STEP, 0, 1))
      : null,
    End: () => player.seek(player.duration),
    Home: () => player.seek(0),
    k: togglesPlayback ? () => player.toggle() : null,
    m: () => player.setMuted(!player.muted),
  };
  return actions[event.key] ?? null;
};

const PlayerRoot = ({
  player,
  onPrevious,
  onNext,
  onTimeUpdate,
  shortcuts,
  className,
  children,
  onKeyDown,
  ...props
}) => {
  const { currentTime } = player;
  const contextValue = useMemo(() => ({ onNext, onPrevious, player }), [onNext, onPrevious, player]);

  // Reports time changes, not every render of a parent with an inline
  // callback.
  const reportTime = useEffectEvent((time) => {
    onTimeUpdate?.(time);
  });

  useEffect(() => {
    reportTime(currentTime);
  }, [currentTime]);

  const handleKeyDown = (event) => {
    onKeyDown?.(event);
    if (
      !shortcuts ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey
    ) {
      return;
    }
    const action = shortcutFor(event, player);
    if (action) {
      event.preventDefault();
      action();
    }
  };

  return (
    <AudioPlayerContext.Provider value={contextValue}>
      <div
        className={cn(
          "group/audio-player flex flex-wrap items-center gap-x-3 gap-y-2 outline-none",
          className
        )}
        data-ended={player.status === "ended" ? "" : undefined}
        data-error={player.status === "error" ? "" : undefined}
        data-loading={player.status === "loading" ? "" : undefined}
        data-muted={player.muted ? "" : undefined}
        data-paused={player.playing ? undefined : ""}
        data-playing={player.playing ? "" : undefined}
        data-slot="audio-player"
        onKeyDown={handleKeyDown}
        role="group"
        {...props}
      >
        {children}
      </div>
    </AudioPlayerContext.Provider>
  );
};

export const AudioPlayer = ({
  player,
  src,
  autoPlay,
  loop,
  volume,
  muted,
  playbackRate,
  preload,
  crossOrigin,
  onPlay,
  onPause,
  onEnded,
  onError,
  shortcuts = true,
  ...props
}) => {
  if (player) {
    return <PlayerRoot player={player} shortcuts={shortcuts} {...props} />;
  }
  return (
    <InternalPlayer
      options={{
        autoPlay,
        crossOrigin,
        loop,
        muted,
        onEnded,
        onError,
        onPause,
        onPlay,
        playbackRate,
        preload,
        src,
        volume,
      }}
    >
      {(internal) => (
        <PlayerRoot player={internal} shortcuts={shortcuts} {...props} />
      )}
    </InternalPlayer>
  );
};

export const AudioPlayerArtwork = ({
  className,
  alt = "",
  ...props
}) => (
  <img
    alt={alt}
    className={cn(
      "bg-muted size-12 shrink-0 rounded-lg object-cover",
      className
    )}
    data-slot="audio-player-artwork"
    {...props}
  />
);

export const AudioPlayerTitle = ({
  className,
  ...props
}) => (
  <span
    className={cn("truncate text-sm font-medium", className)}
    data-slot="audio-player-title"
    {...props}
  />
);

export const AudioPlayerDescription = ({
  className,
  ...props
}) => (
  <span
    className={cn("text-muted-foreground truncate text-xs", className)}
    data-slot="audio-player-description"
    {...props}
  />
);

export const AudioPlayerControls = ({
  className,
  ...props
}) => (
  <div
    className={cn("flex items-center gap-1", className)}
    data-slot="audio-player-controls"
    {...props}
  />
);

const buttonClass =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-40 [&_svg:not([class*='size-'])]:size-4";

const usePlayerButton = (
  slot,
  label,
  onClick,
  {
    render,
    className,
    children,
    ...props
  },
  options = {}
) =>
  useRender({
    defaultTagName: "button",
    props: mergeProps({
      "aria-label": label,
      children: children ?? <span className="text-xs">{label}</span>,
      className: cn(buttonClass, !children && "w-auto px-2.5", className),
      disabled: options.disabled,
      onClick,
      type: "button",
    }, props),
    render,
    state: { slot, ...options.state },
  });

export const AudioPlayerPlay = ({
  children,
  className,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerPlay");
  const loading = player.status === "loading";
  const content =
    typeof children === "function"
      ? children({ loading, playing: player.playing })
      : children;
  return usePlayerButton(
    "audio-player-play",
    player.playing ? "Pause" : "Play",
    () => {
      player.toggle();
    },
    {
      children: content,
      className: cn(
        "bg-primary text-primary-foreground hover:bg-primary/85 size-10",
        className
      ),
      ...props,
    },
    {
      disabled: player.status === "idle" || player.status === "error",
      state: { loading, playing: player.playing },
    }
  );
};

export const AudioPlayerPrevious = (props) => {
  const { onPrevious } = useAudioPlayerPart("AudioPlayerPrevious");
  return usePlayerButton(
    "audio-player-previous",
    "Previous",
    () => onPrevious?.(),
    props,
    {
      disabled: !onPrevious,
    }
  );
};

export const AudioPlayerNext = (props) => {
  const { onNext } = useAudioPlayerPart("AudioPlayerNext");
  return usePlayerButton("audio-player-next", "Next", () => onNext?.(), props, {
    disabled: !onNext,
  });
};

export const AudioPlayerSkipBack = ({
  seconds = 10,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerSkipBack");
  return usePlayerButton(
    "audio-player-skip-back",
    `Back ${seconds} seconds`,
    () => player.seek(player.currentTime - seconds),
    props
  );
};

export const AudioPlayerSkipForward = ({
  seconds = 10,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerSkipForward");
  return usePlayerButton(
    "audio-player-skip-forward",
    `Forward ${seconds} seconds`,
    () => player.seek(player.currentTime + seconds),
    props
  );
};

export const AudioPlayerSeek = ({
  step = SEEK_STEP,
  largeStep = SEEK_LARGE_STEP,
  className,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerSeek");
  const [time, setTime] = useState(player.currentTime);
  const [dragValue, setDragValue] = useState(null);
  const duration = player.duration || 0;

  useFrameSource(player.time, (next) => {
    if (dragValue === null) {
      setTime(next);
    }
  });

  const value = dragValue ?? time;
  const bufferedPercent =
    duration > 0 ? clamp(player.buffered / duration, 0, 1) * 100 : 0;

  return (
    <SliderPrimitive.Root
      className={cn(
        "relative flex min-w-24 flex-1 touch-none items-center select-none",
        className
      )}
      data-slot="audio-player-seek"
      disabled={duration === 0}
      largeStep={largeStep}
      max={Math.max(duration, 0.001)}
      min={0}
      onValueChange={(next) => setDragValue(next)}
      onValueCommitted={(next) => {
        player.seek(next);
        setTime(next);
        setDragValue(null);
      }}
      step={0.01}
      value={clamp(value, 0, Math.max(duration, 0.001))}
      {...props}
    >
      <SliderPrimitive.Control className="relative flex h-4 w-full items-center px-1.5 before:absolute before:inset-x-0 before:-inset-y-1.5 pointer-coarse:before:-inset-y-3">
        <SliderPrimitive.Track
          className="bg-input/90 relative h-[2.5px] w-130 grow rounded-full"
          data-slot="audio-player-seek-track"
        >
          <div
            className="bg-muted-foreground/25 absolute inset-y-0 left-0 w-(--buffered) rounded-full"
            data-slot="audio-player-seek-buffered"
            style={{
              "--buffered": `${bufferedPercent}%`
            }}
          />
          <SliderPrimitive.Indicator
            className="bg-primary rounded-full"
            data-slot="audio-player-seek-range"
          />
          <SliderPrimitive.Thumb
            aria-label="Seek"
            className="bg-background ring-foreground/15 hover:ring-ring/30 focus-visible:ring-ring/40 block size-3 shrink-0 rounded-full shadow-sm ring-1 outline-hidden transition-[box-shadow] hover:ring-4 focus-visible:ring-4"
            data-slot="audio-player-seek-thumb"
            getAriaValueText={() =>
              `${formatTime(value)} of ${formatTime(duration)}`
            }
            onKeyDown={(event) => {
              const amount = event.shiftKey ? largeStep : step;
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                player.seek(
                  value + (event.key === "ArrowRight" ? amount : -amount)
                );
              }
            }}
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
};

const defaultTimeFormat = (
  seconds,
  type
) => formatTime(seconds, { remaining: type === "remaining" });

export const AudioPlayerTime = ({
  type = "current",
  format = defaultTimeFormat,
  className,
  style,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerTime");
  // As wide as the longest time this track can show, so it never shifts.
  const timeWidth = Math.max(
    format(0, type).length,
    format(player.duration, type).length
  );
  let seconds = player.currentTime;
  if (type === "duration") {
    seconds = player.duration;
  } else if (type === "remaining") {
    seconds = Math.max(0, player.duration - player.currentTime);
  }
  return (
    <span
      className={cn(
        "text-muted-foreground inline-block min-w-(--audio-player-time-width) text-end font-mono text-xs whitespace-nowrap tabular-nums",
        className
      )}
      data-slot="audio-player-time"
      data-type={type}
      style={
        {
          "--audio-player-time-width": `${timeWidth}ch`,
          ...style
        }
      }
      {...props}
    >
      {format(seconds, type)}
    </span>
  );
};

export const AudioPlayerVolume = ({
  children,
  className,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerVolume");
  return (
    <VolumeControl
      className={cn("w-32", className)}
      data-slot="audio-player-volume"
      muted={player.muted}
      onMutedChange={(value) => player.setMuted(value)}
      onValueChange={(value) => player.setVolume(value)}
      value={player.volume}
      {...props}
    >
      {children ?? (
        <>
          <VolumeControlMute />
          <VolumeControlSlider />
        </>
      )}
    </VolumeControl>
  );
};

export const AudioPlayerRate = ({
  rates = DEFAULT_RATES,
  children,
  ...props
}) => {
  const { player } = useAudioPlayerPart("AudioPlayerRate");
  const index = rates.indexOf(player.playbackRate);
  const next = rates[(index + 1) % rates.length] ?? 1;
  return usePlayerButton(
    "audio-player-rate",
    `Playback speed ${player.playbackRate}×`,
    () => player.setPlaybackRate(next),
    {
      children: children ?? (
        <span
          className="inline-block min-w-(--rate-width) text-center font-mono text-xs tabular-nums"
          style={
            {
              "--rate-width": `${Math.max(...rates.map((rate) => `${rate}×`.length))}ch`
            }
          }
        >
          {player.playbackRate}×
        </span>
      ),
      ...props,
      className: cn("w-auto px-2", props.className),
    }
  );
};

export const AudioPlayerLoop = (props) => {
  const { player } = useAudioPlayerPart("AudioPlayerLoop");
  return usePlayerButton(
    "audio-player-loop",
    player.loop ? "Loop on" : "Loop off",
    () => player.setLoop(!player.loop),
    {
      "aria-pressed": player.loop,
      ...props,
      className: cn(
        "aria-pressed:bg-muted aria-pressed:text-primary",
        props.className
      ),
    },
    { state: { looping: player.loop } }
  );
};
