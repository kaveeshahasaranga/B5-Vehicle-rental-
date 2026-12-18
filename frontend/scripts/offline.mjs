// Produce a self-contained demo from Vite's single-entry build.
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const js = readFileSync('dist' + html.match(/src="([^"]+\.js)"/)[1], 'utf8');
const css = readFileSync('dist' + html.match(/href="([^"]+\.css)"/)[1], 'utf8');
const embedded = css.replace(
  /url\(["']?\/(assets\/[\w.-]+\.jpg)["']?\)/g,
  (_, file) =>
    'url(data:image/jpeg;base64,' +
    readFileSync('dist/' + file).toString('base64') +
    ')',
);
const page = html
  .replace(/<link [^>]+>/g, '')
  .replace(/<script .*?<\/script>/, '')
  .replace('</head>', () => '<style>' + embedded + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script>' + js.replaceAll('</script', '<\\/script') + '</script></body>',
  );
writeFileSync('dist/Rentora.html', page);
