import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	transpilePackages: [
		"@rvallecano/shared",
		"@rvallecano/domain",
		"@rvallecano/cqrs",
		"@rvallecano/event-bus",
	],
};

export default nextConfig;
