import type { EmailProviderData } from '@kcs-project/pack/types/data/email';
import type {
    SetFieldType,
    SetOptional,
    UnknownRecord,
} from 'type-fest';

export type EmailProviderFormData = SetOptional<
    CrudFormData<
        SetFieldType<EmailProviderData, 'config', UnknownRecord>,
        'cacheKey' | 'usedAt'
    >,
    'code'
>;
