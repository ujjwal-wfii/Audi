import type { LuxuryCorporateConfig } from "./types";

export const luxuryCorporateConfig: LuxuryCorporateConfig = {
	dimensions: { width: 10, height: 4.5, depth: 6 },
	branding: { companyName: "WFII", tagline: "Innovating the Future", logoPath: null },
	colors: {
		primary: "#F5F2EB", secondary: "#FAF9F6", gold: "#C9A15A",
		lightGold: "#E1C48A", walnut: "#70452E", darkWalnut: "#40281C",
		ledStrip: "#FFF1CF", floor: "#E9E6DF", charcoal: "#252525",
		bezel: "#151515", furniture: "#E8DED0", foliage: "#52662B",
	},
	textures: { floorPath: null, woodPath: null },
	screen: { imagePath: null, videoPath: null },
	// Reserved GLB slots: null modelPath renders nothing. Add a public /models/...glb URL later.
	// Positions are local to the pavilion, with Y measured above the platform top.
	furniture: [
		{
			id: "lounge-left", type: "chair", modelPath: null,
			position: [-1.45, 0.015, -0.65], rotation: [0, -0.65, 0],
			scale: [1, 1, 1], visible: true,
		},
		{
			id: "lounge-back", type: "chair", modelPath: null,
			position: [-2.5, 0.015, 0.45], rotation: [0, 0, 0],
			scale: [1, 1, 1], visible: true,
		},
		{
			id: "lounge-right", type: "chair", modelPath: null,
			position: [-3.55, 0.015, -0.65], rotation: [0, 0.65, 0],
			scale: [1, 1, 1], visible: true,
		},
		{
			id: "coffee-table", type: "table", modelPath: null,
			position: [-2.5, 0.015, -0.85], rotation: [0, 0, 0],
			scale: [1, 1, 1], visible: true,
		},
		// Add an optimized plant GLB here when ready; the shared hall plants are unaffected.
		{
			id: "plant-left", type: "plant", modelPath: null,
			position: [4.15, 0, 1.5], rotation: [0, 0, 0],
			scale: [1, 1, 1], visible: true,
		},
		{
			id: "plant-right", type: "plant", modelPath: null,
			position: [-4.15, 0, 1.5], rotation: [0, 0, 0],
			scale: [1, 1, 1], visible: true,
		},
	],
	performance: { maxModelTriangles: 3000, maxModelDrawCalls: 3 },
};
