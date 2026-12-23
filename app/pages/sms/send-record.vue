<template>
    <data-table-page
        permission-group="sms.sendRecord"
        time-range-quick-selector-field="createdAt"
        title="簡訊發送紀錄"
        :crud-api="SmsSendRecordApi.use()"
        :default-filter="defaultFilter"
        hide-actions-column
    >
        <template #filter="{ filter }">
            <filter-time-range-fields
                v-model:end="filter.createdAt.$lt"
                v-model:start="filter.createdAt.$gte"
            />
        </template>
        <template #table>
            <el-table-column
                label="電話號碼"
                prop="to"
            />
            <el-table-column
                label="內容"
                prop="content"
            />
            <el-table-column
                align="center"
                label="狀態"
                :formatter="(row: SmsSendRecordData) => t(`enums.common.status.${row.status}`)"
            />
            <el-table-column
                label="錯誤原因"
                prop="failureReason"
            />
            <el-table-column
                label="服務商"
                prop="provider.name"
            />
            <el-table-column
                label="外部交易 ID"
                prop="providerTransactionId"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import type { SmsSendRecordData } from '@kcs-project/pack/types/data/sms';

import type { GetListFilter } from '@/types/get-list-query';

// Constants/Refs/Variables
const { t } = useI18n();
const defaultFilter = {
    createdAt: {
        $gte: getStartOfDayFromToday(),
        $lt: getStartOfDayFromToday(1),
    },
} satisfies GetListFilter<SmsSendRecordData>;
</script>
