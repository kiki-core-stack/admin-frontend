<template>
    <data-table-page
        v-model:form-data="formData"
        permission-group="platform.config"
        resource-name="平台設定"
        title="平台設定"
        :crud-api="PlatformConfigApi.use()"
        admin-audit-columns
    >
        <template #table>
            <el-table-column
                label="設定範圍"
                :formatter="(row: PlatformConfigData) => t(`enums.platform.scope.${row.scope}`)"
            />
        </template>
        <template #form>
            <el-form-item label="設定範圍">
                {{ t(`enums.platform.scope.${formData.scope}`) }}
            </el-form-item>
            <platform-config-form-system
                v-if="formData.scope === PlatformScope.System"
                v-model="formData.config"
            />
            <platform-config-form-auth
                v-else
                :key="formData.scope"
                v-model="formData.config"
                :scope="formData.scope"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import {
    defaultPlatformConfigs,
    PlatformScope,
} from '@kcs-project/pack/constants/platform';
import type { PlatformConfigData } from '@kcs-project/pack/types/data/platform';

import type { PlatformConfigFormData } from '@/types/data/platform';

// Constants/Refs/Variables
const { t } = useI18n();
const formData = ref<PlatformConfigFormData>({
    config: cloneDeep(defaultPlatformConfigs[PlatformScope.System]),
    scope: PlatformScope.System,
});
</script>
