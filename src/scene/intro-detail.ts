/** Same target character spacing as the tide, compensated for the ocean camera. */
export function introOceanDetail(widthCss: number, zoom: number) {
  const scale = Math.max(0.01, widthCss / 1000 * zoom * 1.03)
  const cellCss = Math.max(6, widthCss / 256)
  const cell = cellCss / scale
  return { cell, font: cell / 0.6, rows: Math.ceil(349 / (cell * 1.42)), scale }
}
