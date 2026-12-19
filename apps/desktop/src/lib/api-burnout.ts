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
