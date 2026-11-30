<template>
  <div>
    <div class="flex justify-between items-center header-section">
      <h2 class="title-lg">
        {{ isTrialView ? t("admin.trialTests") : t("testManagement.title") }}
      </h2>
      <button v-if="isAdmin" @click="openCreateModal" class="btn-primary">
        + {{ t("testManagement.newBtn") }}
      </button>
    </div>

    <!-- Test List (Drag & Drop Reorderable for Admin) -->
    <div class="course-grid">
      <div
        v-for="(test, tIdx) in tests"
        :key="test.id"
        class="card course-card"
        :class="{
          'draggable-card': isAdmin,
          'is-dragging': draggedTestId === test.id,
          'drag-over': dragOverTestId === test.id && draggedTestId !== test.id
        }"
        :draggable="isAdmin"
        @dragstart="onDragStart($event, test)"
        @dragover.prevent="onDragOver(test)"
        @dragenter.prevent="onDragOver(test)"
        @dragleave="onDragLeave(test)"
        @drop.prevent="onDrop(test)"
        @dragend="onDragEnd"
      >
        <div class="card-top-meta">
          <div class="order-controls" v-if="isAdmin">
            <span class="drag-handle" title="Перетащите карточку для смены порядка">⠿</span>
            <span class="order-badge">#{{ tIdx + 1 }}</span>
            <button
              type="button"
              @click.stop="moveTestOrder(tIdx, -1)"
              :disabled="tIdx === 0 || reordering"
              class="btn-order-step"
              title="Переместить раньше"
            >
              ←
            </button>
            <button
              type="button"
              @click.stop="moveTestOrder(tIdx, 1)"
              :disabled="tIdx === tests.length - 1 || reordering"
              class="btn-order-step"
              title="Переместить позже"
            >
              →
            </button>
          </div>
          <div class="flex items-center gap-2">
            <span v-if="test.is_trial" class="category-tag-mini trial-badge">{{
              t("testManagement.trialTag")
            }}</span>
            <span v-if="test.category === 'bil'" class="category-tag bil"
              >БИЛ</span
            >
            <span v-else-if="test.category === 'nis'" class="category-tag nis"
              >НИШ</span
            >
          </div>
        </div>
        <h3 class="test-card-title">{{ test.title }}</h3>
        <p v-if="test.description" class="test-card-desc">{{ test.description }}</p>
        <p class="text-muted" v-else>{{ t("testManagement.noDescription") }}</p>
        <div class="test-card-badges">
          <span class="badge-blue" v-if="test.time_limit"
            >⏱ {{ test.time_limit }} {{ t("testManagement.minutes") }}</span
          >
          <span class="badge-gray" v-else>{{
            t("testManagement.noTimer")
          }}</span>
          <span v-if="test.coin_price > 0" class="badge-coins">
            🟡 {{ test.coin_price }}
          </span>
        </div>
        <div class="flex gap-2 mt-auto pt-3">
          <button @click="editTest(test)" class="btn-outline grow">
            {{ t("testManagement.editBtn") }}
          </button>
          <button
            v-if="isAdmin"
            @click="handleDelete(test)"
            class="btn-delete"
            :title="t('testManagement.deleteBtn')"
          >
            🗑
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Test Modal -->
    <div v-if="showTestModal" class="modal-overlay">
      <div class="card modal-xl animate-scale-up">
        <div class="modal-header">
          <h3>
            {{
              isEditing
                ? t("testManagement.editTitle")
                : t("testManagement.createTitle")
            }}
          </h3>
          <button @click="showTestModal = false" class="btn-close">
            &times;
          </button>
        </div>

        <form @submit.prevent="saveTest" class="modal-body">
          <div class="form-section">
            <div class="form-row">
              <div class="input-group full-width">
                <label>{{ t("testManagement.testName") }}</label>
                <input
                  v-model="currentTest.title"
                  :placeholder="t('testManagement.testName')"
                  class="input-field"
                  required
                />
              </div>
              <div class="input-group">
                <label>{{ t("testManagement.timeLimit") }}</label>
                <input
                  type="number"
                  v-model="currentTest.time_limit"
                  :placeholder="t('testManagement.noTimer')"
                  class="input-field"
                />
              </div>
            </div>
            <div class="form-row">
              <div class="input-group">
                <label>{{ t("testManagement.descriptionLabel") }}</label>
                <textarea
                  v-model="currentTest.description"
                  :placeholder="t('testManagement.descriptionLabel')"
                  class="input-field"
                  rows="2"
                ></textarea>
              </div>
              <div class="input-group">
                <label>{{ t("testManagement.categoryLabel") }}</label>
                <select v-model="currentTest.category" class="input-field">
                  <option value="standard">
                    {{ t("testManagement.categoryStandard") }}
                  </option>
                  <option value="bil">
                    {{ t("testManagement.categoryBIL") }}
                  </option>
                  <option value="nis">
                    {{ t("testManagement.categoryNIS") }}
                  </option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="input-group-row">
                <input
                  type="checkbox"
                  v-model="currentTest.is_trial"
                  id="isTrialCheck"
                />
                <label for="isTrialCheck">{{
                  t("testManagement.isTrial")
                }}</label>
              </div>
              <div class="input-group">
                <label>{{ t("testManagement.coinPrice") }}</label>
                <input
                  type="number"
                  v-model="currentTest.coin_price"
                  :placeholder="t('testManagement.coinPrice')"
                  class="input-field"
                />
              </div>
            </div>
          </div>

          <div class="questions-section">
            <div class="questions-toolbar flex justify-between items-center mb-4 flex-wrap gap-2">
              <div class="flex items-center gap-2">
                <h4 class="questions-count-title">
                  {{ t("testManagement.questionsCount") }} ({{ currentTest.questions.length }})
                </h4>
                <button
                  type="button"
                  class="btn-toggle-view"
                  @click="toggleAllCollapse"
                >
                  {{ isAllCollapsed ? '▼ ' + (t("dashboard.showLessons") || "Развернуть все") : '▲ ' + (t("dashboard.hideLessons") || "Свернуть все") }}
                </button>
              </div>

              <div class="flex gap-2 items-center flex-wrap">
                <button
                  type="button"
                  @click="showBulkImportModal = true"
                  class="btn-bulk-import"
                  title="Быстрый импорт вопросов из текста"
                >
                  📋 Импорт из текста
                </button>
                <button
                  type="button"
                  @click="addFiveQuestions"
                  class="btn-secondary btn-sm"
                  title="Добавить сразу 5 пустых вопросов"
                >
                  +5 вопросов
                </button>
                <button
                  type="button"
                  @click="addQuestion"
                  class="btn-primary btn-sm"
                >
                  + {{ t("testManagement.addQuestion") }}
                </button>
              </div>
            </div>

            <div
              v-for="(q, index) in currentTest.questions"
              :key="index"
              class="question-card"
              :class="{ 'card-collapsed': collapsedQuestions[index] }"
            >
              <div class="question-header">
                <div class="q-header-left" @click="toggleQuestion(index)">
                  <span class="collapse-icon">{{ collapsedQuestions[index] ? '▶' : '▼' }}</span>
                  <span class="q-number">{{ t("testRunner.question") }} {{ index + 1 }}</span>
                  <span v-if="q.text" class="q-preview-text">{{ q.text }}</span>
                  <span
                    v-if="currentTest.category === 'nis'"
                    class="nis-pill-sm"
                    :class="q.question_type === 'sandyk_sippattama' ? 'sandyk' : 'standard'"
                  >
                    {{ q.question_type === 'sandyk_sippattama' ? 'Сандық (+5)' : 'Стандарт (+10)' }}
                  </span>
                  <span
                    v-if="getQuestionTopicLabel(q)"
                    class="q-topic-pill"
                    :title="getQuestionTopicLabel(q)"
                  >
                    📂 {{ getQuestionTopicLabel(q) }}
                  </span>
                  <span v-else class="q-topic-pill missing">
                    ⚠️ {{ t("testManagement.categoryNotSelected") }}
                  </span>
                  <span class="q-correct-badge">
                    Ответ: <strong>{{ String.fromCharCode(65 + (q.correct_option_index || 0)) }}</strong>
                  </span>
                </div>

                <div class="question-header-actions flex gap-1 items-center">
                  <button
                    type="button"
                    @click.stop="moveQuestion(index, -1)"
                    :disabled="index === 0"
                    class="btn-icon-step"
                    title="Переместить выше"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    @click.stop="moveQuestion(index, 1)"
                    :disabled="index === currentTest.questions.length - 1"
                    class="btn-icon-step"
                    title="Переместить ниже"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    @click.stop="duplicateQuestion(index)"
                    class="btn-icon-step"
                    title="Дублировать вопрос"
                  >
                    📋
                  </button>
                  <button
                    type="button"
                    @click.stop="removeQuestion(index)"
                    class="btn-icon-danger"
                    :title="t('testManagement.removeQuestion')"
                  >
                    🗑
                  </button>
                </div>
              </div>

              <!-- Question Form Body (Collapsible) -->
              <div v-show="!collapsedQuestions[index]" class="question-body animate-fade-in">
                <!-- Required Question Category & Subcategory Selector (Standalone Tests Only) -->
                <div class="topic-selector-box" :class="{ 'topic-missing': !q.subcategoryId }">
                  <div class="topic-selector-grid">
                    <div class="topic-field">
                      <label class="topic-label">{{ t("testManagement.questionCategoryLabel") }}</label>
                      <select
                        v-model="q.selectedCategoryId"
                        @change="onCategoryChange(q)"
                        class="input-field topic-select"
                        required
                      >
                        <option :value="null" disabled>
                          {{ t("testManagement.selectCategoryPlaceholder") }}
                        </option>
                        <option
                          v-for="cat in questionCategories"
                          :key="cat.id"
                          :value="cat.id"
                        >
                          {{ getLocalizedName(cat) }}
                        </option>
                      </select>
                    </div>
                    <div class="topic-field">
                      <label class="topic-label">{{ t("testManagement.questionSubcategoryLabel") }}</label>
                      <select
                        v-model="q.subcategoryId"
                        class="input-field topic-select"
                        :disabled="!q.selectedCategoryId"
                        required
                      >
                        <option :value="null" disabled>
                          {{ t("testManagement.selectSubcategoryPlaceholder") }}
                        </option>
                        <option
                          v-for="sub in getSubcategoriesFor(q.selectedCategoryId)"
                          :key="sub.id"
                          :value="sub.id"
                        >
                          {{ getLocalizedName(sub) }}
                        </option>
                      </select>
                    </div>
                  </div>
                  <div
                    v-if="q.subcategoryId && currentTest.questions.length > 1"
                    class="topic-actions-row"
                  >
                    <button
                      type="button"
                      class="btn-apply-topic"
                      @click="applyTopicToEmpty(q)"
                    >
                      ✨ {{ t("testManagement.applyToEmpty") }}
                    </button>
                  </div>
                </div>

                <!-- NIS Question Type Selector -->
                <div v-if="currentTest.category === 'nis'" class="nis-type-selector">
                  <label class="nis-type-label">{{ t("testManagement.questionTypeLabel") }}</label>
                  <div class="nis-type-buttons">
                    <button
                      type="button"
                      class="nis-type-btn"
                      :class="{ active: (q.question_type || 'standard') === 'standard' }"
                      @click="q.question_type = 'standard'"
                    >
                      📘 {{ t("testManagement.questionTypeStandard") }}
                    </button>
                    <button
                      type="button"
                      class="nis-type-btn"
                      :class="{ active: q.question_type === 'sandyk_sippattama' }"
                      @click="q.question_type = 'sandyk_sippattama'"
                    >
                      📗 {{ t("testManagement.questionTypeSandyk") }}
                    </button>
                  </div>
                </div>

                <div class="question-main">
                  <input
                    v-model="q.text"
                    :placeholder="t('testManagement.enterQuestion')"
                    class="input-field q-input"
                    :required="!q.image_url"
                  />

                  <div class="image-uploader">
                    <label
                      class="upload-btn"
                      :class="{ 'has-image': q.image_url }"
                    >
                      <span v-if="!q.image_url">{{
                        t("testManagement.addPhoto")
                      }}</span>
                      <span v-else>{{ t("testManagement.replacePhoto") }}</span>
                      <input
                        type="file"
                        @change="uploadImage($event, q)"
                        accept="image/*"
                        hidden
                      />
                    </label>
                    <div v-if="q.image_url" class="image-preview">
                      <img :src="q.image_url" alt="Preview" />
                      <button
                        type="button"
                        @click="q.image_url = ''"
                        class="btn-remove-img"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                </div>

                <div class="options-grid">
                  <div
                    v-for="(opt, oIndex) in q.options"
                    :key="oIndex"
                    class="option-item"
                    :class="{ correct: q.correct_option_index === oIndex }"
                  >
                    <div
                      class="option-marker"
                      @click="q.correct_option_index = oIndex"
                      title="Кликните, чтобы выбрать этот вариант как верный"
                    >
                      <div class="radio-circle"></div>
                      <span>{{ String.fromCharCode(65 + oIndex) }}</span>
                    </div>
                    <div class="option-content">
                      <input
                        v-model="opt.text"
                        :placeholder="
                          t('testManagement.variant') + ' ' + (oIndex + 1)
                        "
                        class="input-field opt-input"
                      />

                      <div class="mini-uploader">
                        <label class="mini-upload-btn">
                          <span v-if="!opt.image_url">📷</span>
                          <span v-else>🔄</span>
                          <input
                            type="file"
                            @change="uploadImage($event, opt)"
                            accept="image/*"
                            hidden
                          />
                        </label>
                        <img
                          v-if="opt.image_url"
                          :src="opt.image_url"
                          class="mini-preview"
                        />
                        <button
                          v-if="opt.image_url"
                          type="button"
                          @click="opt.image_url = ''"
                          class="mini-remove"
                        >
                          &times;
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex gap-3 mt-4">
              <button type="button" @click="addQuestion" class="btn-add-question grow">
                + {{ t("testManagement.addQuestion") }}
              </button>
              <button type="button" @click="addFiveQuestions" class="btn-secondary">
                +5 вопросов
              </button>
            </div>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              @click="showTestModal = false"
              class="btn-secondary"
            >
              {{ t("testManagement.cancel") }}
            </button>
            <button type="submit" class="btn-primary">
              {{ t("testManagement.save") }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal for Bulk Text Import -->
    <div v-if="showBulkImportModal" class="modal-overlay" @click.self="showBulkImportModal = false">
      <div class="modal-content modal-md animate-scale-up">
        <div class="modal-header">
          <h3>📋 Быстрый импорт вопросов из текста</h3>
          <button class="btn-close" @click="showBulkImportModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <p class="bulk-instructions">
            Вставьте вопросы с вариантами ответов. Система автоматически разберёт их.
            <br />
            <strong>Пример формата:</strong>
          </p>
          <pre class="bulk-example">
1. Столица Казахстана?
A) Алматы
B) Астана
C) Шымкент
D) Караганда
Ответ: B

