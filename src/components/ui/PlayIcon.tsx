// Play points right in every language, like on any player.
export function PlayIcon({ playing, className = "size-8" }: { playing: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      {playing ? <path d="M5 4h5v16H5zM14 4h5v16h-5z" /> : <path d="M6 3l15 9-15 9z" />}
    </svg>
  );
}
