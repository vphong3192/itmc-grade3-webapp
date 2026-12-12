import type { TableDiagramSpec } from "../../data/examSchema";

interface TableDiagramProps {
  spec: TableDiagramSpec;
}

export function TableDiagram({ spec }: TableDiagramProps) {
  const {
    headers,
    groupHeaders,
    rows,
    footerRow,
    highlightCells = [],
    highlightRows = [],
    captionVi,
  } = spec;

  const isCellHighlighted = (rIdx: number, cIdx: number) =>
    highlightCells.some(([r, c]) => r === rIdx && c === cIdx);

  const isRowHighlighted = (rIdx: number) => highlightRows.includes(rIdx);

  return (
    <figure className="flex flex-col items-center gap-2 w-full overflow-x-auto">
      <table className="border-collapse border-2 border-slate-800 bg-white text-sm sm:text-base shadow-sm rounded-sm overflow-hidden">
        <thead>
          {groupHeaders && groupHeaders.length > 0 ? (
            <>
              <tr className="bg-slate-100 text-slate-900">
                {groupHeaders.map((gh, idx) => (
                  <th
                    key={idx}
                    colSpan={gh.colSpan}
                    className="border border-slate-700 px-3 py-2 font-bold text-center"
                  >
                    {gh.label}
                  </th>
                ))}
              </tr>
              <tr className="bg-slate-100 text-slate-900">
                {headers.map((header, idx) => (
                  <th
                    key={idx}
                    className="border border-slate-700 px-3 py-2 font-bold text-center"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </>
          ) : (
            <tr className="bg-slate-100 text-slate-900">
              {headers.map((header, idx) => (
                <th
                  key={idx}
                  className="border border-slate-700 px-4 py-2 font-bold text-center"
                >
                  {header}
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {rows.map((row, rIdx) => {
            const rowHi = isRowHighlighted(rIdx);
            return (
              <tr
                key={rIdx}
                className={rowHi ? "bg-amber-50" : "bg-white hover:bg-slate-50"}
              >
                {row.map((cell, cIdx) => {
                  const cellHi = isCellHighlighted(rIdx, cIdx);
                  return (
                    <td
                      key={cIdx}
                      className={`border border-slate-700 px-4 py-2 text-center ${
                        cellHi ? "bg-amber-200 font-bold text-amber-950" : ""
                      }`}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {footerRow && (
            <tr className="bg-slate-100 font-bold text-slate-900">
              {footerRow.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="border-t-2 border-slate-800 border-x border-slate-700 px-4 py-2 text-center"
                >
                  {cell}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
      {captionVi && (
        <figcaption className="text-sm text-slate-600 text-center">
          {captionVi}
        </figcaption>
      )}
    </figure>
  );
}
