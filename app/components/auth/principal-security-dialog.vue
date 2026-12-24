<template>
    <el-dialog
        v-model="isVisible"
        :title="`「${principal?.name}」的安全性`"
        :width="elDialogWidthByWindowSize"
        align-center
        append-to-body
        center
        @closed="reset"
    >
        <div
            v-loading="isLoading"
            class="relative"
        >
            <el-descriptions
                v-if="overview"
                :column="1"
                border
            >
                <el-descriptions-item label="雙重驗證">
                    {{ twoFactorStatusText }}
                </el-descriptions-item>
                <el-descriptions-item label="驗證器">
                    {{ overview.totpConfirmedAt ? `已綁定（${formatDate(overview.totpConfirmedAt)}）` : '未綁定' }}
                </el-descriptions-item>
                <el-descriptions-item
                    v-if="overview.webauthn"
                    label="密碼金鑰"
                >
                    {{ overview.passkeys.length }} 把
                </el-descriptions-item>
                <el-descriptions-item label="剩餘救援碼">
                    {{ overview.recoveryCodesRemaining }} 組
                </el-descriptions-item>
                <el-descriptions-item label="強制此帳號使用雙重驗證">
                    <el-switch
                        :model-value="overview.twoFactor.enforced"
                        @click="confirmToggleTwoFactorEnforced()"
                    />
                </el-descriptions-item>
            </el-descriptions>
            <div class="gap-btns mt-4 flex flex-wrap">
                <el-button
                    type="danger"
                    @click="isResetPasswordDialogVisible = true"
                >
                    重設密碼
                </el-button>
                <el-button
                    type="danger"
                    @click="confirmResetTwoFactor()"
                >
                    重設雙重驗證
                </el-button>
                <el-button
                    type="danger"
                    :disabled="!sessions.length"
                    @click="confirmRevokeAllSessions()"
                >
                    登出所有裝置
                </el-button>
            </div>
            <el-tabs
                v-model="activeTab"
                class="mt-4"
                stretch
            >
                <el-tab-pane
                    label="登入裝置"
                    name="sessions"
                />
                <el-tab-pane
                    label="安全性紀錄"
                    name="events"
                />
            </el-tabs>
            <el-table
                v-show="activeTab === 'sessions'"
                empty-text="沒有登入中的裝置"
                table-layout="auto"
                :data="sessions"
                border
                stripe
            >
                <el-table-column
                    label="裝置"
                    :formatter="(row: AuthSessionData) => parseUserAgentToDeviceInfo(row.userAgent)"
                />
                <el-table-column
                    label="IP"
                    prop="ip"
                />
                <el-table-datetime-column
                    label="最後活動時間"
                    prop="lastActiveAt"
                />
                <el-table-datetime-column label="登入時間" />
                <!-- @vue-generic {AuthSessionData} -->
                <el-table-column
                    align="center"
                    label="操作"
                >
                    <template #default="{ row }">
                        <el-action-btn
                            type="danger"
                            @click="confirmRevokeSession(row)"
                        >
                            登出
                        </el-action-btn>
                    </template>
                </el-table-column>
            </el-table>
            <div v-show="activeTab === 'events'">
                <el-table
                    v-loading="isLoadingEvents"
                    empty-text="沒有安全性紀錄"
                    table-layout="auto"
                    :data="events"
                    border
                    stripe
                >
                    <el-table-column
                        label="類型"
                        :formatter="formatEventType"
                    />
                    <el-table-column
                        label="使用因子"
                        :formatter="(row: AuthEventData) => row.factor ? t(`enums.auth.factor.${row.factor}`) : ''"
                    />
                    <el-table-column
                        label="IP"
                        prop="ip"
                    />
                    <el-table-column
                        label="裝置"
                        :formatter="(row: AuthEventData) => parseUserAgentToDeviceInfo(row.userAgent)"
                    />
                    <el-table-datetime-column label="時間" />
                </el-table>
                <el-pagination
                    v-model:current-page="eventsPage"
                    class="mt-2 justify-center"
                    layout="total, prev, pager, next"
                    :page-size="eventsPageSize"
                    :total="eventsCount"
                    @current-change="loadEvents()"
                />
            </div>
        </div>
        <el-dialog
            v-model="isResetPasswordDialogVisible"
            :title="`重設「${principal?.name}」的密碼`"
            :width="elDialogWidthByWindowSize"
            align-center
            append-to-body
            center
            @closed="resetPasswordFormRef?.resetFields()"
        >
            <el-form
                ref="resetPasswordFormRef"
                label-width="auto"
                :model="resetPasswordFormData"
                :rules="resetPasswordFormRules"
                @submit.prevent="resetPassword"
            >
                <p class="text-gray mb-4">
                    重設後此帳號的所有裝置都會被登出。
                </p>
                <el-form-input
                    v-model="resetPasswordFormData.password"
                    autocomplete="new-password"
                    label="新密碼"
                    name="new-password"
                    prop="password"
                    type="password"
                />
                <el-form-input
                    v-model="resetPasswordFormData.confirmPassword"
                    autocomplete="new-password"
                    label="確認密碼"
                    name="confirm-password"
                    prop="confirmPassword"
                    type="password"
                />
                <div class="flex-middle gap-btns">
                    <el-button @click="isResetPasswordDialogVisible = false">
                        取消
                    </el-button>
                    <el-button
                        native-type="submit"
                        type="danger"
                        :loading="isResettingPassword"
                    >
                        重設
                    </el-button>
                </div>
            </el-form>
        </el-dialog>
    </el-dialog>
