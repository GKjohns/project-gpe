<script setup lang="ts">
// Operator sign-in: the OPERATOR_TOKEN goes to /api/session/login, which sets the session cookie.
useSeoMeta({ title: 'Sign in', robots: 'noindex' })

const route = useRoute()
const { operator, auth, refreshOperator } = useOperator()

// Only same-site paths; anything else lands on the admin.
const next = computed(() => {
  const n = typeof route.query.next === 'string' ? route.query.next : '/admin'
  return n.startsWith('/') && !n.startsWith('//') ? n : '/admin'
})

const token = ref('')
const submitting = ref(false)
const error = ref('')

async function signIn() {
  submitting.value = true
  error.value = ''
  try {
    await $fetch('/api/session/login', { method: 'POST', body: { token: token.value } })
    await refreshOperator()
    await navigateTo(next.value)
  } catch (err) {
    error.value = (err as { statusMessage?: string }).statusMessage ?? 'Could not sign in'
  } finally {
    submitting.value = false
  }
}

async function signOut() {
  await $fetch('/api/session/logout', { method: 'POST' })
  await refreshOperator()
}
</script>

<template>
  <UContainer class="flex justify-center py-16 sm:py-24">
    <UPageCard
      title="Operator sign-in"
      description="Only the people who run Proofmap need this. Every paper here is open to read without an account."
      class="w-full max-w-md"
    >
      <template v-if="auth === 'open'">
        <p class="text-sm">
          Operator auth is off. This dev server has no OPERATOR_TOKEN, so every control is already open.
        </p>
        <UButton
          :to="next"
          label="Continue"
          block
        />
      </template>
      <p
        v-else-if="auth === 'closed'"
        class="text-sm"
      >
        Sign-in is not configured. This deployment has no OPERATOR_TOKEN, so operator controls are disabled.
      </p>
      <template v-else-if="operator">
        <p class="text-sm">
          You are signed in as the operator.
        </p>
        <div class="flex gap-2">
          <UButton
            :to="next"
            label="Continue"
          />
          <UButton
            label="Sign out"
            color="neutral"
            variant="outline"
            @click="signOut"
          />
        </div>
      </template>
      <form
        v-else
        class="flex flex-col gap-4"
        @submit.prevent="signIn"
      >
        <UFormField
          label="Operator token"
          :error="error || undefined"
        >
          <UInput
            v-model="token"
            type="password"
            autocomplete="current-password"
            class="w-full"
            autofocus
          />
        </UFormField>
        <UButton
          type="submit"
          label="Sign in"
          block
          :loading="submitting"
          :disabled="!token"
        />
      </form>
    </UPageCard>
  </UContainer>
</template>
