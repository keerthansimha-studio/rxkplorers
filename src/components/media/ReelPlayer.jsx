import ReactPlayer from 'react-player';

/**
 * react-player wrapper kept in its own module so the player chunk only
 * loads when a reel actually opens. Accepts strictly validated URLs only
 * (see lib/videoUrl.js) — never raw user input.
 */
export default function ReelPlayer({ url, title }) {
  return (
    <div className="h-[70vh] max-h-[560px] w-full bg-night" data-testid="reel-player">
      <ReactPlayer
        src={url}
        controls
        playsInline
        style={{ width: '100%', height: '100%' }}
        aria-label={title}
      />
    </div>
  );
}
