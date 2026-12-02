import type { SmsProviderData } from '@kcs-project/pack/types/data/sms';
import type {
    SetFieldType,
    SetOptional,
    UnknownRecord,
} from 'type-fest';

export type SmsProviderFormData = SetOptional<
    CrudFormData<
        SetFieldType<SmsProviderData, 'config', UnknownRecord>,
        'balance' | 'cacheKey' | 'usedAt'
    >,
    'code'
>;