2. Сколько будет 7 * 8?
A) 54
B) 56
C) 64
D) 49
Ответ: B</pre>
          <textarea
            v-model="bulkText"
            class="input-field bulk-textarea"
            rows="10"
            placeholder="Вставьте сюда текст с вопросами..."
          ></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" @click="showBulkImportModal = false" class="btn-secondary">
            Отмена
          </button>
          <button type="button" @click="parseBulkText" class="btn-primary">
            Распознать и добавить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import api from "../api";
import { useToast } from "../composables/useToast";
import { useLanguage } from "../composables/useLanguage";

const props = defineProps({
  isTrialView: {
    type: Boolean,
    default: false,
  },
});

const toast = useToast();
const { t, currentLang, format } = useLanguage();

const allTests = ref([]);
const reordering = ref(false);
const questionCategories = ref([]);

const getLocalizedName = (item) => {
  if (!item) return "";
  return currentLang.value === "kk"
    ? item.name_kk || item.name_ru || ""
    : item.name_ru || item.name_kk || "";
};

const fetchQuestionCategories = async () => {
  try {
    const res = await api.get("/question-categories");
    questionCategories.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error("Failed to fetch question categories:", err);
  }
};

const getSubcategoriesFor = (categoryId) => {
  if (!categoryId) return [];
  const cat = questionCategories.value.find((c) => c.id === categoryId);
  return cat && Array.isArray(cat.subcategories) ? cat.subcategories : [];
};

