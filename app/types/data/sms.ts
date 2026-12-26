import type { SmsProviderData } from '@kcs-project/pack/types/data/sms';
import type {
    OverrideProperties,
    SetOptional,
    UnknownRecord,
} from 'type-fest';

export type SmsProviderFormData = SetOptional<
    CrudFormData<
        OverrideProperties<
            SmsProviderData,
            {
                config: UnknownRecord;
                priority: null | number;
            }
        >,
        'balance' | 'cacheKey'
    >,
    'code'
>;
