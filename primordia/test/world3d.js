// The 3D world: draws in every place, a tap earns, a drag only turns the camera, traits can be bought, no WebGL falls back to the flat drawing.
const { chromium } = require('playwright'), A = require('assert'), fs = require('fs');
(async () => { const OUT = process.argv[2] || fs.mkdtempSync(require('os').tmpdir() + '/primordia3d-');
  const h = fs.readFileSync(__dirname + '/../web/index.html', 'utf8').replace('<script>{\nconst $', '<script>\nconst $').replace(/\}\n<\/script>(?![\s\S]*<\/script>)/, '\n</script>');
  const run = async gl => { const b = await chromium.launch({ args: gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--disable-gpu', '--disable-3d-apis'] }), p = await b.newPage({ viewport: { width: 360, height: 720 } }), err = []; p.on('pageerror', e => err.push(e.message));
    await p.route('**/*', r => r.fulfill({ contentType: 'text/html', body: h })); await p.goto('http://x.test/');
    await p.evaluate(() => { for (const g of GENS) S.own[g.id] = 20; for (const z of ['val', 'sp', 'evt']) Object.assign(S[z], { own: [9, 7, 5, 4, 2, 1, 1, 1], rank: 6, m: 4e5, t: 12 }); go('main', 'world'); }); await p.waitForTimeout(1500);
    A.equal(await p.evaluate(() => !!w3), gl); const t0 = await p.evaluate(() => S.taps); await p.mouse.click(150, 330); A.equal(await p.evaluate(() => S.taps), t0 + 1, 'tap earns');
    await p.mouse.move(150, 330); await p.mouse.down(); await p.mouse.move(230, 340, { steps: 4 }); await p.mouse.up(); A.equal(await p.evaluate(() => S.taps), t0 + 1, 'drag does not');
    if (gl) for (const v of ['orbit', 'sea', 'coast', 'land', 'val', 'sp', 'evt']) { await p.evaluate(v => ['val', 'sp', 'evt'].includes(v) ? go(v, 'world', null) : (hab = v, go('main', 'world')), v); await p.waitForTimeout(1700); A(await p.evaluate(() => w3.info().triangles > 5000), v); await p.screenshot({ path: `${OUT}/${v}.png` }); }
    await p.evaluate(() => go('val', 'world', 'zone')); await p.waitForTimeout(300); await p.click('[data-t="0"]'); A.deepEqual(await p.evaluate(() => [S.val.cards[0], S.val.t]), [1, 7]); await p.screenshot({ path: `${OUT}/traits${gl ? '' : '2d'}.png` }); A.deepEqual(err, []); await b.close(); };
  await Promise.all([run(true), run(false)]); console.log('3D world ok', OUT); })().catch(e => { console.error(e); process.exit(1); });
