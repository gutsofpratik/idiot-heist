// Normal vault stock. A comedy event may drop an extra bag during the heist.
export function vaultStock(stage) {
  const index = stage % 9
  const circuit = Math.floor(stage / 9)
  const bags = circuit ? 3 : index < 2 ? 2 : 3
  const bars = circuit ? 6 : [1, 2, 3, 3, 4, 4, 5, 5, 6][index]
  const bag = 1250 + index * 200 + circuit * 450
  const bar = 450 + index * 90 + circuit * 175
  return { bags, bars, bag, bar, total: bags * bag + bars * bar }
}
