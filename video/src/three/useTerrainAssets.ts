// Loads the processed DEM (float32) and the CTX texture once per render tab.
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';

export type TerrainAssets = {
  dem: Float32Array;
  ctx: THREE.Texture;
};

let cache: Promise<TerrainAssets> | null = null;

const load = (): Promise<TerrainAssets> => {
  if (cache) return cache;
  const demP = fetch(staticFile('assets/data/jezero-dem-500.f32'))
    .then((r) => {
      if (!r.ok) throw new Error(`DEM fetch failed: ${r.status}`);
      return r.arrayBuffer();
    })
    .then((b) => new Float32Array(b));
  const texP = new Promise<THREE.Texture>((resolve, reject) => {
    new THREE.TextureLoader().load(staticFile('assets/data/jezero-ctx-2048.jpg'), resolve, undefined, reject);
  });
  cache = Promise.all([demP, texP]).then(([dem, ctx]) => {
    if (dem.length !== 500 * 500) throw new Error(`DEM has ${dem.length} samples, expected 250000`);
    ctx.colorSpace = THREE.SRGBColorSpace;
    ctx.anisotropy = 8;
    ctx.generateMipmaps = true;
    ctx.minFilter = THREE.LinearMipmapLinearFilter;
    return {dem, ctx};
  });
  return cache;
};

export const useTerrainAssets = (): TerrainAssets | null => {
  const [assets, setAssets] = useState<TerrainAssets | null>(null);
  const [handle] = useState(() => delayRender('Loading DEM and CTX texture'));
  useEffect(() => {
    load()
      .then((a) => {
        setAssets(a);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [handle]);
  return assets;
};
