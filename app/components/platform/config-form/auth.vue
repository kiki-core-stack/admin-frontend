<template>
    <platform-config-form-auth-fields
        v-model="config.auth"
        prop-prefix="config.auth"
    />
</template>

<script lang="ts" setup>
import { defaultPlatformConfigs } from '@kcs-project/pack/constants/platform';
import type { PlatformScope } from '@kcs-project/pack/constants/platform';
import type { UnknownRecord } from 'type-fest';

import type { PlatformAuthConfigFormData } from '@/types/data/platform';

type AuthConfigFormData = Record<'auth', PlatformAuthConfigFormData>;
type AuthPlatformScope = Exclude<PlatformScope, PlatformScope.System>;

// Define props, models and emits
const props = defineProps<{
    modelValue: UnknownRecord;
    scope: AuthPlatformScope;
}>();

const emit = defineEmits<{ (e: 'update:modelValue', config: AuthConfigFormData): void }>();

// Constants/Refs/Variables
const config = useConfigFormModel<AuthConfigFormData>(
    props,
    emit,
    defaultPlatformConfigs[props.scope],
);
</script>
