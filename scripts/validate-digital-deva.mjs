// Structural release gate for the actual Blender export; not a visual likeness check.
import { readFile } from 'node:fs/promises';

const file = process.argv[2] || 'public/characters/digital-deva.glb';
const required = [
  'idle', 'blink', 'walkForward', 'walkBackward', 'turnLeft', 'turnRight',
  'waveHello', 'waveGoodbye', 'explain', 'pointLeft', 'pointRight', 'present',
  'thinking', 'smile', 'talking', 'lookCamera', 'lookProject', 'relaxed',
  'transition', 'weightShift',
];
function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  const glb = await readFile(file);
  requireThat(glb.length >= 28, 'Invalid GLB length');
  requireThat(glb.toString('ascii', 0, 4) === 'glTF', 'Missing glTF magic');
  requireThat(glb.readUInt32LE(4) === 2, 'Expected GLB 2');
  requireThat(glb.readUInt32LE(8) === glb.length, 'Declared size does not match file');
  const jsonLength = glb.readUInt32LE(12);
  requireThat(glb.readUInt32LE(16) === 0x4e4f534a, 'First chunk must be JSON');
  requireThat(jsonLength % 4 === 0 && jsonLength <= glb.length - 20, 'Invalid JSON chunk size');
  const data = JSON.parse(glb.toString('utf8', 20, 20 + jsonLength));
  const skinned = (data.nodes ?? []).some(n => {
    const skin = data.skins?.[n.skin];
    const mesh = data.meshes?.[n.mesh];
    return (skin?.joints?.length ?? 0) > 0
      && mesh?.primitives?.some(p => p.attributes?.JOINTS_0 != null && p.attributes?.WEIGHTS_0 != null);
  });
  requireThat(skinned, 'No mesh bound to a usable skin');
  requireThat((data.meshes ?? []).some(mesh => mesh.primitives?.some(p =>
    p.targets?.length > 0)), 'No facial morph targets');
  requireThat((data.materials ?? []).length > 0, 'No glTF materials');
  for (const entry of [...(data.images ?? []), ...(data.buffers ?? [])]) {
    requireThat(!entry.uri || entry.uri.startsWith('data:'), 'External asset URI is not allowed');
  }
  const populated = (data.animations ?? []).filter(a => a.samplers?.length && a.channels?.length);
  const names = new Set(populated.map(a => a.name));
  const missing = required.filter(name => !names.has(name));
  requireThat(!missing.length, 'Missing animation clips: ' + missing.join(', '));
  console.log(JSON.stringify({ file, bytes: glb.length, populatedClips: [...names], skins: data.skins.length }, null, 2));
} catch (error) {
  console.error('Digital Deva asset: ' + error.message);
  process.exitCode = 1;
}
