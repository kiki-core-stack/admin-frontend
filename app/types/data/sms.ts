import type { SmsProviderData } from '@kcs-project/pack/types/data/sms';
import type {
    Merge,
    SetOptional,
    UnknownRecord,
} from 'type-fest';

export type SmsProviderFormData = SetOptional<
    CrudFormData<
        Merge<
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
