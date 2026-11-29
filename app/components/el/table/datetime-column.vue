<template>
    <el-table-column
        align="center"
        width="156"
        :formatter="formatDateCell"
        :prop="prop"
    />
</template>

<script lang="ts" setup>
import { get } from 'es-toolkit/compat';
import type { UnknownRecord } from 'type-fest';

interface Props {
    dateFormat?: string;
    emptyText?: string;
    prop?: string;
}

// Define props, models and emits
const props = withDefaults(
    defineProps<Props>(),
    {
        emptyText: '',
        prop: 'createdAt',
    },
);

// Functions
function formatDateCell(row: UnknownRecord) {
    const value = get(row, props.prop) as null | Parameters<typeof formatDate>[0] | undefined;
    if (value === null || value === undefined) return props.emptyText;
    return formatDate(value, props.dateFormat);
}
</script>
