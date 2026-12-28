// npm run models -- <game> [name]: games/<game>/blender/export/*.glb -> public/games/<game>/models/*.glb (meshopt, resampled clips, WebP textures), then verifies nothing was lost.
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, resample } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const facts = d => { const r = d.getRoot(); let tris = 0, morphs = 0; for (const m of r.listMeshes()) for (const p of m.listPrimitives()) { tris += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3; morphs += p.listTargets().length; } return { clips: r.listAnimations().map(a => a.getName()).sort().join(','), morphs, tris, names: r.listMeshes().flatMap(m => m.getExtras().targetNames ?? []).join(',') }; };
const [game, only] = process.argv.slice(2); if (!game) { console.error('Which game? For example: npm run models -- five-more-minutes'); process.exit(1); }
const from = `games/${game}/blender/export/`, to = `public/games/${game}/models/`; mkdirSync(to, { recursive: true });
await Promise.all(readdirSync(from).filter(f => f.endsWith('.glb') && (!only || f.includes(only))).map(async f => {
  const d = await io.read(from + f), a = facts(d);
  await d.transform(resample({ tolerance: 2e-4 }), dedup(), prune({ keepAttributes: true, keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 8 }));
  await io.write(to + f, d); const b = facts(await io.read(to + f)), kb = p => Math.round(statSync(p + f).size / 1024);
  const same = JSON.stringify(a) === JSON.stringify(b);
  console.log(f.padEnd(16), `${kb(from)} -> ${kb(to)} KB`, `${b.tris} tris, ${b.morphs} morphs, ${b.clips ? b.clips.split(',').length : 0} clips`, same ? 'OK' : `LOST DATA ${JSON.stringify([a, b])}`); if (!same) process.exitCode = 1;
}));
