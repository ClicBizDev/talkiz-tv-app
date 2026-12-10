<template>
  <v-dialog v-model="dialogModel" max-width="980" width="calc(100% - 24px)">
    <v-card rounded="xl" class="d-flex flex-column billing-dialog-card" style="background: var(--tk-bg-elevated);">
      <!-- Header -->
      <div class="billing-dialog-header d-flex align-center justify-space-between px-4 px-sm-6 py-3 flex-shrink-0">
        <v-chip
          :color="authStore.hasCredits ? 'success' : 'error'"
          variant="tonal"
          size="small"
          class="font-weight-bold"
        >
          <v-icon start size="16">mdi-timer-outline</v-icon>
          {{ t('billing.currentBalance', { credits: authStore.formattedCredits }) }}
        </v-chip>

        <v-btn icon variant="text" size="small" :aria-label="t('common.close') || 'Close'" @click="dialogModel = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <!-- Scrollable Body -->
      <div class="billing-dialog-body px-4 py-5 px-sm-6 py-sm-6">
        <!-- Intro -->
        <div class="text-center mb-5 mb-sm-6 mx-auto" style="max-width: 640px;">
          <h2 class="text-h5 text-sm-h4 font-weight-bold mb-2" style="color: var(--tk-text-primary);">
            {{ t('billing.title') }}
          </h2>
          <p class="text-body-2 text-sm-body-1 text-grey-darken-2 mb-4">
            <strong>{{ t('billing.subtitleStrong') }}</strong>{{ t('billing.subtitleAfter') }}
          </p>
          <div class="billing-free-banner d-inline-flex align-center justify-center ga-2 px-4 py-2 rounded-xl text-caption font-weight-medium text-center">
            <v-icon size="16" color="success" class="flex-shrink-0">mdi-gift-outline</v-icon>
            <span>{{ t('billing.freePlanBanner') }}</span>
          </div>
        </div>

        <!-- Info alert if Stripe link not yet configured -->
        <v-alert
          v-if="stripeNotice"
          type="info"
          variant="tonal"
          closable
          class="mb-6 mx-auto"
          style="max-width: 680px;"
          @click:close="stripeNotice = ''"
        >
          {{ stripeNotice }}
        </v-alert>

        <!-- Pricing Cards Grid -->
        <div class="billing-plans-grid">
          <v-card
            v-for="plan in plans"
            :key="plan.id"
            class="pa-5 h-100 d-flex flex-column rounded-xl"
            :elevation="plan.popular ? 6 : 1"
            :style="{
              border: plan.popular ? '2px solid #2196F3' : '1px solid var(--tk-border)',
              position: 'relative',
              background: 'var(--tk-bg-surface)'
            }"
          >
            <v-chip
              v-if="plan.popular"
              color="primary"
              variant="flat"
              size="small"
              class="text-white font-weight-bold mb-3 align-self-start"
            >
              {{ t('billing.popular') }}
            </v-chip>

            <div class="text-h6 font-weight-bold mb-1" style="color: var(--tk-text-primary);">
              {{ plan.name }}
            </div>
            <div class="text-caption text-grey-darken-1 mb-4">
              {{ plan.tagline }}
            </div>

            <div class="d-flex align-baseline mb-1 flex-wrap">
              <span class="text-h3 font-weight-bold" style="color: var(--tk-text-primary);">{{ plan.price }}</span>
              <span class="text-caption text-grey-darken-1 ml-2">{{ plan.billingPeriod }}</span>
            </div>

            <div class="text-subtitle-2 font-weight-bold mb-5" style="color: #2196F3;">
              {{ plan.durationLine }}
            </div>

            <v-divider class="mb-4" />

            <div class="flex-grow-1 mb-6">
              <div v-for="(feat, idx) in plan.features" :key="idx" class="d-flex align-center mb-2 text-body-2">
                <v-icon size="18" color="success" class="mr-2 flex-shrink-0">mdi-check-circle-outline</v-icon>
                <span>{{ feat }}</span>
              </div>
            </div>

            <v-btn
              block
              :color="plan.comingSoon ? (isDark ? 'grey-darken-3' : 'grey-lighten-2') : (plan.popular ? 'primary' : (isDark ? '#2563eb' : '#0f172a'))"
              variant="flat"
              :class="plan.comingSoon ? 'text-grey-darken-2 font-weight-bold text-none' : 'text-white font-weight-bold text-none'"
              height="44"
              rounded="lg"
              :elevation="plan.comingSoon ? 0 : 1"
              :disabled="plan.comingSoon"
              @click="startStripeCheckout(plan)"
            >
              <v-icon start size="18">{{ plan.comingSoon ? 'mdi-clock-outline' : 'mdi-lock-outline' }}</v-icon>
              {{ plan.comingSoon ? t('billing.comingSoon') : plan.ctaLabel }}
            </v-btn>
          </v-card>
        </div>

        <div class="text-caption text-grey mt-6 d-flex align-center justify-center flex-wrap ga-2 text-center px-2">
          <v-icon size="16">mdi-shield-check-outline</v-icon>
          {{ t('billing.securityFooter') }}
        </div>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '../../../stores/auth'
