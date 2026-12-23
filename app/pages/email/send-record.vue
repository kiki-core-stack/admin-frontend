<template>
    <data-table-page
        permission-group="email.sendRecord"
        time-range-quick-selector-field="createdAt"
        title="電子郵件發送紀錄"
        :crud-api="EmailSendRecordApi.use()"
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
                label="收件者"
                prop="to"
            />
            <el-table-column
                label="主旨"
                prop="subject"
            />
            <el-table-column
                label="內容"
                prop="content"
            />
            <el-table-column
                align="center"
                label="狀態"
                :formatter="(row: EmailSendRecordData) => t(`enums.common.status.${row.status}`)"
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
                label="寄件者"
                prop="from"
            />
            <el-table-column
                label="外部交易 ID"
                prop="providerTransactionId"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import type { EmailSendRecordData } from '@kcs-project/pack/types/data/email';

import type { GetListFilter } from '@/types/get-list-query';

// Constants/Refs/Variables
const { t } = useI18n();
const defaultFilter = {
    createdAt: {
        $gte: getStartOfDayFromToday(),
        $lt: getStartOfDayFromToday(1),
    },
} satisfies GetListFilter<EmailSendRecordData>;
</script>
