import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { getStudioMaterials } from '../../materials';
import { useWorldStore } from '../../systems/useWorldStore';

/**
 * Dual-monitor workstation setup on the desk. Displays a crisp 3D standby
 * telemetry screen while standing, and illuminates into active coding mode
 * when the visitor sits in the chair.
 */
export function Monitor() {
  const mat = useMemo(() => getStudioMaterials(), []);
  const seatedState = useWorldStore((s) => s.seatedState);
  const nearChair = useWorldStore((s) => s.nearWorkstationChair);

  const isSeatedOrSitting = seatedState !== 'standing';
  const showCodeOverlay = seatedState === 'seated';

  return (
    <group position={[0, 0.84, -4.48]} name="workstation-monitors">
      {/* Dual Monitor Desk Mount Stand */}
      <mesh position={[0, 0.24, -0.08]} castShadow material={mat.graphite}>
        <boxGeometry args={[0.14, 0.48, 0.14]} />
      </mesh>
      <mesh position={[0, 0.02, -0.04]} castShadow material={mat.graphite}>
        <boxGeometry args={[0.54, 0.04, 0.36]} />
      </mesh>

      {/* Primary Wide Coding Display (Center) */}
      <group position={[0, 0.56, 0]}>
        <mesh castShadow material={mat.graphite}>
          <boxGeometry args={[1.64, 0.92, 0.06]} />
        </mesh>
        <mesh
          position={[0, 0, 0.036]}
          material={isSeatedOrSitting ? mat.warmGlow : nearChair ? mat.amberGlow : mat.concreteDark}
        >
          <planeGeometry args={[1.54, 0.82]} />
        </mesh>

        {/* Subtle 3D Standby Screen Readout before sitting */}
        {!showCodeOverlay && (
          <Html
            position={[0, 0, 0.045]}
            transform
            distanceFactor={2.6}
            style={{ pointerEvents: 'none' }}
          >
            <div className="flex h-[200px] w-[375px] flex-col justify-between border border-[#d95427]/60 bg-[#141518] p-4 text-[#f6f3ed]">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#d95427]">SARTHAK.CODE // JAVA 17</span>
                <span className="text-[#78c091]">READY</span>
              </div>
              <div>
                <p className="font-mono text-[10px] text-[#f6f3ed]/50 uppercase">
                  Active Challenge
                </p>
                <p className="font-display mt-1 text-lg font-bold">
                  01 / Two Sum
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#f6f3ed]/65">
                  3 sample test cases · Sandbox execution ready
                </p>
              </div>
              <div className="border-t border-white/12 pt-2 font-mono text-[9px] text-[#f6f3ed]/55 uppercase">
                Approach chair &amp; press [E] to sit and begin
              </div>
            </div>
          </Html>
        )}
      </group>

      {/* Secondary Vertical Reference Display (Left) */}
      <group position={[-1.22, 0.56, 0.14]} rotation={[0, 0.34, 0]}>
        <mesh castShadow material={mat.graphite}>
          <boxGeometry args={[0.62, 0.94, 0.05]} />
        </mesh>
        <mesh
          position={[0, 0, 0.03]}
          material={isSeatedOrSitting ? mat.accentOrangeEmissive : mat.concreteDark}
        >
          <planeGeometry args={[0.54, 0.84]} />
        </mesh>
      </group>
    </group>
  );
}
