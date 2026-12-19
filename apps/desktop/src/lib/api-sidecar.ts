/**
 * API Sidecar - Sidecar management
 */

import { invokeCommand, invokeWithInput } from "./api-client-base";
import type {
	SidecarStatus,
} from "./api-types";

export async function startSidecars() {
	return invokeCommand<SidecarStatus[]>("start_sidecars");
}

export async function stopSidecars() {
	return invokeCommand<SidecarStatus[]>("stop_sidecars");
}

export async function getSidecarStatus() {
	return invokeCommand<SidecarStatus[]>("get_sidecar_status");
}

export async function restartSidecar(name: string) {
	return invokeWithInput<SidecarStatus>("restart_sidecar", { name });
}
EOF
git add apps/desktop/src/lib/api-sidecar.ts && git commit -m "feat(desktop): add api-sidecar.ts

- Sidecar API: startSidecars, stopSidecars, getSidecarStatus, restartSidecar

~30 lines in 1 file

Refs: #desktop-infrastructure"