import { useThemeMode } from '../../composables/useThemeMode.js'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const config = useRuntimeConfig()
const authStore = useAuthStore()
const { isDark } = useThemeMode()
const { t } = useI18n()
const stripeNotice = ref('')

const dialogModel = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

watch(dialogModel, (open) => {
  if (open) {
    stripeNotice.value = ''
  }
})

const plans = computed(() => [
  {
    id: 'standard',
    name: t('billing.plans.standard.name'),
    tagline: t('billing.plans.standard.tagline'),
    price: '€9',
    billingPeriod: t('billing.perMonth'),
    durationLine: t('billing.plans.standard.durationLine'),
    credits: 60,
    popular: true,
    stripeLinkKey: 'STRIPE_LINK_STANDARD',
    comingSoon: !config.public.STRIPE_LINK_STANDARD,
    ctaLabel: t('billing.subscribePlan', { name: t('billing.plans.standard.name') }),
    features: [
      '60 minutes of voice chat every month',
      'YouTube audio + visual analysis',
      '100% private video library',
      'Cancel anytime in one click',
    ],
  },
  {
    id: 'pack5h',
    name: t('billing.plans.pack5h.name'),
    tagline: t('billing.plans.pack5h.tagline'),
    price: '€39',
    billingPeriod: t('billing.oneTimeInclVat'),
    durationLine: t('billing.plans.pack5h.durationLine'),
    credits: 300,
    popular: false,
    stripeLinkKey: 'STRIPE_LINK_PACK_5H',
    comingSoon: !config.public.STRIPE_LINK_PACK_5H,
    ctaLabel: t('billing.buyPack', { name: t('billing.plans.pack5h.name') }),
    features: [
      '5 hours (300 min) of voice conversation',
      'Credits never expire',
      'Long YouTube videos supported',
      '100% private video library',
    ],
  },
  {
    id: 'pack10h',
    name: t('billing.plans.pack10h.name'),
    tagline: t('billing.plans.pack10h.tagline'),
    price: '€69',
    billingPeriod: t('billing.oneTimeInclVat'),
    durationLine: t('billing.plans.pack10h.durationLine'),
    credits: 600,
    popular: false,
    stripeLinkKey: 'STRIPE_LINK_PACK_10H',
    comingSoon: !config.public.STRIPE_LINK_PACK_10H,
    ctaLabel: t('billing.buyPack', { name: t('billing.plans.pack10h.name') }),
    features: [
      '10 hours (600 min) of voice conversation',
      'Best per-hour rate (€6.90 / hour)',
      'Credits never expire',
      'Priority support',
    ],
  },
])

const startStripeCheckout = (plan) => {
  stripeNotice.value = ''
  const rawLink = config.public[plan.stripeLinkKey]

  if (!rawLink) {
    stripeNotice.value = t('billing.stripeNotConfigured', {
      name: plan.name,
      credits: plan.credits,
      key: plan.stripeLinkKey,
    })
    return
  }

  try {
    const url = new URL(rawLink)
    if (authStore.clientUid) {
      url.searchParams.set('client_reference_id', authStore.clientUid)
    }
    if (authStore.clientEmail) {
      url.searchParams.set('prefilled_email', authStore.clientEmail)
    }
    window.location.href = url.toString()
  } catch {
    window.location.href = rawLink
  }
}
</script>

<style scoped>
.billing-dialog-card {
  max-height: calc(100dvh - 32px);
  overflow: hidden;
}

.billing-dialog-header {
  background: var(--tk-bg-surface);
  border-bottom: 1px solid var(--tk-border);
}

.billing-dialog-body {
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1 1 auto;
  min-height: 0;
}

.billing-free-banner {
  max-width: 100%;
  white-space: normal;
  line-height: 1.45;
  background: var(--tk-bg-surface);
  border: 1px solid var(--tk-border-strong);
  color: var(--tk-text-secondary);
  box-sizing: border-box;
}

.billing-plans-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

@media (min-width: 820px) {
  .billing-plans-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
