import type { EmailProviderData } from '@kcs-project/pack/types/data/email';
import type {
    OverrideProperties,
    SetOptional,
    UnknownRecord,
} from 'type-fest';

export type EmailProviderFormData = SetOptional<
    CrudFormData<
        OverrideProperties<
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
