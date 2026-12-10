/** Légende des codes du calendrier (F, LD, S, V, SL, C) et des couleurs des barres. */
export function LaneLegend() {
  return (
    <details className="legend-d">
      <summary>Légende</summary>
      <div className="lanecodes">
        <span><b>F</b> footing</span><span><b>LD</b> + lignes droites</span><span><b>S</b> seuil</span>
        <span><b>V</b> VMA</span><span><b>SL</b> sortie longue</span><span><b>C</b> course</span>
      </div>
      <div className="lanekey">
        <span><i className="k-easy" />facile</span><span><i className="k-long" />sortie longue</span><span><i className="k-hard" />intense</span>
      </div>
    </details>
  );
}
