import { RoundedBox } from '@react-three/drei';
import { RoomTheme } from '../../data/themes';

export function MjolnirDisplay({ theme }: { theme: RoomTheme }) {
  return (
    <group position={[-2.31, 0.76, -2.79]}>
      {/* Low museum plinth with a brushed alloy rim */}
      <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.105, 0.112, 0.024, 40]} />
        <meshStandardMaterial color="#171a20" metalness={0.7} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.0245, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.088, 0.098, 40]} />
        <meshStandardMaterial color="#a98752" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.027, 0]}>
        <cylinderGeometry args={[0.036, 0.043, 0.01, 24]} />
        <meshStandardMaterial color="#343941" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Hand-finished ash haft, leather wrap and pommel */}
      <group>
        <mesh position={[0, 0.122, 0]} castShadow>
          <cylinderGeometry args={[0.011, 0.015, 0.198, 16]} />
          <meshStandardMaterial color="#68452d" roughness={0.62} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0.092, 0]} castShadow>
          <cylinderGeometry args={[0.0145, 0.0145, 0.112, 16]} />
          <meshStandardMaterial color="#252329" roughness={0.86} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[0, 0.045 + i * 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.0138, 0.0012, 6, 18]} />
            <meshStandardMaterial color="#625347" roughness={0.82} />
          </mesh>
        ))}
        <mesh position={[0, 0.031, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.021, 0.022, 16]} />
          <meshStandardMaterial color="#74777b" metalness={0.86} roughness={0.24} />
        </mesh>

        {/* Forged steel head with chamfered cheek plates */}
        <RoundedBox args={[0.18, 0.082, 0.076]} radius={0.014} smoothness={4} position={[0, 0.235, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#aeb5bd" metalness={0.88} roughness={0.25} />
        </RoundedBox>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.071, 0.235, 0]}>
            <RoundedBox args={[0.044, 0.071, 0.079]} radius={0.011} smoothness={4} castShadow receiveShadow>
              <meshStandardMaterial color="#737b84" metalness={0.9} roughness={0.22} />
            </RoundedBox>
            <mesh position={[0, 0, 0.0405]}>
              <boxGeometry args={[0.026, 0.052, 0.0015]} />
              <meshStandardMaterial color="#9da5ad" metalness={0.85} roughness={0.26} />
            </mesh>
          </group>
        ))}

        {/* Small, engraved Nordic maker's mark */}
        <mesh position={[0, 0.235, 0.040]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.027, 0.027, 0.0018]} />
          <meshStandardMaterial color="#4d555d" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.235, 0.041]}>
          <boxGeometry args={[0.006, 0.041, 0.002]} />
          <meshStandardMaterial color={theme.rgbSecondary} emissive={theme.rgbSecondary} emissiveIntensity={0.18} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.235, 0.041]}>
          <boxGeometry args={[0.034, 0.006, 0.002]} />
          <meshStandardMaterial color="#c1c7cc" metalness={0.85} roughness={0.24} />
        </mesh>
      </group>
    </group>
  );
}
