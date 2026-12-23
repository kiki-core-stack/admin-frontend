<template>
    <data-table-page
        permission-group="ignore"
        time-range-quick-selector-field="createdAt"
        title="安全性紀錄"
        :crud-api="ProfileSecurityEventApi.use()"
        :default-filter="defaultFilter"
        hide-actions-column
        hide-updated-at-column
    >
        <template #filter="{ filter }">
            <filter-time-range-fields
                v-model:end="filter.createdAt.$lt"
                v-model:start="filter.createdAt.$gte"
            />
            <el-form-item label="類型">
                <selector-auth-event-type
                    v-model="filter.type.$in"
                    multiple
                />
            </el-form-item>
        </template>
        <template #table>
            <el-table-column
                label="類型"
                :formatter="formatType"
            />
            <el-table-column
                label="使用因子"
                :formatter="(row: AuthEventData) => row.factor ? t(`enums.auth.factor.${row.factor}`) : ''"
            />
            <el-table-column
                label="IP"
                prop="ip"
            />
            <el-table-column
                label="裝置"
                :formatter="(row: AuthEventData) => parseUserAgentToDeviceInfo(row.userAgent)"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import {
} from '@kcs-project/pack/constants/auth';
import type { AuthEventType } from '@kcs-project/pack/constants/auth';
import type { AuthEventData } from '@kcs-project/pack/types/data/auth';

import { parseUserAgentToDeviceInfo } from '@/libs/user-agent';
import type { GetListFilter } from '@/types/get-list-query';

// Constants/Refs/Variables
const { t } = useI18n();
const defaultFilter = {
    createdAt: {
        $gte: getStartOfDayFromToday(-6),
        $lt: getStartOfDayFromToday(1),
    },
    type: { $in: [] as AuthEventType[] },
} satisfies GetListFilter<AuthEventData>;

// Functions
function formatType(row: AuthEventData) {
    const label = t(`enums.auth.eventType.${row.type}`);
    // Events such as enforcement changes or resets are performed on this account by another admin.
    const isByOther = row.actorRealm !== row.realm || row.actorPrincipalId !== row.principalId;
    return isByOther ? `${label}（由其他管理員操作）` : label;
}
</script>
