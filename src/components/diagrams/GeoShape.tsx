import type { GeoShapeName } from "../../data/examSchema";

interface GeoShapeProps {
  shape: GeoShapeName;
  size?: number;
  stroke?: string;
  fill?: string;
  strokeWidth?: number;
  className?: string;
}

export function GeoShape({
  shape,
  size = 48,
  stroke = "#1e293b",
  fill = "#ffffff",
  strokeWidth = 2.5,
  className = "",
}: GeoShapeProps) {
  const renderShape = () => {
    switch (shape) {
      case "square":
        return (
          <rect
            x="16"
            y="14"
            width="36"
            height="36"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "rectangle":
        return (
          <rect
            x="8"
            y="18"
            width="52"
            height="28"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "trapezoid":
        // Matches Q19 right trapezoid: vertical left side, shorter top, slanted right side
        return (
          <polygon
            points="10,16 44,16 58,48 10,48"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "parallelogram":
        return (
          <polygon
            points="22,16 60,16 46,48 8,48"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "rhombus":
        return (
          <polygon
            points="34,12 58,32 34,52 10,32"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "triangle":
        return (
          <polygon
            points="34,12 58,50 10,50"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "circle":
        return (
          <circle
            cx="34"
            cy="32"
            r="20"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        );
      case "pentagon":
        return (
          <polygon
            points="34,10 56,26 48,52 20,52 12,26"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "hexagon":
        return (
          <polygon
            points="20,12 48,12 60,32 48,52 20,52 8,32"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 68 64"
      className={className}
      role="img"
      aria-label={shape}
    >
      {renderShape()}
    </svg>
  );
}
