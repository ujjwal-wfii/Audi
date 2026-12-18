"use client";

import type { StallVisualProps } from "../../layout/stallTypes";
import InnovationArchitecture from "./InnovationArchitecture";
import InnovationCanopy from "./InnovationCanopy";
import InnovationFloor from "./InnovationFloor";

export default function InnovationTheme({
	stall,
	rotationY,
	size,
}: StallVisualProps) {
	const [width, , depth] = size;
	const deckHeight = 0.15;

	return (
		<group rotation={[0, rotationY, 0]}>
			<InnovationFloor
				width={width}
				depth={depth}
				deckHeight={deckHeight}
			/>
			<InnovationArchitecture stallId={stall.id} />
			<InnovationCanopy />
		</group>
	);
}
