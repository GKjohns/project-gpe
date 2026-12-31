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
  <UContainer class="py-16 sm:py-24">
    <div class="max-w-md">
      <h1 class="font-serif text-4xl/11 tracking-tight text-highlighted">
        Operator sign-in
      </h1>
      <p class="mt-4 text-base/7 text-pretty text-toned">
        Only the people who run Proofmap need this. Every paper here is open to read without an account.
      </p>

      <div class="mt-8 border-t border-inverted pt-6">
        <template v-if="auth === 'open'">
          <p class="text-toned">
            Operator auth is off. This dev server has no OPERATOR_TOKEN, so every control is already open.
          </p>
          <NuxtLink
            :to="next"
            class="mt-4 inline-block text-link"
          >Continue</NuxtLink>
        </template>
        <p
          v-else-if="auth === 'closed'"
          class="text-toned"
        >
          Sign-in is not configured. This deployment has no OPERATOR_TOKEN, so operator controls are disabled.
        </p>
        <template v-else-if="operator">
          <p class="text-toned">
            You are signed in as the operator.
          </p>
          <div class="mt-4 flex gap-7">
            <NuxtLink
              :to="next"
              class="text-link"
            >Continue</NuxtLink>
            <button
              type="button"
              class="text-link"
              @click="signOut"
            >
              Sign out
            </button>
          </div>
        </template>
        <form
          v-else
          class="flex flex-col items-start gap-5"
          @submit.prevent="signIn"
        >
          <UFormField
            label="Operator token"
            :error="error || undefined"
            class="w-full"
          >
            <UInput
              v-model="token"
              type="password"
              autocomplete="current-password"
              size="lg"
              class="w-full"
              autofocus
            />
          </UFormField>
          <UButton
            type="submit"
            label="Sign in"
            size="lg"
            color="neutral"
            class="rounded-none"
            :loading="submitting"
            :disabled="!token"
          />
        </form>
      </div>
    </div>
  </UContainer>
</template>
