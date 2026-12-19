<template>
    <data-table-page
        ref="dataTablePageRef"
        v-model:form-data="formData"
        permission-group="admin.account"
        resource-name="管理員"
        title="管理員管理"
        :crud-api="AdminApi.use()"
        :form-rules="formRules"
        :hide-row-edit-btn-rule="(row) => !isManageable(row)"
        @saved="(row) => row?.id === profileState.id && updateProfileState()"
    >
        <template #table>
            <el-table-column
                label="帳號"
                prop="account"
            />
            <el-table-column
                label="電子郵件"
                prop="email"
            />
            <el-table-confirmable-status-switch-column
                field="enabled"
                label="啟用"
                :confirm-message="(row) => `是否切換 ${row.account} 的啟用狀態？`"
                :crud-api="AdminApi.use()"
                :disabled-condition="(row) => !dataTablePageRef?.can('toggle') || row.id === profileState.id || !isManageable(row)"
                @status-change="dataTablePageRef?.loadData()"
            />
        </template>
        <template #action-btns-append="{ row }">
            <el-action-btn
                v-if="dataTablePageRef?.can('manageSecurity') && isManageable(row)"
                @click="securityDialogRef?.open({
                    id: row.id,
                    name: row.account,
                })"
            >
                安全性
            </el-action-btn>
        </template>
        <template #form="{ editingRow }">
            <el-form-input
                v-model="formData.account"
                label="帳號"
                name="account"
                prop="account"
            />
            <el-form-input
                v-model="formData.email"
                label="電子郵件"
                name="email"
                prop="email"
                type="email"
            />
            <!-- Passwords of existing accounts are reset from the security dialog. -->
            <template v-if="!editingRow">
                <el-form-input
                    v-model="formData.password"
                    autocomplete="new-password"
                    label="密碼"
                    name="password"
                    prop="password"
                    type="password"
                    :rules="[createElFormItemRuleWithDefaults('請輸入密碼')]"
                />
                <el-form-input
                    v-model="formData.confirmPassword"
                    autocomplete="new-password"
                    label="確認密碼"
                    name="confirm-password"
                    prop="confirmPassword"
                    type="password"
                    :rules="[
                        createElFormItemRuleWithDefaults('請輸入確認密碼'),
                        {
                            message: '確認密碼與密碼不一致',
                            validator: (_: unknown, value: string) => value === formData.password,
                        },
                    ]"
                />
            </template>
            <el-form-item
                label="身分組"
                prop="roles"
            >
                <selector-admin-role
                    v-model="formData.roles"
                    value-key="id"
                    :selected-data="formData.roles"
                    multiple
                />
            </el-form-item>
            <el-form-switch
                v-model="formData.enabled"
                label="啟用"
                prop="enabled"
                :disabled="editingRow?.id === profileState.id"
            />
        </template>
        <auth-principal-security-dialog
            ref="securityDialogRef"
            api-base-path="/api/admin/admin"
            @principal-updated="dataTablePageRef?.loadData()"
        />
    </data-table-page>
</template>

<script lang="ts" setup>
import type { AdminData } from '@kcs-project/pack/types/data/admin';

import type { AdminFormData } from '@/types/data/admin';

// Constants/Refs/Variables
const dataTablePageRef = useTemplateRef('dataTablePageRef');
const formData = ref<AdminFormData>({
    account: '',
    confirmPassword: '',
    email: '',
    enabled: false,
    password: '',
    roles: [],
});

const formRules: ElFormRules<AdminFormData> = { account: [createElFormItemRuleWithDefaults('請輸入帳號')] };
const securityDialogRef = useTemplateRef('securityDialogRef');
const profileState = useProfileState();

// Functions
function isManageable(row: AdminData) {
    return holdsAllPermissions(row.roles.flatMap((role) => role.permissions ?? []));
}
</script>
