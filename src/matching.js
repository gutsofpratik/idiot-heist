const shapes = {
  Rectangle: ['#56cef7', '<rect x="2" y="11" width="44" height="26" rx="3"/>'],
  Square: ['#ff935b', '<rect x="6" y="6" width="36" height="36" rx="3"/>'],
  Diamond: ['#ac8cf8', '<path d="M24 1 45 24 24 47 3 24Z"/>'],
  Circle: ['#ff5675', '<circle cx="24" cy="24" r="20"/>'],
  Triangle: ['#59e2ab', '<path d="M24 2 47 43H1Z"/>'],
  Star: ['#ffcf28', '<path d="m24 1 7 14 16 3-12 11 3 16-14-8-14 8 3-16L1 18l16-3Z"/>'],
}
export function tiles(s) {
  return (
    '<span class="tiles">' +
    s
      .split(' ')
      .map((token) => {
        const shape = shapes[token]
        return shape
          ? '<svg role="img" aria-label="' +
              token +
              '" viewBox="0 0 48 48" fill="' +
              shape[0] +
              '">' +
              shape[1] +
              '</svg>'
          : '<b>' + token + '</b>'
      })
      .join('') +
    '</span>'
  )
}