</template>

<script lang="ts" setup>
import {
} from '@kcs-project/pack/constants/auth';
import type {
    AuthEventData,
    AuthSecurityOverviewData,
    AuthSessionData,
} from '@kcs-project/pack/types/data/auth';
import type { TabPaneName } from 'element-plus';

import { PrincipalSecurityApi } from '@/libs/auth/principal-security';
import { parseUserAgentToDeviceInfo } from '@/libs/user-agent';

interface Principal {
    id: string;

    /**
     * Shown in the title and the confirmations, e.g. the account.
     */
    name: string;
}

interface Props {
    /**
     * The backend path of the managed accounts (e.g. the one of the list page's CRUD API); the pack auth management
     * routes are expected under `<apiBasePath>/<id>/security`.
     */
    apiBasePath: string;
}

// Define props, models and emits
const props = defineProps<Props>();
const emit = defineEmits<{
    /**
     * The account document changed (e.g. its `updatedAt`), so a loaded row is stale.
     */
    principalUpdated: [];
}>();

// Constants/Refs/Variables
const { t } = useI18n();
const activeTab = ref<TabPaneName>('sessions');
const events = ref<AuthEventData[]>([]);
const eventsCount = ref(0);
const eventsPage = ref(1);
const eventsPageSize = 10;
const isLoading = ref(false);
const isLoadingEvents = ref(false);
const isResetPasswordDialogVisible = ref(false);
const isResettingPassword = ref(false);
const isVisible = ref(false);
const overview = ref<AuthSecurityOverviewData>();
const principal = ref<Principal>();
const resetPasswordFormData = ref({
    confirmPassword: '',
    password: '',
});

const resetPasswordFormRef = useTemplateRef('resetPasswordFormRef');
const resetPasswordFormRules: ElFormRules<typeof resetPasswordFormData.value> = {
    confirmPassword: [
        createElFormItemRuleWithDefaults('請輸入確認密碼'),
        {
            message: '確認密碼與新密碼不一致',
            validator: (_, value) => value === resetPasswordFormData.value.password,
        },
    ],
    password: [createElFormItemRuleWithDefaults('請輸入新密碼')],
};

const sessions = ref<AuthSessionData[]>([]);

// Computed properties
const principalApiBasePath = computed(() => `${props.apiBasePath}/${principal.value?.id}/security`);
const securityApi = computed(() => PrincipalSecurityApi.use(principalApiBasePath.value));
const twoFactorStatusText = computed(() => {
    if (!overview.value) return '';
    const { twoFactor } = overview.value;
    if (twoFactor.required) return '平台設定強制';
    if (twoFactor.enforced) return '此帳號被強制';
    return twoFactor.enabled ? '本人已開啟' : '未開啟';
});

// Functions
const confirmResetTwoFactor = createElMessageBoxConfirmHandler<void>({
    boxOptions: { type: 'warning' },
    confirm: async () => (await securityApi.value.resetTwoFactor()).data.success,
    loadingText: '重設中...',
    message: () => `確定要重設「${principal.value!.name}」的雙重驗證嗎？將移除其驗證器、密碼金鑰與救援碼，並登出所有裝置。`,
    onSuccess: async () => {
        ElNotification.success('重設成功');
        await loadData();
    },
});

