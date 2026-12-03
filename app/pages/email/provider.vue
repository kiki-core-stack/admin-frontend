<template>
    <data-table-page
        ref="dataTablePageRef"
        v-model:form-data="formData"
        permission-group="email.provider"
        resource-name="電子郵件服務商"
        title="電子郵件服務商管理"
        :crud-api="EmailProviderApi.use()"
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
                :formatter="(row: EmailProviderData) => t(`enums.email.providerCode.${row.code}`)"
            />
            <el-table-confirmable-status-switch-column
                field="enabled"
                label="啟用"
                :confirm-message="(row) => `是否切換電子郵件服務商 ${row.name} 的啟用狀態？`"
                :crud-api="EmailProviderApi.use()"
                :disabled-condition="!dataTablePageRef?.can('toggle')"
                @status-change="dataTablePageRef?.loadData()"
            />
            <el-table-column
                align="center"
                label="優先度"
                prop="priority"
                sortable="custom"
            />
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
                        v-for="provider in getEnumNumberValues(EmailProviderCode)"
                        :key="provider"
                        :label="t(`enums.email.providerCode.${provider}`)"
                        :value="provider"
                    />
                </el-select>
            </el-form-item>
            <email-provider-config-form-smtp
                v-if="formData.code === EmailProviderCode.Smtp"
                v-model="formData.config"
            />
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import { EmailProviderCode } from '@kcs-project/pack/constants/email';
import type { EmailProviderData } from '@kcs-project/pack/types/data/email';

import type { EmailProviderFormData } from '@/types/data/email';
import type { GetListFilter } from '@/types/get-list-query';

// Constants/Refs/Variables
const { t } = useI18n();
const dataTablePageRef = useTemplateRef('dataTablePageRef');
const filter = ref({ enabled: true } satisfies GetListFilter<EmailProviderData>);
const formData = ref<EmailProviderFormData>({
    apiProxyUrl: '',
    code: undefined,
    config: {},
    enabled: false,
    name: '',
    priority: 0,
});

const formRules: ElFormRules<EmailProviderFormData> = {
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
</script>
