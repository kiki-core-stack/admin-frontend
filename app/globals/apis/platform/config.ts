import type { PlatformConfigData } from '@kcs-project/pack/types/data/platform';

import type { PlatformConfigFormData } from '@/types/data/platform';

export class PlatformConfigApi extends BaseCrudApi<PlatformConfigData, PlatformConfigFormData> {
    constructor() {
        super('/api/admin/platform/config');
    }
}
