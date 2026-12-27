// Turn the production build into a portable page for file:// play.
import { readFileSync as read, writeFileSync as write } from 'node:fs'
const data = (file, type) => 'data:' + type + ';base64,' + read('dist/' + file).toString('base64')
let html = read('dist/index.html', 'utf8')
const asset = (path) => read('dist/' + path, 'utf8')
html = html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/, (_, file) => {
  const css = asset(file)
    .replaceAll(
      /url\(\/?assets\/([^")]+\.woff2)\)/g,
      (_, f) => 'url(' + data('assets/' + f, 'font/woff2') + ')',
    )
    .replace('/cover.png', data('cover.png', 'image/png'))
  return '<style>' + css + '</style>'
})
html = html.replace(/<script type="module"[^>]*src="\/([^"]+)"[^>]*><\/script>/, (_, file) => {
  const code = asset(file)
    .replace('./heist.mp3', data('heist.mp3', 'audio/mpeg'))
    .replaceAll('</script', '<\\/script')
  return '<script type="module">' + code + '</script>'
})
if (html.includes('/assets/') || !html.includes('data:font/woff2') || !html.includes('data:audio/mpeg'))
  throw Error('Unresolved build assets')
write('Idiot Heist.html', html)
