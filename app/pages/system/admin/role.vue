<template>
    <data-table-page
        v-model:form-data="formData"
        permission-group="admin.role"
        resource-name="管理員身分組"
        title="管理員身分組管理"
        :crud-api="AdminRoleApi.use()"
        :form-rules="formRules"
        :hide-row-delete-btn-rule="(row) => !holdsAllPermissions(row.permissions)"
        :hide-row-edit-btn-rule="(row) => !holdsAllPermissions(row.permissions)"
        admin-audit-columns
        @saved="updateProfileState()"
    >
        <template #table>
            <el-table-column
                label="名稱"
                prop="name"
            />
        </template>
        <template #form>
            <el-form-input
                v-model="formData.name"
                label="名稱"
                prop="name"
            />
            <el-form-item
                label="權限"
                prop="permissions"
            >
                <admin-permission-picker v-model="formData.permissions" />
            </el-form-item>
        </template>
    </data-table-page>
</template>

<script lang="ts" setup>
import type { AdminRoleData } from '@kcs-project/pack/types/data/admin';

// Constants/Refs/Variables
const formData = ref<CrudFormData<AdminRoleData>>({
    name: '',
    permissions: [],
});

const formRules: ElFormRules<CrudFormData<AdminRoleData>> = { name: [createElFormItemRuleWithDefaults('請輸入名稱')] };
</script>
