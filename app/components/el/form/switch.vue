<template>
    <el-form-item>
        <template #label>
            <slot name="label" />
        </template>
        <el-switch
            :disabled="disabled"
            :model-value="modelValue"
            @update:model-value="(value) => modelValue = value as boolean"
        />
    </el-form-item>
</template>

<script lang="ts" setup>
interface Props {
    disabled?: boolean;
}

// Define props, models and emits
defineProps<Props>();
const modelValue = defineModel<boolean>({ required: true });
</script>