const onCategoryChange = (q) => {
  q.subcategoryId = null;
};

const getQuestionTopicLabel = (q) => {
  if (!q.subcategoryId) return "";
  for (const cat of questionCategories.value) {
    const sub = (cat.subcategories || []).find((s) => s.id === q.subcategoryId);
    if (sub) {
      return `${getLocalizedName(cat)} — ${getLocalizedName(sub)}`;
    }
  }
  return "";
};

const applyTopicToEmpty = (sourceQ) => {
  if (!sourceQ.selectedCategoryId || !sourceQ.subcategoryId) return;
  let count = 0;
  currentTest.value.questions.forEach((item) => {
    if (!item.subcategoryId) {
      item.selectedCategoryId = sourceQ.selectedCategoryId;
      item.subcategoryId = sourceQ.subcategoryId;
      count++;
    }
  });
  if (count > 0) {
    toast.success(format(t("testManagement.appliedToEmpty"), { count }));
  }
};
const tests = computed(() => {
  if (props.isTrialView) {
    return allTests.value.filter((t) => t.is_trial);
  }
  return allTests.value;
});
const showTestModal = ref(false);
const isEditing = ref(false);
const currentUser = ref(JSON.parse(localStorage.getItem("user") || "{}"));
const currentTest = ref({
  id: null,
  title: "",
  description: "",
  time_limit: null,
  is_standalone: true,
  category: "standard",
  is_trial: false,
  coin_price: 0,
  questions: [],
});