const confirmRevokeAllSessions = createElMessageBoxConfirmHandler<void>({
    boxOptions: { type: 'warning' },
    confirm: async () => (await securityApi.value.revokeAllSessions()).data.success,
    loadingText: '登出中...',
    message: () => `確定要登出「${principal.value!.name}」的所有裝置嗎？`,
    onSuccess: async () => {
        ElNotification.success('登出成功');
        await loadData();
    },
});

const confirmRevokeSession = createElMessageBoxConfirmHandler<AuthSessionData>({
    boxOptions: { type: 'warning' },
    confirm: async (session) => (await securityApi.value.revokeSession(session.id)).data.success,
    loadingText: '登出中...',
    message: (session) => `確定要登出裝置「${parseUserAgentToDeviceInfo(session.userAgent)} (${session.ip})」嗎？`,
    onSuccess: async () => {
        ElNotification.success('登出成功');
        await loadData();
    },
});

const confirmToggleTwoFactorEnforced = createElMessageBoxConfirmHandler<void>({
    boxOptions: { type: 'warning' },
    confirm: async () => {
        const enforced = !overview.value!.twoFactor.enforced;
        return (await securityApi.value.setTwoFactorEnforced(enforced)).data.success;
    },
    loadingText: '處理中...',
    message: () => overview.value!.twoFactor.enforced
        ? `確定要取消強制「${principal.value!.name}」使用雙重驗證嗎？已綁定的驗證器與密碼金鑰會保留。`
        : `確定要強制「${principal.value!.name}」使用雙重驗證嗎？尚未綁定驗證器或密碼金鑰時，下次登入必須先完成綁定才能使用。`,
    onSuccess: async () => {
        ElNotification.success('設定成功');
        await loadData();
    },
});

function close() {
    isVisible.value = false;
}

function formatEventType(row: AuthEventData) {
    const label = t(`enums.auth.eventType.${row.type}`);
    // Events such as enforcement changes or resets are performed on the account by an admin.
    const isByOther = row.actorRealm !== row.realm || row.actorPrincipalId !== row.principalId;
    return isByOther ? `${label}（由管理員操作）` : label;
}

async function loadData() {
    const principalId = principal.value?.id;
    if (!principalId) return;
    isLoading.value = true;
    const [overviewResponse, sessionsResponse] = await Promise.all([
        securityApi.value.getOverview(),
        securityApi.value.getSessions(),
    ]);

    if (principalId !== principal.value?.id) return;
    isLoading.value = false;
    if (!overviewResponse.data.data || !sessionsResponse.data.data) return close();
    overview.value = overviewResponse.data.data;
    sessions.value = sessionsResponse.data.data.list;
    if (activeTab.value === 'events') await loadEvents();
}

async function loadEvents() {
    const principalId = principal.value?.id;
    if (!principalId) return;
    const page = eventsPage.value;
    isLoadingEvents.value = true;
    const response = await securityApi.value.getEvents(page, eventsPageSize);
    if (principalId !== principal.value?.id || page !== eventsPage.value) return;
    isLoadingEvents.value = false;
    if (!response.data.data) return;
    events.value = response.data.data.list;
    eventsCount.value = response.data.data.count;
}

async function open(target: Principal) {
    principal.value = target;
    isVisible.value = true;
    await loadData();
}

function reset() {
    principal.value = undefined;
    overview.value = undefined;
    sessions.value = [];
    activeTab.value = 'sessions';
    events.value = [];
    eventsCount.value = 0;
    eventsPage.value = 1;
}

async function resetPassword() {
    if (isResettingPassword.value) return;
    await resetPasswordFormRef.value?.validate(async (valid) => {
        if (!valid) return;
        isResettingPassword.value = true;
        const response = await securityApi.value.resetPassword(resetPasswordFormData.value.password);
        isResettingPassword.value = false;
        if (!response.data.success) return showElFormApiFieldErrors(resetPasswordFormRef.value, response.data);
        isResetPasswordDialogVisible.value = false;
        ElNotification.success('重設成功');
        emit('principalUpdated');
        await loadData();
    });
}

// Watchers
watch(
    activeTab,
    async (tab) => {
        if (tab !== 'events') return;
        eventsPage.value = 1;
        await loadEvents();
    },
);

// Exposes
defineExpose({
    close,
    open,
});
</script>
