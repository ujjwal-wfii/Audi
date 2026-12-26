import { RoundedBox, Text } from "@react-three/drei";
import type { StallVisualProps } from "../../../lib/expo/layout/stallTypes";
import InnovationTheme from "../../../lib/expo/pavilions/innovationTheme/InnovationTheme";
import { Suspense } from "react";
import ExpoModel from "../world/ExpoModel";
import LuxuryCorporateStall from "@/lib/expo/pavilions/luxury-corporate/LuxuryCorporateStall";
import TechStall from "@/lib/expo/pavilions/techTheme/TechStall";
import AxisStall from "@/lib/expo/pavilions/AxisStall/AxisStall";
// import { Suspense } from "react";
// import ExpoModel from "../world/ExpoModel";

export default function LargeStall({
	stall,
	rotationY,
	size,
	color,
}: StallVisualProps) {
	if (stall.id === "L2" || stall.id === "L4") {
		return (
			<InnovationTheme
				stall={stall}
				rotationY={rotationY}
				size={size}
				color={color}
			/>
		);
	}
	if (stall.id === "L1") {
		return (
			<LuxuryCorporateStall
				stall={stall}
				rotationY={rotationY}
				size={size}
				color={color}
			/>
		);
	}
	if (stall.id === "L3") {
		return (
			<TechStall
				stall={stall}
				rotationY={rotationY}
				size={size}
				color={color}
			/>
		);
	}
	if (stall.id === "L5") {
		return (
			<AxisStall
				stall={stall}
				rotationY={rotationY}
				size={size}
				color={color}
			/>
		);
	}

	const [width, height, depth] = size;
	const wallHeight = Math.min(3.8, height - 0.7);
	const fasciaHeight = height - wallHeight;
	const frontZ = depth / 2;
	const backZ = -depth / 2;
	const leftX = -width / 2;
	const rightX = width / 2;

	return (
		<group rotation={[0, rotationY, 0]}>
			<mesh position={[0, wallHeight / 2, backZ + 0.05]}>
				<boxGeometry args={[width, wallHeight, 0.1]} />
				<meshStandardMaterial color="#eeeeF0" />
			</mesh>
			<mesh position={[leftX + 0.05, wallHeight / 2, 0]}>
				<boxGeometry args={[0.1, wallHeight, depth]} />
				<meshStandardMaterial color="#e4e4e7" />
			</mesh>
			<mesh position={[rightX - 0.05, wallHeight / 2, 0]}>
				<boxGeometry args={[0.1, wallHeight, depth]} />
				<meshStandardMaterial color="#e4e4e7" />
			</mesh>
			<mesh position={[0, wallHeight + fasciaHeight / 2, frontZ - 0.05]}>
				<boxGeometry args={[width, fasciaHeight, 0.16]} />
				<meshStandardMaterial color={color} />
			</mesh>
			<mesh position={[0, wallHeight + fasciaHeight / 2, backZ + 0.05]}>
				<boxGeometry args={[width, fasciaHeight, 0.16]} />
				<meshStandardMaterial color={color} />
			</mesh>
			<mesh position={[leftX + 0.05, wallHeight + fasciaHeight / 2, 0]}>
				<boxGeometry args={[0.16, fasciaHeight, depth]} />
				<meshStandardMaterial color={color} />
			</mesh>
			<mesh position={[rightX - 0.05, wallHeight + fasciaHeight / 2, 0]}>
				<boxGeometry args={[0.16, fasciaHeight, depth]} />
				<meshStandardMaterial color={color} />
			</mesh>
			<mesh position={[0, 0.45, frontZ - 0.35]}>
				<boxGeometry args={[Math.min(2.4, width - 0.4), 0.84, 0.65]} />
				<meshStandardMaterial color="#d3d3d3" roughness={0.62} />
			</mesh>
			<RoundedBox
				position={[0, 0.91, frontZ - 0.35]}
				args={[Math.min(2.54, width - 0.24), 0.12, 0.76]}
				radius={0.045}
				smoothness={3}
			>
				<meshStandardMaterial color="#d3d3d3" roughness={0.34} />
			</RoundedBox>
			<Text
				position={[0, height - 0.35, frontZ + 0.05]}
				fontSize={0.8}
				color="#ffffff"
				anchorX="center"
				anchorY="middle"
			>
				{stall.id}
			</Text>
		</group>
	);
}
// {
// }

// {
// 	/* <Suspense fallback={null}>
// 			<ExpoModel
// 				url="/models/exhibition/stall-draco.glb"
// 				position={[0, 0, 0]}
// 				fitSize={[width - 0.2, height - 0.2, depth - 0.2]}
// 			/>
// 		</Suspense> */
// }
