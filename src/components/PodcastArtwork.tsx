import Image from "next/image";

// Artwork is decorative next to the title, so alt="" unless it stands alone.
export function PodcastArtwork({
  src,
  alt = "",
  size,
  className = "",
}: {
  src: string;
  alt?: string;
  size: number;
  className?: string;
}) {
  const box = `shrink-0 border-[3px] border-ink bg-white ${className}`;
  if (!src) {
    return (
      <span aria-hidden={alt ? undefined : true} role={alt ? "img" : undefined} aria-label={alt || undefined} className={`${box} grid place-items-center text-4xl`} style={{ width: size, height: size }}>
        🎙️
      </span>
    );
  }
  return <Image src={src} alt={alt} width={size} height={size} className={`${box} object-cover`} style={{ width: size, height: size }} />;
}