const isAdmin = computed(() => currentUser.value.role === "admin");

const fetchTests = async () => {
  const res = await api.get("/tests?is_standalone=true");
  allTests.value = res.data;
};

const draggedTestId = ref(null);
const dragOverTestId = ref(null);

const persistTestOrder = async () => {
  reordering.value = true;
  try {
    await api.put("/tests/reorder", {
      orderedIds: allTests.value.map((t) => t.id),
    });
    toast.success("Порядок тестов обновлён");
  } catch (err) {
    toast.error("Error: " + (err.response?.data?.message || err.message));
    await fetchTests();
  } finally {
    reordering.value = false;
  }
};

const onDragStart = (event, test) => {
  if (!isAdmin.value) return;
  draggedTestId.value = test.id;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(test.id));
  }
};

const onDragOver = (test) => {
  if (!isAdmin.value || draggedTestId.value === null) return;
  if (draggedTestId.value !== test.id) {
    dragOverTestId.value = test.id;
  }
};

const onDragLeave = (test) => {
  if (dragOverTestId.value === test.id) {
    dragOverTestId.value = null;
  }
};

const onDrop = async (targetTest) => {
  if (!isAdmin.value || draggedTestId.value === null) return;
  const sourceId = draggedTestId.value;
  draggedTestId.value = null;
  dragOverTestId.value = null;

  if (sourceId === targetTest.id) return;

  const fromIdx = allTests.value.findIndex((t) => t.id === sourceId);
  const toIdx = allTests.value.findIndex((t) => t.id === targetTest.id);
  if (fromIdx === -1 || toIdx === -1) return;

  const updated = [...allTests.value];
  const [moved] = updated.splice(fromIdx, 1);
  updated.splice(toIdx, 0, moved);
  allTests.value = updated;

  await persistTestOrder();
};

const onDragEnd = () => {
  draggedTestId.value = null;
  dragOverTestId.value = null;
};

const moveTestOrder = async (currentIndex, direction) => {
  const visibleList = [...tests.value];
  const targetIndex = currentIndex + direction;
  if (targetIndex < 0 || targetIndex >= visibleList.length) return;

  const itemA = visibleList[currentIndex];
  const itemB = visibleList[targetIndex];

  const idxA = allTests.value.findIndex((t) => t.id === itemA.id);
  const idxB = allTests.value.findIndex((t) => t.id === itemB.id);
  if (idxA === -1 || idxB === -1) return;

  const updated = [...allTests.value];
  [updated[idxA], updated[idxB]] = [updated[idxB], updated[idxA]];
  allTests.value = updated;

  await persistTestOrder();
};

