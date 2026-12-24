import type { EmailProviderData } from '@kcs-project/pack/types/data/email';
import type {
    Merge,
    SetOptional,
    UnknownRecord,
} from 'type-fest';

export type EmailProviderFormData = SetOptional<
    CrudFormData<
        Merge<
            EmailProviderData,
            {
                config: UnknownRecord;
                priority: null | number;
            }
        >,
        'cacheKey'
    >,
    'code'
>;
