import { useEffect, useState } from 'react';

/**
 * Displays a vehicle photograph fitted cleanly inside a fixed box without
 * blank sidebars. Landscape photos cover edge-to-edge; portrait/square photos
 * stay uncropped while an ambient blurred extension of the same photo fills
 * both sides seamlessly.
 */
export default function SmartVehicleImage({
  src,
  alt = '',
  className = '',
  style = {},
  draggable = true,
  hoverZoom = false,
}) {
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    setIsLandscape(false);
  }, [src]);

  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      setIsLandscape(naturalWidth / naturalHeight >= 1.2);
    }
  };

  if (isLandscape) {
    return (
      <img
        src={src}
        alt={alt}
        draggable={draggable}
        onLoad={handleLoad}
        style={style}
        className={`w-full h-full object-cover object-center ${
          hoverZoom ? 'group-hover:scale-105 transition-transform duration-500' : ''
        } ${className}`}
      />
    );
  }

  const featherMask =
    'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)';

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl brightness-95 saturate-110 pointer-events-none select-none ${
          hoverZoom ? 'group-hover:scale-125 transition-transform duration-500' : ''
        }`}
      />
      <img
        src={src}
        alt={alt}
        draggable={draggable}
        onLoad={handleLoad}
        style={{
          WebkitMaskImage: featherMask,
          maskImage: featherMask,
          ...style,
        }}
        className={`relative z-10 w-full h-full object-contain object-center ${
          hoverZoom ? 'group-hover:scale-105 transition-transform duration-500' : ''
        } ${className}`}
      />
    </div>
  );
}
