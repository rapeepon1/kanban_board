<template>
  <div class="p-10">
    <h1 class="text-3xl font-bold mb-6">My Boards</h1>

    <!-- Form สร้าง Board -->
    <form
      @submit.prevent="handleCreateBoard"
      class="mb-8 flex items-center gap-2 max-w-sm"
    >
      <UInput
        v-model="newBoardName"
        placeholder="Enter new board name"
        class="flex-grow"
        required
      />
      <UButton type="submit" :loading="isLoading">Create Board</UButton>
    </form>

    <!-- แสดงสถานะกำลังโหลด -->
    <div v-if="pending">
      <p>Loading boards...</p>
    </div>

    <!-- แสดงรายการ Board -->
    <div
      v-else-if="boards && boards.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
    >
      <div
        v-for="board in boards"
        :key="board.id"
        class="relative group p-4 bg-gray-100 dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-all cursor-pointer"
        @click="navigateToBoard(board.id)"
      >
        <!-- ส่วนแสดงชื่อและวันที่ -->
        <div v-if="renamingBoardId !== board.id">
          <h2 class="font-bold text-lg truncate">{{ board.name }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Created: {{ new Date(board.createdAt).toLocaleDateString() }}
          </p>
        </div>

        <!-- ส่วนแก้ไขชื่อ Board -->
        <div v-else>
          <UInput
            v-model="newBoardNameForRename"
            v-focus
            @click.stop
            @keyup.enter="saveRename(board.id)"
            @blur="cancelRename"
          />
        </div>

        <!-- ปุ่ม Actions (แก้ไข, ลบ) -->
        <div
          class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <UButton
            icon="i-heroicons-pencil"
            size="sm"
            variant="soft"
            @click.stop="startRenaming(board)"
          />
          <UButton
            icon="i-heroicons-trash"
            size="sm"
            color="red"
            variant="soft"
            @click.stop="handleDeleteBoard(board.id)"
          />
        </div>
      </div>
    </div>

    <!-- เมื่อไม่มี Board -->
    <div v-else>
      <p>No boards found. Create your first one above!</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Board } from "@prisma/client";

definePageMeta({
  middleware: "protected",
});

const newBoardName = ref("");
const isLoading = ref(false);

const {
  data: boards,
  pending,
  refresh: refreshBoards,
} = useAsyncData("boards", () => $fetch<Board[]>("/api/boards"));

const handleCreateBoard = async () => {
  if (!newBoardName.value.trim()) return;
  isLoading.value = true;
  await useFetch("/api/boards", {
    method: "POST",
    body: { name: newBoardName.value },
  });
  newBoardName.value = "";
  await refreshBoards();
  isLoading.value = false;
};

const handleDeleteBoard = async (boardId: string) => {
  if (!confirm("Are you sure? This action cannot be undone.")) return;
  await useFetch<{ success: boolean }>(`/api/boards/${boardId}`, {
    method: "DELETE",
  });
  await refreshBoards();
};

// --- ส่วนของการแก้ไขชื่อ Board ---
const renamingBoardId = ref<string | null>(null);
const newBoardNameForRename = ref("");

const startRenaming = (board: Board) => {
  renamingBoardId.value = board.id;
  newBoardNameForRename.value = board.name;
};
const cancelRename = () => {
  renamingBoardId.value = null;
  newBoardNameForRename.value = "";
};
const saveRename = async (boardId: string) => {
  if (!newBoardNameForRename.value.trim()) return;

  await useFetch<{ success: boolean }>(`/api/boards/${boardId}`, {
    method: "PUT",
    body: { name: newBoardNameForRename.value },
  });
  await refreshBoards();
  cancelRename();
};

// --- การนำทาง ---
const navigateToBoard = (boardId: string) => {
  if (renamingBoardId.value === boardId) return;
  navigateTo(`/kanban/${boardId}`);
};

// --- Directive ---
const vFocus = {
  mounted: (el: HTMLInputElement) => el.focus(),
};
</script>