const createEmptyQuestion = () => {
  return {
    text: "",
    image_url: "",
    options: [
      { text: "", image_url: "" },
      { text: "", image_url: "" },
      { text: "", image_url: "" },
      { text: "", image_url: "" },
    ],
    correct_option_index: 0,
    question_type: "standard",
    selectedCategoryId: null,
    subcategoryId: null,
  };
};

const openCreateModal = () => {
  isEditing.value = false;
  currentTest.value = {
    id: null,
    title: "",
    description: "",
    time_limit: null,
    is_standalone: true,
    category: "standard",
    is_trial: props.isTrialView,
    coin_price: 0,
    questions: [createEmptyQuestion()],
  };
  showTestModal.value = true;
};

const addQuestion = () => {
  currentTest.value.questions.push(createEmptyQuestion());
};

const removeQuestion = (index) => {
  currentTest.value.questions.splice(index, 1);
};

const collapsedQuestions = ref({});
const isAllCollapsed = ref(false);
const showBulkImportModal = ref(false);
const bulkText = ref("");

const toggleQuestion = (index) => {
  collapsedQuestions.value[index] = !collapsedQuestions.value[index];
};

const toggleAllCollapse = () => {
  isAllCollapsed.value = !isAllCollapsed.value;
  currentTest.value.questions.forEach((_, idx) => {
    collapsedQuestions.value[idx] = isAllCollapsed.value;
  });
};

const duplicateQuestion = (index) => {
  const original = currentTest.value.questions[index];
  const copy = JSON.parse(JSON.stringify(original));
  copy.text = copy.text ? `${copy.text} (Копия)` : "";
  currentTest.value.questions.splice(index + 1, 0, copy);
  toast.success("Вопрос продублирован");
};

const moveQuestion = (index, dir) => {
  const newIndex = index + dir;
  if (newIndex < 0 || newIndex >= currentTest.value.questions.length) return;
  const questions = [...currentTest.value.questions];
  const [removed] = questions.splice(index, 1);
  questions.splice(newIndex, 0, removed);
  currentTest.value.questions = questions;
  
  // also swap collapsed states
  const prevA = collapsedQuestions.value[index];
  const prevB = collapsedQuestions.value[newIndex];
  collapsedQuestions.value[index] = prevB;
  collapsedQuestions.value[newIndex] = prevA;
};

const addFiveQuestions = () => {
  for (let i = 0; i < 5; i++) {
    currentTest.value.questions.push(createEmptyQuestion());
  }
  toast.success("Добавлено 5 вопросов");
};

const parseBulkText = () => {
  if (!bulkText.value.trim()) {
    toast.error("Вставьте текст с вопросами");
    return;
  }
  
  // Parse format:
  // 1. Question text
  // A) Option A
  // B) Option B
  // C) Option C
  // D) Option D
  // Ответ: A (or Answer: A)
  const lines = bulkText.value.split("\n").map(l => l.trim()).filter(Boolean);
  const parsedQuestions = [];
  let currentQ = null;

  for (const line of lines) {
    // Detect question start: "1." or "1)" or "Вопрос 1:"
    const qMatch = line.match(/^(\d+[\.\)]|Вопрос\s*\d+[:\.]?)\s*(.*)/i);
    // Detect options: "A)" or "А)" or "a." or "1)"
    const optMatch = line.match(/^([A-Da-dА-Яа-яA-Z])[\.\)]\s*(.*)/i);
    // Detect answer: "Ответ: A" or "Правильный ответ: A" or "Answer: A"
    const ansMatch = line.match(/^(?:Ответ|Правильный ответ|Answer|Жауабы)[:\s]*([A-Da-dА-Да-д])/i);

    if (ansMatch && currentQ) {
      const letter = ansMatch[1].toUpperCase();
      const map = { 'A': 0, 'А': 0, 'B': 1, 'В': 1, 'Б': 1, 'C': 2, 'С': 2, 'D': 3, 'Д': 3 };
      if (map[letter] !== undefined) {
        currentQ.correct_option_index = map[letter];
      }
    } else if (optMatch && currentQ && currentQ.options.length < 6) {
      currentQ.options.push({ text: optMatch[2].trim(), image_url: "" });
    } else if (qMatch) {
      if (currentQ) {
        // Pad options to 4 if needed
        while (currentQ.options.length < 4) {
          currentQ.options.push({ text: "", image_url: "" });
        }
        parsedQuestions.push(currentQ);
      }
      currentQ = {
        text: qMatch[2] ? qMatch[2].trim() : line,
        image_url: "",
        options: [],
        correct_option_index: 0,
        question_type: "standard",
        selectedCategoryId: null,
        subcategoryId: null,
      };
    } else if (currentQ && currentQ.options.length === 0) {
      // Continuation of question text
      currentQ.text += " " + line;
    }
  }

  if (currentQ) {
    while (currentQ.options.length < 4) {
      currentQ.options.push({ text: "", image_url: "" });
    }
    parsedQuestions.push(currentQ);
  }

  if (parsedQuestions.length > 0) {
    // If the only question was 1 empty question, replace it
    if (
      currentTest.value.questions.length === 1 &&
      !currentTest.value.questions[0].text &&
      !currentTest.value.questions[0].image_url
    ) {
      currentTest.value.questions = parsedQuestions;
    } else {
      currentTest.value.questions.push(...parsedQuestions);
    }
    toast.success(`Импортировано вопросов: ${parsedQuestions.length}`);
    bulkText.value = "";
    showBulkImportModal.value = false;
  } else {
    toast.error("Не удалось распознать вопросы. Проверьте формат текста.");
  }
};

