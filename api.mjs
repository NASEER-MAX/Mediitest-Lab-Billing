import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('./src/app/catalog.constants.ts', import.meta.url), 'utf8');
const catalog = JSON.parse(source.match(/DEFAULT_TESTS: readonly LabTest\[\] = ([\s\S]*);/)[1]);
const port = Number(process.env.PORT || 3001);
const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'GET' && req.url?.split('?')[0] === '/api/tests') {
    res.end(JSON.stringify(catalog));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ message: 'Not found' }));
  }
});
server.listen(port, '127.0.0.1', () => console.log('Catalog API listening on http://127.0.0.1:' + server.address().port));

