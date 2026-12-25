<template>
    <el-form-item label="開始時間">
        <el-date-picker
            v-model="startAt"
            type="datetime"
            :clearable="false"
            :teleported="false"
        />
    </el-form-item>
    <el-form-item label="結束時間">
        <el-date-picker
            v-model="endAt"
            type="datetime"
            :clearable="false"
            :teleported="false"
        />
    </el-form-item>
</template>

<script lang="ts" setup>
// Define props, models and emits
const endAt = defineModel<Date, string, Date, Date | null>(
    'end',
    {
        required: true,
        set: (value) => value ?? endAt.value,
    },
);

const startAt = defineModel<Date, string, Date, Date | null>(
    'start',
    {
        required: true,
        set: (value) => value ?? startAt.value,
    },
);
</script>