const editTest = async (test) => {
  if (questionCategories.value.length === 0) {
    await fetchQuestionCategories();
  }
  const res = await api.get(`/tests/${test.id}`);
  const data = res.data;
  const rawQuestions = data.Questions || data.questions || [];
  const mappedQuestions = rawQuestions.map((q) => {
    let selectedCategoryId = q.subcategory?.categoryId || q.subcategory?.category?.id || null;
    if (!selectedCategoryId && q.subcategoryId) {
      const foundCat = questionCategories.value.find((cat) =>
        (cat.subcategories || []).some((s) => s.id === q.subcategoryId),
      );
      if (foundCat) selectedCategoryId = foundCat.id;
    }
    return {
      ...q,
      selectedCategoryId,
      subcategoryId: q.subcategoryId || null,
    };
  });
  currentTest.value = {
    ...data,
    questions: mappedQuestions,
  };
  collapsedQuestions.value = {};
  isAllCollapsed.value = false;
  isEditing.value = true;
  showTestModal.value = true;
};

const uploadImage = async (event, targetObject) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    targetObject.image_url = res.data.url;
    toast.success(t("testManagement.addPhoto"));
  } catch (err) {
    toast.error("Error: " + err.message);
  }
};

const saveTest = async () => {
  // Validate that every question has a category & subcategory selected
  for (let i = 0; i < currentTest.value.questions.length; i++) {
    const q = currentTest.value.questions[i];
    if (!q.subcategoryId) {
      collapsedQuestions.value[i] = false;
      toast.error(format(t("testManagement.categoryRequiredError"), { num: i + 1 }));
      return;
    }
  }

  try {
    const payload = {
      title: currentTest.value.title,
      description: currentTest.value.description,
      time_limit: currentTest.value.time_limit,
      is_standalone: currentTest.value.is_standalone,
      category: currentTest.value.category,
      is_trial: currentTest.value.is_trial,
      coin_price: currentTest.value.coin_price || 0,
      questions: currentTest.value.questions.map((q) => ({
        text: q.text,
        image_url: q.image_url,
        options: q.options.map((o) => ({
          text: o.text,
          image_url: o.image_url,
        })),
        correct_option_index: q.correct_option_index,
        question_type: q.question_type || 'standard',
        subcategoryId: q.subcategoryId,
      })),
    };

    if (isEditing.value) {
      await api.put(`/tests/${currentTest.value.id}`, payload);
      toast.success(t("testManagement.successUpdated"));
    } else {
      await api.post("/tests", payload);
      toast.success(t("testManagement.successCreated"));
    }

    showTestModal.value = false;
    fetchTests();
  } catch (err) {
    toast.error("Error: " + (err.response?.data?.message || err.message));
  }
};

const handleDelete = async (test) => {
  if (!confirm(`${t("testManagement.confirmDelete")} "${test.title}"?`)) return;
  try {
    await api.delete(`/tests/${test.id}`);
    toast.success(t("testManagement.successDeleted"));
    fetchTests();
  } catch (err) {
    toast.error("Error: " + (err.response?.data?.message || err.message));
  }
};

onMounted(() => {
  fetchTests();
  fetchQuestionCategories();
});
</script>

<style scoped>
.header-section {
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eaeaea;
}
.title-lg {
  font-size: 1.8rem;
  color: #333;
  font-weight: 700;
}
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}
.course-card {
  background: white;
  border-radius: 20px;
  padding: 25px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 220px;
  border-top: 4px solid var(--primary-color);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}
.text-muted {
  color: #888;
  font-size: 0.9rem;
  font-style: italic;
}

.category-tag {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 800;
}
.category-tag.bil {
  background: #fee2e2;
  color: #ef4444;
  border: 1px solid #fecaca;
}
.category-tag-mini {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 800;
}
.trial-badge {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #dcfce7;
}

