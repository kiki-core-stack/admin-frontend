import type { PlatformScope } from '@kcs-project/pack/constants/platform';
import type { AdminData } from '@kcs-project/pack/types/data/admin';
import type {
    PlatformConfigData,
    PlatformIpAccessPolicyData,
} from '@kcs-project/pack/types/data/platform';
import type { PlatformAuthConfig } from '@kcs-project/pack/types/platform';
import type {
    SetFieldType,
    UnknownRecord,
} from 'type-fest';

export type PlatformAuthConfigFormData = SetFieldType<
    PlatformAuthConfig,
    'session',
    Record<keyof PlatformAuthConfig['session'], null | number>
>;

export type PlatformConfigFormData = CrudFormData<SetFieldType<PlatformConfigData, 'config', UnknownRecord>>;
export type PlatformIpAccessPolicyFormData = CrudFormData<PlatformIpAccessPolicyListItemData>;
export type PlatformIpAccessPolicyListItemData = SetFieldType<
    PlatformIpAccessPolicyData,
    'targets',
    PlatformIpAccessPolicyTargetData[]
>;

export interface PlatformIpAccessPolicyTargetData {
    principalIds: Array<Partial<AdminData>> | null;
    scope: PlatformScope;
}
