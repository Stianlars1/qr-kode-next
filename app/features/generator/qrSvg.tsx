"use client";
import { useMemo } from "react";
import {
  CornerStyle,
  Excavation,
  ModuleShape,
  buildFindersPath,
  buildModulesPath,
  createMatrix,
} from "./qrRender";
import type { ErrorLevel } from "./qrUtils";

/* Quiet zone på 4 moduler er minimum etter QR-standarden. */
const QUIET_MODULES = 4;
const LOGO_FRACTION = 0.2;

interface QrSvgProps {
  value: string;
  level: ErrorLevel;
  size: number;
  quietZone: boolean;
  fgColor: string;
  moduleShape: ModuleShape;
  cornerStyle: CornerStyle;
  logo: string | null;
}

export const QrSvg = ({
  value,
  level,
  size,
  quietZone,
  fgColor,
  moduleShape,
  cornerStyle,
  logo,
}: QrSvgProps) => {
  const rendered = useMemo(() => {
    const matrix = createMatrix(value, level);
    const margin = quietZone ? QUIET_MODULES : 0;
    const dim = matrix.size + margin * 2;
    const logoSide = dim * LOGO_FRACTION;
    /* Modulene under logoen fjernes (excavate) i stedet for å ligge bak.
       Excavation dekker kun selve logo-rekten - større utgraving spiser av
       feilkorrigeringsmarginen og gjør koden uskannbar. */
    const excavation: Excavation | undefined = logo
      ? {
          x: (matrix.size - logoSide) / 2,
          y: (matrix.size - logoSide) / 2,
          w: logoSide,
          h: logoSide,
        }
      : undefined;
    return {
      viewBox: `${-margin} ${-margin} ${dim} ${dim}`,
      background: { x: -margin, y: -margin, dim },
      modulesPath: buildModulesPath(matrix, moduleShape, excavation),
      findersPath: buildFindersPath(matrix, cornerStyle),
      logoRect: {
        x: (matrix.size - logoSide) / 2,
        y: (matrix.size - logoSide) / 2,
        side: logoSide,
      },
    };
  }, [value, level, quietZone, moduleShape, cornerStyle, logo]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={rendered.viewBox}
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering={moduleShape === "square" ? "crispEdges" : "auto"}
      aria-hidden="true"
    >
      <rect
        x={rendered.background.x}
        y={rendered.background.y}
        width={rendered.background.dim}
        height={rendered.background.dim}
        fill="#FFFFFF"
      />
      <path d={rendered.modulesPath} fill={fgColor} />
      <path d={rendered.findersPath} fill={fgColor} fillRule="evenodd" />
      {logo && (
        <image
          href={logo}
          x={rendered.logoRect.x}
          y={rendered.logoRect.y}
          width={rendered.logoRect.side}
          height={rendered.logoRect.side}
          preserveAspectRatio="xMidYMid meet"
        />
      )}
    </svg>
  );
};
