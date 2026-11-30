<template>
  <div class="trial-test-page">
    <MainHeader v-if="!selectedTrialId" />

    <main class="container" :class="{ 'full-width': selectedTrialId }">
      <div v-if="!selectedTrialId" class="trial-list-wrapper animate-fade-in-up">
        <div class="trial-hero">
          <h1 class="title">{{ t("trial.title") }}</h1>
          <p class="description">{{ t("trial.description") }}</p>
        </div>

        <div v-if="loading" class="trial-status-box">
          <div class="spinner"></div>
        </div>

        <div v-else-if="trialTests.length > 0" class="trial-grid">
          <div
            v-for="test in trialTests"
            :key="test.id"
            class="trial-item-card"
            @click="startTrial(test.id)"
          >
            <div class="trial-item-badges">
              <span class="trial-pill">✨ {{ t("testManagement.trialTag") }}</span>
              <span v-if="test.category === 'nis'" class="trial-cat-pill nis">🏛️ НИШ</span>
              <span v-else-if="test.category === 'bil'" class="trial-cat-pill bil">🏫 БИЛ</span>
            </div>
            <h2 class="trial-item-title">{{ test.title }}</h2>
            <p class="trial-item-desc">{{ test.description || t("testManagement.noDescription") }}</p>
            <div class="trial-item-meta">
              <span v-if="test.time_limit">⏱ {{ test.time_limit }} {{ t("trial.min") }}</span>
              <span v-else>⏱ {{ t("trial.noTimer") }}</span>
              <span v-if="test.questionsCount">📝 {{ test.questionsCount }}</span>
            </div>
            <button type="button" class="btn-start-trial">
              {{ t("trial.startBtn") }} &rarr;
            </button>
          </div>
        </div>

        <div v-else class="trial-status-box">
          <p>{{ t("trial.developing") }}</p>
        </div>
      </div>

      <div v-else class="test-runner-wrapper animate-fade-in">
        <button type="button" class="btn-back-trials" @click="selectedTrialId = null">
          &larr; {{ t("dashboard.backToTests") }}
        </button>
        <TestRunner
          :testId="selectedTrialId"
          :isTrial="true"
          @completed="onCompleted"
        />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api";
import MainHeader from "../components/MainHeader.vue";
import TestRunner from "../components/TestRunner.vue";
import { useLanguage } from "../composables/useLanguage";

const { t } = useLanguage();
const trialTests = ref([]);
const loading = ref(false);
const selectedTrialId = ref(null);

const fetchTrialTests = async () => {
  loading.value = true;
  try {
    const res = await api.get("/tests/trials");
    trialTests.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    // Fallback if backend /tests/trials is not yet deployed
    try {
      const single = await api.get("/tests/trial");
      trialTests.value = single.data ? [single.data] : [];
    } catch (e) {
      trialTests.value = [];
    }
  } finally {
    loading.value = false;
  }
};

const startTrial = (id) => {
  selectedTrialId.value = id;
};

const onCompleted = () => {
  selectedTrialId.value = null;
};

onMounted(fetchTrialTests);
</script>

<style scoped>
.trial-test-page {
  font-family: 'Onest', sans-serif;
  background-color: #070a14;
  min-height: 100vh;
  color: #f1f5f9;
}

.container {
  max-width: 1160px;
  margin: 0 auto;
  padding: 50px 20px;
  display: flex;
  justify-content: center;
}

.container.full-width {
  max-width: 100%;
  padding: 20px;
}

.trial-list-wrapper {
  width: 100%;
}

.trial-hero {
  text-align: center;
  max-width: 760px;
  margin: 0 auto 36px;
}

.test-runner-wrapper {
  width: 100%;
  max-width: 920px;
  margin: 0 auto;
}

.btn-back-trials {
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.16);
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 600;
  margin-bottom: 16px;
  cursor: pointer;
}
.btn-back-trials:hover {
  background: rgba(255, 46, 147, 0.2);
  border-color: rgba(255, 46, 147, 0.5);
}

.title {
  font-family: 'Onest', sans-serif;
  font-size: 2.8rem;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #ffffff 20%, #ff2e93 60%, #ff007a 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font-weight: 800;
  filter: drop-shadow(0 0 20px rgba(255, 46, 147, 0.4));
}

.description {
  font-size: 1.08rem;
  color: #cbd5e1;
  line-height: 1.6;
  margin: 0;
}

.trial-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 22px;
}

.trial-item-card {
  background: rgba(18, 24, 43, 0.9);
  border: 1.5px solid rgba(255, 46, 147, 0.3);
  border-radius: 22px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  cursor: pointer;
  transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
}
.trial-item-card:hover {
  transform: translateY(-4px);
  border-color: rgba(255, 46, 147, 0.7);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45), 0 0 24px rgba(255, 46, 147, 0.2);
}

.trial-item-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.trial-pill {
  background: rgba(34, 197, 94, 0.16);
  color: #86efac;
  border: 1px solid rgba(34, 197, 94, 0.35);
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 800;
}
.trial-cat-pill {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 800;
}
.trial-cat-pill.nis {
  background: rgba(139, 92, 246, 0.2);
  color: #ddd6fe;
  border: 1px solid rgba(139, 92, 246, 0.4);
}
.trial-cat-pill.bil {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.trial-item-title {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.35;
}
.trial-item-desc {
  margin: 0;
  font-size: 0.92rem;
  color: #cbd5e1;
  line-height: 1.5;
  flex: 1;
}
.trial-item-meta {
  display: flex;
  gap: 14px;
  font-size: 0.86rem;
  color: #94a3b8;
  font-weight: 600;
}

.btn-start-trial {
  width: 100%;
  margin-top: 6px;
  padding: 12px 20px;
  font-size: 0.98rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ff2e93 0%, #ff007a 50%, #9333ea 100%);
  color: white;
  border: none;
  border-radius: 14px;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(255, 46, 147, 0.35);
  transition: opacity 0.2s, transform 0.2s;
}
.btn-start-trial:hover {
  opacity: 0.94;
  transform: translateY(-1px);
}

.trial-status-box {
  text-align: center;
  padding: 50px 20px;
  color: #94a3b8;
  display: flex;
  justify-content: center;
}
.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid rgba(255, 255, 255, 0.12);
  border-top-color: #ff2e93;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.animate-fade-in-up {
  animation: fadeInUp 0.6s ease forwards;
}
.animate-fade-in {
  animation: fadeIn 0.4s ease forwards;
}
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 20px 8px;
  }
  .container.full-width {
    padding: 8px 6px;
  }
  .title {
    font-size: 2rem;
  }
  .trial-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .trial-item-card {
    padding: 16px 14px;
    border-radius: 16px;
  }
}
</style>
