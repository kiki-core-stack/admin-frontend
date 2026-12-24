<template>
    <el-form-switch
        v-model="auth.twoFactorRequired"
        label="強制所有帳號使用雙重驗證"
        :prop="`${propPrefix}.twoFactorRequired`"
    />
    <el-form-item
        label="閒置逾時（分鐘）"
        :prop="`${propPrefix}.session.idleTimeoutSeconds`"
        :rules="[createElFormItemRuleWithDefaults('請輸入閒置逾時', { type: 'integer' })]"
    >
        <el-filtered-input-number
            v-model="idleTimeoutMinutes"
            :max="maxTimeoutMinutes"
            :min="1"
            :precision="0"
        />
    </el-form-item>
    <el-form-item
        label="登入有效期限（分鐘）"
        :prop="`${propPrefix}.session.absoluteTimeoutSeconds`"
        :rules="[createElFormItemRuleWithDefaults('請輸入登入有效期限', { type: 'integer' })]"
    >
        <el-filtered-input-number
            v-model="absoluteTimeoutMinutes"
            :max="maxTimeoutMinutes"
            :min="5"
            :precision="0"
        />
    </el-form-item>
    <el-form-item
        label="同時登入裝置上限"
        :prop="`${propPrefix}.maxSessions`"
    >
        <el-filtered-input-number
            v-model="auth.maxSessions"
            placeholder="不限制"
            :max="100"
            :min="1"
            :precision="0"
            clearable
        />
    </el-form-item>
    <el-form-switch
        v-model="auth.qrCodeLoginEnabled"
        label="開放 QR Code 登入"
        :prop="`${propPrefix}.qrCodeLoginEnabled`"
    />
    <el-form-switch
        v-model="auth.qrCodeLoginApprovalRequiresVerification"
        label="核准 QR Code 登入前需驗證身分"
        :disabled="!auth.qrCodeLoginEnabled"
        :prop="`${propPrefix}.qrCodeLoginApprovalRequiresVerification`"
    />
</template>

<script lang="ts" setup>
import type { PlatformAuthConfigFormData } from '@/types/data/platform';

interface Props {
    /**
     * Form `prop` path of the auth config, e.g. `config.auth`.
     */
    propPrefix: string;
}

// Define props, models and emits
defineProps<Props>();
const auth = defineModel<PlatformAuthConfigFormData>({ required: true });

// Constants/Refs/Variables
const maxTimeoutMinutes = 525600;

// Functions
function createMinutesModel(field: keyof PlatformAuthConfigFormData['session']) {
    return computed({
        get: () => {
            const seconds = auth.value.session[field];
            return seconds === null ? null : Math.round(seconds / 60);
        },
        set: (minutes: null | number) => auth.value.session[field] = minutes === null ? null : minutes * 60,
    });
}

// Computed properties
const absoluteTimeoutMinutes = createMinutesModel('absoluteTimeoutSeconds');
const idleTimeoutMinutes = createMinutesModel('idleTimeoutSeconds');
</script>
