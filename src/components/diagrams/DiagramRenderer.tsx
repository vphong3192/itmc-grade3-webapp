import type { DiagramSpec } from "../../data/examSchema";
import { resolveAssetUrl } from "../../utils/assets";
import { BarModelDiagram } from "./BarModelDiagram";
import { ClockDiagram } from "./ClockDiagram";
import { GridDiagram } from "./GridDiagram";
import { NumberLineDiagram } from "./NumberLineDiagram";
import { PictureChartDiagram } from "./PictureChartDiagram";
import { ShapeSequenceDiagram } from "./ShapeSequenceDiagram";
import { TableDiagram } from "./TableDiagram";

interface DiagramRendererProps {
  spec: DiagramSpec;
  className?: string;
}

export function DiagramRenderer({ spec, className = "" }: DiagramRendererProps) {
  return (
    <div className={`w-full flex justify-center ${className}`}>
      {(() => {
        switch (spec.type) {
          case "clock":
            return <ClockDiagram spec={spec} />;
          case "table":
            return <TableDiagram spec={spec} />;
          case "picture-chart":
            return <PictureChartDiagram spec={spec} />;
          case "grid":
            return <GridDiagram spec={spec} />;
          case "shape-sequence":
            return <ShapeSequenceDiagram spec={spec} />;
          case "number-line":
            return <NumberLineDiagram spec={spec} />;
          case "bar-model":
            return <BarModelDiagram spec={spec} />;
          case "svg":
            return (
              <figure className="flex flex-col items-center gap-2">
                <img
                  src={resolveAssetUrl(spec.src)}
                  alt={spec.altVi || spec.altEn}
                  width={spec.width}
                  height={spec.height}
                  className="max-w-full h-auto rounded-lg bg-white p-2 border border-slate-200"
                />
                {spec.captionVi && (
                  <figcaption className="text-sm text-slate-600 text-center">
                    {spec.captionVi}
                  </figcaption>
                )}
              </figure>
            );
        }
      })()}
    </div>
  );
}
