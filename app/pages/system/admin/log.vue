<template>
    <data-table-page
        permission-group="admin.log"
        time-range-quick-selector-field="createdAt"
        title="管理員日誌"
        :crud-api="AdminLogApi.use()"
        :default-filter="defaultFilter"
        hide-actions-column
        hide-updated-at-column
    >
        <template #filter="{ filter }">
            <filter-time-range-fields
                v-model:end="filter.createdAt.$lt"
                v-model:start="filter.createdAt.$gte"
            />
            <el-form-item label="管理員">
                <selector-admin
                    v-model="filter.admin.$in"
                    value-key="id"
                    multiple
                />
            </el-form-item>
            <el-form-item label="類型">
                <selector-admin-log-type
                    v-model="filter.type.$in"
                    multiple
                />
            </el-form-item>
        </template>
        <template #table>
            <el-table-column
                label="帳號"
                prop="admin.account"
            />
            <el-table-column
                label="類型"
                :formatter="(row: AdminLogData) => t(`enums.admin.logType.${row.type}`)"
            />
            <el-table-column
                label="備註"
                prop="note"
            />
            <el-table-column
                label="IP"
                prop="ip"
            />
            <el-table-column
                label="指紋"
                prop="fingerprint"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import type { AdminLogType } from '@kcs-project/pack/constants/admin';
import type {
    AdminData,
    AdminLogData,
} from '@kcs-project/pack/types/data/admin';

import type { GetListFilter } from '@/types/get-list-query';

// Constants/Refs/Variables
const { t } = useI18n();
const defaultFilter = {
    admin: { $in: [] as AdminData[] },
    createdAt: {
        $gte: getStartOfDayFromToday(),
        $lt: getStartOfDayFromToday(1),
    },
    type: { $in: [] as AdminLogType[] },
} satisfies GetListFilter<AdminLogData>;
</script>
