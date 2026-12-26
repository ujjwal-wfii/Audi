/**
 * Optional: set a .glb path to replace the spinning placeholder product on a pedestal.
 * Index 0 = left pedestal, index 1 = right pedestal. Leave null to keep the placeholder.
 */
export const TECH_MODEL_ASSETS: { products: (string | null)[] } = {
	products: [null, null], // e.g. ["/models/tech/drone.glb", "/models/tech/sensor.glb"]
};