.input-group-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.input-group-row input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}
.input-group-row label {
  cursor: pointer;
  font-weight: 600;
  color: #475569;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
}
.modal-xl {
  width: 95%;
  max-width: 1000px;
  height: 90vh;
  background: #fdfdfd;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
  padding: 20px 30px;
  background: white;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-header h3 {
  margin: 0;
  color: #333;
  font-weight: 700;
}
.btn-close {
  background: none;
  border: none;
  font-size: 2rem;
  color: #999;
  cursor: pointer;
  line-height: 1;
}
.btn-close:hover {
  color: #333;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 30px;
  background: #fafafa;
  display: flex;
  flex-direction: column;
  gap: 30px;
}
.modal-footer {
  padding: 20px 30px;
  background: white;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.form-section {
  background: white;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  border: 1px solid #f0f0f0;
}
.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 15px;
}
.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.input-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.input-field {
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 1rem;
  transition: 0.3s;
  background: #fafafa;
  width: 100%;
}
.input-field:focus {
  border-color: var(--primary-color);
  outline: none;
  background: white;
  box-shadow: 0 0 0 3px var(--primary-glow);
}
.full-width {
  flex: 2;
}

.questions-section {
  flex: 1;
}
.question-card {
  background: white;
  padding: 25px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  border: 1px solid #eee;
  margin-bottom: 25px;
  transition: transform 0.2s;
}
.question-card:hover {
  border-color: rgba(230, 45, 149, 0.25);
}

.question-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}
.q-number {
  font-weight: 700;
  color: var(--primary-color);
  font-size: 1.1rem;
}
.btn-icon-danger {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fee2e2;
  color: #ef4444;
  border: none;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: 0.2s;
  flex-shrink: 0;
}
.btn-icon-danger:hover {
  background: #fecaca;
  transform: scale(1.1);
}
.btn-delete {
  background: #fee2e2;
  color: #ef4444;
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: 0.2s;
  flex-shrink: 0;
}
.btn-delete:hover {
  background: #fecaca;
  transform: scale(1.05);
}
.grow {
  flex: 1;
}

.question-main {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}
.q-input {
  flex: 1;
  font-weight: 500;
  font-size: 1.1rem;
}

.image-uploader {
  display: flex;
  align-items: center;
  gap: 10px;
}
.upload-btn {
  background: #f1f5f9;
  padding: 10px 15px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  color: #475569;
  transition: 0.2s;
  border: 1px dashed #cbd5e1;
  display: inline-block;
  white-space: nowrap;
}
.upload-btn:hover {
  background: #e2e8f0;
  border-color: #94a3b8;
}
.upload-btn.has-image {
  background: #fdf2f8;
  color: var(--primary-color);
  border-color: var(--primary-color);
}

.image-preview {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}
.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.btn-remove-img {
  position: absolute;
  top: 2px;
  right: 2px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  font-size: 10px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
}

.options-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}
.option-item {
  background: #f8fafc;
  padding: 10px 15px;
  border-radius: 10px;
  border: 2px solid transparent;
  display: flex;
  align-items: center;
  gap: 15px;
  transition: 0.2s;
}
.option-item:hover {
  background: white;
  border-color: #e2e8f0;
}
.option-item.correct {
  background: #f0fdf4;
  border-color: #4caf50;
}

.option-marker {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  color: #64748b;
}
.radio-circle {
  width: 22px;
  height: 22px;
  border: 2px solid #cbd5e1;
  border-radius: 50%;
  position: relative;
  transition: 0.2s;
  background: white;
}
.option-item.correct .radio-circle {
  border-color: #4caf50;
  background: #4caf50;
}
.option-item.correct .radio-circle::after {
  content: "✔";
  color: white;
  position: absolute;
  font-size: 12px;
  top: 0px;
  left: 4px;
}

.option-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}
.opt-input {
  padding: 8px 12px;
  font-size: 0.95rem;
  background: white;
}

.mini-uploader {
  display: flex;
  align-items: center;
  gap: 5px;
}
.mini-upload-btn {
  cursor: pointer;
  font-size: 1.2rem;
  opacity: 0.6;
  transition: 0.2s;
}
.mini-upload-btn:hover {
  opacity: 1;
  transform: scale(1.1);
}
.mini-preview {
  width: 30px;
  height: 30px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #ddd;
}
.mini-remove {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-weight: bold;
}

.btn-add-question {
  width: 100%;
  padding: 15px;
  background: white;
  border: 2px dashed #cbd5e1;
  color: #64748b;
  font-weight: 600;
  border-radius: 12px;
  cursor: pointer;
  transition: 0.2s;
}
.btn-add-question:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
}

.btn-outline {
  background: white;
  color: #64748b;
  border: 1px solid #e2e8f0;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
}
.btn-outline:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
}

.badge-blue {
  background: #fdf2f8;
  color: var(--primary-color);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}
.badge-gray {
  background: #f1f5f9;
  color: #64748b;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.85rem;
}

.animate-scale-up {
  animation: scaleUp 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
}
@keyframes scaleUp {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.questions-toolbar {
  padding: 12px 16px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}
.questions-count-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #1e293b;
}
.btn-toggle-view {
  background: white;
  border: 1px solid #cbd5e1;
  padding: 5px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: 0.2s;
}
.btn-toggle-view:hover {
  background: #f1f5f9;
  color: #0f172a;
}
.btn-bulk-import {
  background: #fdf2f8;
  border: 1px solid #fbcfe8;
  color: #db2777;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
  display: flex;
  align-items: center;
  gap: 5px;
}
.btn-bulk-import:hover {
  background: #fce7f3;
  color: #be185d;
}
.q-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  user-select: none;
  flex: 1;
  min-width: 0;
}
.collapse-icon {
  font-size: 0.75rem;
  color: #94a3b8;
  transition: 0.2s;
}
.q-preview-text {
  font-size: 0.9rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 320px;
}
.q-correct-badge {
  font-size: 0.75rem;
  background: #dcfce7;
  color: #15803d;
  padding: 2px 8px;
  border-radius: 6px;
  white-space: nowrap;
}
.btn-icon-step {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  cursor: pointer;
  transition: 0.2s;
}
.btn-icon-step:hover:not(:disabled) {
  background: #e2e8f0;
  color: #0f172a;
}
.btn-icon-step:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.card-collapsed {
  padding: 14px 20px !important;
  margin-bottom: 12px !important;
  background: #fafafa;
}
.card-collapsed .question-header {
  margin-bottom: 0 !important;
}

