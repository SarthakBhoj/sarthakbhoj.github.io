import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getVoxelMaterials, type VoxelMaterialKey } from './VoxelTextures';

export interface VoxelBoxSpec {
  x: number;
  y: number;
  z: number;
  sx?: number;
  sy?: number;
  sz?: number;
  mat: VoxelMaterialKey;
}

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const _dummy = new THREE.Object3D();

function VoxelBucket({
  materialKey,
  items,
  castShadow,
  receiveShadow,
}: {
  materialKey: VoxelMaterialKey;
  items: VoxelBoxSpec[];
  castShadow: boolean;
  receiveShadow: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => getVoxelMaterials(), []);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;

    const min = new THREE.Vector3(Infinity, Infinity, Infinity);
    const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);

    for (let i = 0; i < items.length; i++) {
      const b = items[i];
      const sx = b.sx ?? 1;
      const sy = b.sy ?? 1;
      const sz = b.sz ?? 1;
      _dummy.position.set(b.x, b.y, b.z);
      _dummy.scale.set(sx, sy, sz);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);

      min.x = Math.min(min.x, b.x - sx * 0.5);
      min.y = Math.min(min.y, b.y - sy * 0.5);
      min.z = Math.min(min.z, b.z - sz * 0.5);
      max.x = Math.max(max.x, b.x + sx * 0.5);
      max.y = Math.max(max.y, b.y + sy * 0.5);
      max.z = Math.max(max.z, b.z + sz * 0.5);
    }

    mesh.instanceMatrix.needsUpdate = true;

    // Accurate tight local bounding volumes enable GPU frustum culling on every bucket!
    mesh.boundingBox = new THREE.Box3(min, max);
    mesh.boundingSphere = new THREE.Sphere();
    mesh.boundingBox.getBoundingSphere(mesh.boundingSphere);
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[UNIT_BOX, mats[materialKey], items.length]}
      castShadow={
        castShadow &&
        materialKey !== 'waterSurface' &&
        materialKey !== 'lanternEmissive' &&
        materialKey !== 'roadAccent'
      }
      receiveShadow={receiveShadow}
      frustumCulled={true}
    />
  );
}

/**
 * Renders voxel box collections using one frustum-culled InstancedMesh
 * per distinct material key, keeping multi-part landmarks to single-digit draw calls.
 */
export function VoxelBatch({
  blocks,
  castShadow = true,
  receiveShadow = true,
}: {
  blocks: VoxelBoxSpec[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const buckets = useMemo(() => {
    const grouped = new Map<VoxelMaterialKey, VoxelBoxSpec[]>();
    for (const b of blocks) {
      let arr = grouped.get(b.mat);
      if (!arr) {
        arr = [];
        grouped.set(b.mat, arr);
      }
      arr.push(b);
    }
    return Array.from(grouped.entries());
  }, [blocks]);

  return (
    <>
      {buckets.map(([matKey, items]) => (
        <VoxelBucket
          key={`${matKey}-${items.length}`}
          materialKey={matKey}
          items={items}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </>
  );
}
