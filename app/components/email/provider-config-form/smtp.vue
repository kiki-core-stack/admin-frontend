<template>
    <el-form-input
        v-model="config.host"
        label="主機位址"
        prop="config.host"
        :rules="[createElFormItemRuleWithDefaults('請輸入主機位址')]"
    />
    <el-form-item
        label="Port"
        prop="config.port"
        :rules="[createElFormItemRuleWithDefaults('請輸入 Port', { type: 'integer' })]"
    >
        <el-filtered-input-number
            v-model="config.port"
            :max="65535"
            :min="1"
            :precision="0"
        />
    </el-form-item>
    <el-form-input
        v-model="config.username"
        label="帳號"
        prop="config.username"
    />
    <el-form-input
        v-model="config.password"
        label="密碼"
        prop="config.password"
    />
    <el-form-switch
        v-model="config.secure"
        label="啟用 SSL"
        prop="config.secure"
    />
    <el-form-switch
        v-model="config.tls.required"
        label="啟用 TLS"
        prop="config.tls.required"
    />
    <el-form-switch
        v-model="config.tls.rejectUnauthorized"
        class="mb-0!"
        label="拒絕 TLS 自簽名憑證"
        prop="config.tls.rejectUnauthorized"
    />
</template>

<script lang="ts" setup>
import type { EmailProviderCode } from '@kcs-project/pack/constants/email';
import type { EmailProviderConfigInputByCode } from '@kcs-project/pack/types/email';
import type {
    SetFieldType,
    UnknownRecord,
} from 'type-fest';

type SmtpConfigFormData = Required<SetFieldType<EmailProviderConfigInputByCode[EmailProviderCode.Smtp], 'port', null | number>>;

// Define props, models and emits
const props = defineProps<{ modelValue: UnknownRecord }>();
const emit = defineEmits<{ (e: 'update:modelValue', config: SmtpConfigFormData): void }>();

// Constants/Refs/Variables
const config = useConfigFormModel<SmtpConfigFormData>(
    props,
    emit,
    {
        host: '',
        password: '',
        port: 25,
        secure: false,
        tls: {
            rejectUnauthorized: true,
            required: true,
        },
        username: '',
    },
);
</script>
