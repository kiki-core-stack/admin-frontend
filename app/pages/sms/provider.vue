<template>
    <data-table-page
        ref="dataTablePageRef"
        v-model:form-data="formData"
        permission-group="sms.provider"
        resource-name="簡訊服務商"
        title="簡訊服務商管理"
        :crud-api="SmsProviderApi.use()"
        :filter="processedFilter"
        :form-rules="formRules"
    >
        <template #toolbar-prepend>
            <filter-form
                v-if="dataTablePageRef?.can('list')"
                v-model="filter"
                class="pb-1 pl-1"
                @submit.prevent="dataTablePageRef?.loadData()"
            >
                <el-form-item label="僅顯示已啟用">
                    <el-switch v-model="filter.enabled" />
                </el-form-item>
            </filter-form>
        </template>
        <template #table>
            <el-table-column
                label="名稱"
                prop="name"
            />
            <el-table-column
                align="center"
                label="服務商"
                :formatter="(row: SmsProviderData) => t(`enums.sms.providerCode.${row.code}`)"
            />
            <el-table-confirmable-status-switch-column
                field="enabled"
                label="啟用"
                :confirm-message="(row) => `是否切換簡訊服務商 ${row.name} 的啟用狀態？`"
                :crud-api="SmsProviderApi.use()"
                :disabled-condition="!dataTablePageRef?.can('toggle')"
                @status-change="dataTablePageRef?.loadData()"
            />
            <el-table-column
                align="center"
                label="優先度"
                prop="priority"
                sortable="custom"
            />
            <!-- @vue-generic {SmsProviderData} -->
            <el-table-column
                align="center"
                label="點數"
            >
                <template #default="{ row }">
                    <span
                        v-if="refreshingBalanceRowIds.has(row.id)"
                        v-loading="true"
                        class="inline-block h-10 w-24"
                        element-loading-text="取得中…"
                    />
                    <el-tooltip
                        v-else-if="dataTablePageRef?.can('refreshBalance')"
                        content="點擊刷新點數"
                    >
                        <el-link
                            :underline="false"
                            @click="refreshBalance(row)"
                        >
                            {{ row.balance || '點擊取得' }}
                        </el-link>
                    </el-tooltip>
                    <span v-else>{{ row.balance || '—' }}</span>
                </template>
            </el-table-column>
            <el-table-column
                label="建立管理員帳號"
                prop="createdByAdmin.account"
            />
            <el-table-column
                label="編輯管理員帳號"
                prop="editedByAdmin.account"
            />
        </template>
        <template #form="{ editingRow }">
            <el-form-input
                v-model="formData.name"
                label="名稱"
                prop="name"
            />
            <el-form-item
                label="優先度"
                prop="priority"
            >
                <el-filtered-input-number
                    v-model="formData.priority"
                    :max="2147483647"
                    :min="-2147483648"
                    :precision="0"
                />
            </el-form-item>
            <el-form-input
                v-model="formData.apiProxyUrl"
                label="API Proxy 網址"
                prop="apiProxyUrl"
            />
            <el-form-switch
                v-model="formData.enabled"
                label="啟用"
                prop="enabled"
            />
            <el-form-item
                label="服務商"
                prop="code"
            >
                <el-select
                    v-model="formData.code"
                    :disabled="!!editingRow"
                    :teleported="false"
                >
                    <el-option
                        v-for="provider in getEnumNumberValues(SmsProviderCode)"
                        :key="provider"
                        :label="t(`enums.sms.providerCode.${provider}`)"
                        :value="provider"
                    />
                </el-select>
            </el-form-item>
            <sms-provider-config-form-tw-sms
                v-if="formData.code === SmsProviderCode.TwSms"
                v-model="formData.config"
            />
            <sms-provider-config-form-mitake
                v-else-if="formData.code === SmsProviderCode.Mitake"
                v-model="formData.config"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import { SmsProviderCode } from '@kcs-project/pack/constants/sms';
import type { SmsProviderData } from '@kcs-project/pack/types/data/sms';

import type { SmsProviderFormData } from '@/types/data/sms';
import type { GetListFilter } from '@/types/get-list-query';

// Constants/Refs/Variables
const { t } = useI18n();
const dataTablePageRef = useTemplateRef('dataTablePageRef');
const filter = ref({ enabled: true } satisfies GetListFilter<SmsProviderData>);
const formData = ref<SmsProviderFormData>({
    apiProxyUrl: '',
    code: undefined,
    config: {},
    enabled: false,
    name: '',
    priority: 0,
});

const refreshingBalanceRowIds = ref(new Set<string>());

const formRules: ElFormRules<SmsProviderFormData> = {
    code: [
        createElFormItemRuleWithDefaults(
            '請選擇服務商',
            {
                trigger: 'change',
                type: 'integer',
            },
        ),
    ],
    name: [createElFormItemRuleWithDefaults('請輸入名稱')],
};

// Computed properties
const processedFilter = computed(() => ({ enabled: filter.value.enabled || undefined }));

// Functions
async function refreshBalance(row: SmsProviderData) {
    if (refreshingBalanceRowIds.value.has(row.id)) return;
    refreshingBalanceRowIds.value.add(row.id);
    try {
        // Errors are reported by the API interceptor; the previous balance stays on screen.
        const response = await SmsProviderApi.use().refreshBalance(row);
        if (!response.data.success) return;
        ElNotification.success('已更新點數');
        dataTablePageRef.value?.loadData();
    } finally {
        refreshingBalanceRowIds.value.delete(row.id);
    }
}
</script>
