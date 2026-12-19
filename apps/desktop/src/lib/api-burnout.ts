/**
 * API Burnout - Burnout risk assessment
 */

import { invokeCommand, invokeWithPerfilId } from "./api-client-base";
import type {
	BurnoutRiskResponse,
} from "./api-types";

export async function assessBurnoutRisk(perfil_id: string) {
	return invokeWithPerfilId<BurnoutRiskResponse>("assess_burnout_risk", perfil_id);
}
EOF
git add apps/desktop/src/lib/api-burnout.ts && git commit -m "feat(desktop): add api-burnout.ts

- Burnout API: assessBurnoutRisk

~20 lines in 1 file

Refs: #desktop-infrastructure"
