<template>
  <form @submit.prevent="sendInvitation">
    <UFormGroup label="Email" name="email" :error="v$.email.$error">
      <UInput v-model="email" type="email" placeholder="Enter user's email" />
    </UFormGroup>
    
    <UButton type="submit" :loading="loading" class="mt-4">Send Invitation</UButton>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import useVuelidate from '@vuelidate/core'
import { required, email } from '@vuelidate/validators'
import { useToast } from '#imports'

const email = ref('')
const loading = ref(false)
const toast = useToast()

// ตั้งค่า validation rule
const rules = {
  email: { required, email }
}
const v$ = useVuelidate(rules, { email })

const sendInvitation = async () => {
  // ตรวจสอบความถูกต้อง
  const isFormValid = await v$.value.$validate()
  if (!isFormValid) {
    return
  }

  loading.value = true

  try {
    const boardId = ''

    // เรียก API endpoint ที่สร้างไว้ใน server/api/invites/create.post.ts
    await $fetch('/api/invites/create', {
      method: 'POST',
      body: {
        boardId: boardId,
        invitedEmail: email.value
      }
    })

    toast.add({ title: 'Success!', description: 'Invitation sent.', color: 'green' })
    email.value = '' 
    v$.value.$reset() 
    
  } catch (error) {
    toast.add({ title: 'Error', description: error.data.statusMessage || 'Failed to send invitation.', color: 'red' })
  } finally {
    loading.value = false
  }
}
</script>