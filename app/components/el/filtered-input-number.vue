<template>
    <el-input-number
        :model-value="modelValue"
        @beforeinput="filterInput"
        @update:model-value="(value) => modelValue = value ?? null"
    >
        <template
            v-if="clearable && modelValue !== null"
            #suffix
        >
            <nuxt-icon
                class="el-input__icon el-input__clear"
                name="mdi:close-circle-outline"
                @click.stop="modelValue = null"
                @mousedown.prevent
            />
        </template>
    </el-input-number>
</template>

<script lang="ts" setup>
// Define props, models and emits
defineProps<{ clearable?: boolean }>();
// Emits null while the input is empty, even without `clearable`; a required field needs a form rule.
const modelValue = defineModel<null | number>({ required: true });

// Constants/Refs/Variables
const attrs = useAttrs();

// Functions
function filterInput(event: InputEvent) {
    if (!event.data) return;

    // Only block characters the bound min / precision would reject; scientific notation and plus signs never apply.
    const blockedChars = new Set([
        '+',
        'E',
        'e',
    ]);

    if (Number(attrs.min) >= 0) blockedChars.add('-');
    if (Number(attrs.precision) === 0) blockedChars.add('.');
    for (const char of event.data) {
        if (blockedChars.has(char)) return event.preventDefault();
    }
}
</script>
