import { useMemo } from "react";
import { Text } from "@react-three/drei";
import { TECH_BRAND } from "./branding";
import { TECH_ARCH } from "./techConfig";
import {
	createArchGeometry,
	createArchTrimGeometry,
	createSideWallGeometry,
} from "./architecture";

import type { TechMaterials } from "./materials";
import type { PosterContent, TechLayout } from "./types";
import {
	createLogoTexture,
	createPosterTexture,
	useCanvasAsset,
} from "./textures";

function Poster({
	content,
	mats,
}: {
	content: PosterContent;
	mats: TechMaterials;
}) {
	const tex = useCanvasAsset(
		() =>
			createPosterTexture(
				content,
				TECH_BRAND.name,
				TECH_BRAND.domain,
				TECH_BRAND.edition,
			),
		[content],
	);
	return (
		<group>
			<mesh material={mats.posterFrame}>
				<boxGeometry args={[0.96, 1.66, 0.03]} />
			</mesh>
			<mesh position={[0, 0, 0.018]}>
				<planeGeometry args={[0.9, 1.6]} />
				<meshBasicMaterial map={tex} toneMapped={false} />
			</mesh>
		</group>
	);
}

type Props = {
	layout: TechLayout;
	mats: TechMaterials;
	stallId: string;
	cutaway?: boolean;
};

export default function TechArchitecture({
	layout,
	mats,
	stallId,
	cutaway = false,
}: Props) {
	const { width, height, halfW, backZ, archZ, wallThickness: t } = layout;
	const {
		radius: R,
		leg,
		beam,
		innerRadius: r,
		depth: archDepth,
	} = TECH_ARCH;

	const wallDepth = archZ + 0.05 - backZ; // tucks slightly into the arch
	const wallMidZ = backZ + wallDepth / 2;
	const faceZ = archZ + archDepth + 0.032;

	const sideGeo = useMemo(
		() => createSideWallGeometry(wallDepth, height, t),
		[wallDepth, height, t],
	);
	const archGeo = useMemo(() => createArchGeometry(layout), [layout]);
	const outerTrim = useMemo(
		() =>
			createArchTrimGeometry(
				halfW - 0.015,
				height - 0.015,
				R - 0.015,
				faceZ,
				0.026,
			),
		[halfW, height, R, faceZ],
	);
	const innerTrim = useMemo(
		() =>
			createArchTrimGeometry(
				halfW - leg + 0.015,
				height - beam + 0.015,
				r + 0.015,
				faceZ,
				0.018,
			),
		[halfW, height, leg, beam, r, faceZ],
	);
	const logoTex = useCanvasAsset(
		() => createLogoTexture(TECH_BRAND.name),
		[],
	);

	return (
		<group>
			{/* back wall (always visible) */}
			<mesh
				position={[0, height / 2, backZ + t / 2]}
				material={mats.wall}
			>
				<boxGeometry args={[width, height, t]} />
			</mesh>

			{/* side walls: body + outer logo + inner posters */}
			{([-1, 1] as const).map((side) => {
				const posters =
					side < 0
						? TECH_BRAND.posters.left
						: TECH_BRAND.posters.right;
				return (
					<group key={side} visible={!cutaway}>
						<mesh
							geometry={sideGeo}
							material={mats.wall}
							position={[side * (halfW - t / 2), 0, backZ]}
						/>
						<mesh
							position={[
								side * (halfW + 0.01),
								layout.sideLogoY,
								wallMidZ,
							]}
							rotation={[0, side * (Math.PI / 2), 0]}
						>
							<planeGeometry args={[3.1, 0.78]} />
							<meshBasicMaterial
								map={logoTex}
								transparent
								toneMapped={false}
							/>
						</mesh>
						{posters.map((p, i) => (
							<group
								key={p.title}
								position={[
									side * (halfW - t - 0.015),
									layout.posterY,
									wallMidZ + (i === 0 ? -0.65 : 0.65),
								]}
								rotation={[0, -side * (Math.PI / 2), 0]}
							>
								<Poster content={p} mats={mats} />
							</group>
						))}
					</group>
				);
			})}

			{/* front arch + glowing LED trims */}
			<mesh
				geometry={archGeo}
				material={mats.wall}
				position={[0, 0, archZ]}
			/>
			<mesh geometry={outerTrim} material={mats.cyan} />
			<mesh geometry={innerTrim} material={mats.cyan} />

			{/* brand on the arch beam + stall id */}
			<mesh position={[0, height - beam / 2, faceZ + 0.01]}>
				<planeGeometry args={[3.8, 0.95]} />
				<meshBasicMaterial
					map={logoTex}
					transparent
					toneMapped={false}
				/>
			</mesh>
			<Text
				position={[halfW - 1.5, height - beam / 2, faceZ + 0.02]}
				fontSize={0.34}
				color="#ffffff"
				anchorX="center"
				anchorY="middle"
			>
				{stallId}
			</Text>
		</group>
	);
}
