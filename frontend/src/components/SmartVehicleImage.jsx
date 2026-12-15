import { useEffect, useState } from 'react';

/**
 * Displays a vehicle photograph fitted cleanly edge-to-edge inside its box.
 * Landscape (4:3 / 3:2) photos render with crisp `object-cover` and no sidebars.
 * Portrait angles (if any appear inside 360° spin) stay centered uncropped
 * while seamlessly feathering into a matching ambient showroom backdrop.
 */
export default function SmartVehicleImage({
  src,
  alt = '',
  className = '',
  style = {},
  draggable = true,
  hoverZoom = false,
}) {
  const [isLandscape, setIsLandscape] = useState(true);

  useEffect(() => {
    setIsLandscape(true);
  }, [src]);

  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      setIsLandscape(naturalWidth / naturalHeight >= 1.15);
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

  // Portrait (3:4) inside a 4:3 box sits horizontally at ~22%..78%; feather across that edge
  const featherMask =
    'linear-gradient(to right, transparent 20%, black 34%, black 66%, transparent 80%)';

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
