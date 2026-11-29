import type { UnknownRecord } from 'type-fest';

function normalizeConfigFormData<T extends UnknownRecord>(defaults: T, value: UnknownRecord): T {
    const config = cloneDeep(defaults);
    for (const key in config) {
        const incomingValue = value[key];
        if (incomingValue === undefined) continue;
        const currentValue = config[key];
        config[key] = (isPlainObject(currentValue) && isPlainObject(incomingValue)
            ? normalizeConfigFormData(currentValue as UnknownRecord, incomingValue as UnknownRecord)
            : cloneDeep(incomingValue)) as T[typeof key];
    }

    return config;
}

export function useConfigFormModel<T extends UnknownRecord>(
    props: { modelValue: UnknownRecord },
    emit: (event: 'update:modelValue', config: T) => void,
    defaultConfig: T,
) {
    const normalizedConfig = computed(() => normalizeConfigFormData(defaultConfig, props.modelValue));
    const emitConfig = (event: 'update:modelValue', config: T) => emit(event, cloneDeep(config));
    const config = useVModel(
        {
            get modelValue() {
                return normalizedConfig.value;
            },
        },
        'modelValue',
        emitConfig,
        {
            clone: cloneDeep,
            deep: true,
            passive: true,
        },
    );

    watch(
        () => props.modelValue,
        (value) => {
            if (!isEqual(value, normalizedConfig.value)) emitConfig('update:modelValue', normalizedConfig.value);
        },
        {
            deep: true,
            immediate: true,
        },
    );

    return config;
}
