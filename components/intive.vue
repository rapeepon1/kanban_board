<template>
  <div>
    <h1>Board</h1>
    <button @click="inviteUser">Invite to Board</button>
  </div>
</template>

<script setup>
const inviteUser = () => {
  console.log('Invite button clicked!');
};
</script>