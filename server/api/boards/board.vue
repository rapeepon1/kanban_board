<template>
  <div>
    <h1>Board: {{ boardName }}</h1>
    
    <h2>Invite New Member</h2>
    <InviteForm />
  </div>
</template>

<script setup>
import InviteForm from '~/components/invite.vue';
</script>