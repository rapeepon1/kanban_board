<template>
  <div v-if="board" class="p-10 h-full overflow-x-auto">
    <!-- ส่วนของการแก้ไขชื่อ Board -->
    <div class="mb-4">
      <UInput
        v-if="isEditingBoardName"
        v-model="editedBoardName"
        @blur="saveBoardName"
        @keyup.enter="saveBoardName"
        v-focus
        class="text-3xl font-bold"
      />
      <h1
        v-else
        @click="startEditingBoardName"
        class="text-3xl font-bold cursor-pointer"
      >
        {{ board.name }}
      </h1>
    </div>

    <!-- ส่วนของ Columns และ Tasks -->
    <div class="flex items-start gap-4">
      <!-- ใช้ Draggable สำหรับ Columns -->
      <Draggable
        v-model="board.columns"
        group="columns"
        item-key="id"
        class="flex gap-4"
        handle=".column-handle"
      >
        <template #item="{ element: column }">
          <div
            class="w-72 bg-gray-100 dark:bg-gray-800 rounded-lg p-3 flex-shrink-0"
          >
            <!-- Header ของ Column -->
            <div class="flex justify-between items-center mb-3">
              <h2
                @click="startRenamingColumn(column)"
                class="font-semibold cursor-grab column-handle break-all"
              >
                {{ column.name }}
              </h2>
              <UButton
                icon="i-heroicons-trash"
                size="xs"
                color="red"
                variant="soft"
                @click="deleteColumn(column.id)"
              />
            </div>

            <!-- ใช้ Draggable สำหรับ Tasks (หัวใจของการลากวาง) -->
            <Draggable
              v-model="column.tasks"
              group="tasks"
              item-key="id"
              class="space-y-2 min-h-[50px]"
              @end="(event) => onTaskDragEnd(event, column.id)"
            >
              <template #item="{ element: task }">
                <div
                  class="bg-white dark:bg-gray-900 p-2 rounded shadow cursor-pointer group/task relative"
                  @click="openTaskModal(task)"
                >
                  <p>{{ task.title }}</p>
                  <!-- ปุ่มลบ Task (จะแสดงเมื่อ hover) -->
                  <UButton
                    icon="i-heroicons-trash-20-solid"
                    size="xs"
                    color="red"
                    variant="soft"
                    class="absolute top-1 right-1 opacity-0 group-hover/task:opacity-100"
                    @click.stop="deleteTask(task.id)"
                  />
                </div>
              </template>
            </Draggable>

            <!-- Form สำหรับเพิ่ม Task ใหม่ -->
            <div class="mt-3">
              <UInput
                v-model="newTaskTitles[column.id]"
                placeholder="+ Add a card"
                @keyup.enter="createTask(column.id)"
              />
            </div>
          </div>
        </template>
      </Draggable>

      <!-- Form สำหรับเพิ่ม Column ใหม่ -->
      <div class="w-72 flex-shrink-0">
        <UInput
          v-model="newColumnName"
          placeholder="+ Add another list"
          @keyup.enter="createColumn"
        />
      </div>
    </div>
  </div>
  <div v-else>
    <p>Loading board...</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Draggable from "vuedraggable"; // Import vuedraggable
import type { BoardWithColumns, ColumnWithTasks, Task } from "~/types";

definePageMeta({ middleware: "protected" });

const route = useRoute();
const boardId = computed(() => route.params.boardId as string);

const { data: board, refresh: refreshBoard } =
  await useAsyncData<BoardWithColumns>(
    () => `board-${boardId.value}`,
    () => $fetch(`/api/boards/${boardId.value}`),
    { watch: [boardId] }
  );

// --- State การจัดการ Task ---
const newTaskTitles = ref<Record<string, string>>({});

const createTask = async (columnId: string) => {
  const title = newTaskTitles.value[columnId];
  if (!title || !title.trim()) return;
  await useFetch<Task>(
    `/api/boards/${boardId.value}/columns/${columnId}/tasks`,
    {
      method: "POST",
      body: { title },
    }
  );
  newTaskTitles.value[columnId] = "";
  await refreshBoard();
};

const deleteTask = async (taskId: string) => {
  if (!confirm("Are you sure you want to delete this task?")) return;
  await useFetch<{ success: boolean }>(`/api/tasks/${taskId}`, {
    method: "DELETE",
  });
  await refreshBoard();
};

const openTaskModal = (task: Task) => {
  console.log("Opening modal for task:", task);
};

// --- Logic การลากวาง Task ---
// --- ⭐ แก้ไขตรงนี้: เพิ่ม Type `: any` ให้กับ event ---
const onTaskDragEnd = async (event: any, newColumnId: string) => {
  if (!board.value) return;
  const newColumn = board.value.columns.find((c) => c.id === newColumnId);
  if (!newColumn) return;

  await useFetch<{ success: boolean }>("/api/tasks/reorder", {
    method: "POST",
    body: {
      columnId: newColumnId,
      tasks: newColumn.tasks,
    },
  });
};

// --- ส่วนจัดการ Board และ Column (โค้ดย่อ) ---
const isEditingBoardName = ref(false);
const editedBoardName = ref("");
const newColumnName = ref("");
const renamingColumnId = ref<string | null>(null);
const newColumnNameForRename = ref("");
const vFocus = {
  mounted: (el: HTMLElement) => el.querySelector("input")?.focus(),
};
const startEditingBoardName = () => {
  if (board.value) {
    editedBoardName.value = board.value.name;
    isEditingBoardName.value = true;
  }
};
const saveBoardName = async () => {
  isEditingBoardName.value = false;
  if (
    !board.value ||
    !editedBoardName.value.trim() ||
    editedBoardName.value.trim() === board.value.name
  )
    return;
  await useFetch<{ success: boolean }>(`/api/boards/${boardId.value}`, {
    method: "PUT",
    body: { name: editedBoardName.value },
  });
  await refreshBoard();
};
const createColumn = async () => {
  if (!newColumnName.value.trim()) return;
  await useFetch<ColumnWithTasks>(`/api/boards/${boardId.value}/columns`, {
    method: "POST",
    body: { name: newColumnName.value },
  });
  newColumnName.value = "";
  await refreshBoard();
};
const startRenamingColumn = (column: ColumnWithTasks) => {
  renamingColumnId.value = column.id;
  newColumnNameForRename.value = column.name;
};
const cancelColumnRename = () => {
  renamingColumnId.value = null;
  newColumnNameForRename.value = "";
};
const saveColumnRename = async (columnId: string) => {
  const originalColumn = board.value?.columns.find((c) => c.id === columnId);
  if (
    !newColumnNameForRename.value.trim() ||
    newColumnNameForRename.value.trim() === originalColumn?.name
  ) {
    cancelColumnRename();
    return;
  }
  await useFetch<ColumnWithTasks>(
    `/api/boards/${boardId.value}/columns/${columnId}`,
    { method: "PUT", body: { name: newColumnNameForRename.value } }
  );
  cancelColumnRename();
  await refreshBoard();
};
const deleteColumn = async (columnId: string) => {
  if (
    !confirm("Are you sure you want to delete this column and all its tasks?")
  )
    return;
  await useFetch<{ success: boolean }>(
    `/api/boards/${boardId.value}/columns/${columnId}`,
    { method: "DELETE" }
  );
  await refreshBoard();
};
</script>
