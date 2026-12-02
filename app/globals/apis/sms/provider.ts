import type { SmsProviderData } from '@kcs-project/pack/types/data/sms';

import type { SmsProviderFormData } from '@/types/data/sms';

export class SmsProviderApi extends BaseCrudApi<SmsProviderData, SmsProviderFormData> {
    constructor() {
        super('/api/admin/sms/provider');
    }

    // Public methods
    async refreshBalance(row: SmsProviderData) {
        return await this.postRequest(`/${row.id}/balance/refresh`);
    }
}