.modal-md {
  width: 90%;
  max-width: 600px;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
}
.bulk-instructions {
  font-size: 0.9rem;
  color: #475569;
  margin-bottom: 10px;
  line-height: 1.5;
}
.bulk-example {
  background: #f8fafc;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 0.8rem;
  color: #334155;
  border: 1px dashed #cbd5e1;
  margin-bottom: 14px;
  max-height: 140px;
  overflow-y: auto;
}
.bulk-textarea {
  font-family: monospace;
  font-size: 0.88rem;
  line-height: 1.5;
  resize: vertical;
}

@media (max-width: 992px) {
  .course-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
}

@media (max-width: 768px) {
  .modal-xl {
    width: 96%;
    height: 96vh;
    border-radius: 16px;
  }
  .modal-body {
    padding: 16px;
    gap: 16px;
  }
  .modal-header, .modal-footer {
    padding: 14px 18px;
  }
  .form-section {
    padding: 16px;
  }
  .form-row {
    flex-direction: column;
    gap: 12px;
  }
  .question-card {
    padding: 16px;
  }
  .question-main {
    flex-direction: column;
    gap: 12px;
  }
  .options-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .q-preview-text {
    max-width: 140px;
  }
  .questions-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
}

/* NIS Question Type Selector */
.nis-type-selector {
  background: linear-gradient(135deg, #eff6ff 0%, #fdf4ff 100%);
  border: 1px solid #c7d2fe;
  border-radius: 10px;
  padding: 10px 14px;
  margin-bottom: 12px;
}
.nis-type-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: #4338ca;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 8px;
}
.nis-type-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.nis-type-btn {
  flex: 1;
  min-width: 140px;
  padding: 8px 14px;
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  background: white;
  color: #475569;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}
.nis-type-btn:hover {
  border-color: #818cf8;
  color: #4338ca;
}
.nis-type-btn.active {
  background: linear-gradient(135deg, #4338ca, #6366f1);
  color: white;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(67, 56, 202, 0.3);
}
.category-tag.nis {
  background: #ede9fe;
  color: #5b21b6;
  border: 1px solid #c4b5fd;
}

.nis-pill-sm {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 6px;
  white-space: nowrap;
}
.nis-pill-sm.standard {
  background: #fdf2f8;
  color: #db2777;
  border: 1px solid #fbcfe8;
}
.nis-pill-sm.sandyk {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

/* Question Topic Category / Subcategory Selector */
.q-topic-pill {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  max-width: 280px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.q-topic-pill.missing {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}
.topic-selector-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 14px;
}
.topic-selector-box.topic-missing {
  background: #fff5f5;
  border-color: #fca5a5;
}
.topic-selector-grid {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 12px;
}
.topic-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.topic-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: #334155;
}
.topic-select {
  font-size: 0.88rem;
  padding: 8px 10px;
  background: white;
}
.topic-actions-row {
  margin-top: 8px;
  display: flex;
  justify-content: flex-end;
}
.btn-apply-topic {
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid #c7d2fe;
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-apply-topic:hover {
  background: #e0e7ff;
}
@media (max-width: 700px) {
  .topic-selector-grid {
    grid-template-columns: 1fr;
  }
}

.card-top-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.order-controls {
  display: flex;
  align-items: center;
  gap: 5px;
}
.order-badge {
  font-size: 0.75rem;
  font-weight: 800;
  color: #64748b;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 6px;
}
.btn-order-step {
  width: 26px;
  height: 26px;
  padding: 0;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-order-step:hover:not(:disabled) {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: #fff5f9;
}
.btn-order-step:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.test-card-title {
  font-size: 1.05rem;
  line-height: 1.35;
  margin-bottom: 8px;
  color: #0f172a;
}
.test-card-desc {
  font-size: 0.88rem;
  color: #475569;
  line-height: 1.45;
  margin-bottom: 12px;
}
.test-card-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.badge-coins {
  background: #fef9c3;
  color: #854d0e;
  border: 1px solid #fde047;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
}

/* Drag & Drop Reorder Styles */
.draggable-card {
  cursor: grab;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease, opacity 0.18s ease;
}
.draggable-card:active {
  cursor: grabbing;
}
.draggable-card.is-dragging {
  opacity: 0.45;
  transform: scale(0.97);
}
.draggable-card.drag-over {
  border: 2px dashed var(--primary-color);
  background: #fff5f9;
  box-shadow: 0 8px 24px rgba(230, 45, 149, 0.22);
  transform: scale(1.02);
}
.drag-handle {
  font-size: 1.15rem;
  line-height: 1;
  color: #94a3b8;
  cursor: grab;
  user-select: none;
  padding: 0 2px;
}
.draggable-card:hover .drag-handle {
  color: var(--primary-color);
}
</style>
