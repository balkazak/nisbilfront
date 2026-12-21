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
            @click="handleSelectTrial(test)"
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

    <!-- Guest Lead Gate Modal (required for unauthenticated users before taking a trial test) -->
    <div v-if="showLeadModal" class="lead-modal-overlay" @click.self="closeLeadModal">
      <div class="lead-modal-card animate-fade-in-up">
        <button type="button" class="lead-close-btn" @click="closeLeadModal">&times;</button>
        <div class="lead-badge">⚡ {{ t("trial.title") }}</div>
        <h2 class="lead-title">{{ t("trial.leadModalTitle") }}</h2>
        <p class="lead-sub">{{ t("trial.leadModalSub") }}</p>

        <form @submit.prevent="submitLeadAndStart" class="lead-form">
          <div class="lead-field">
            <label>{{ t("trial.fullNameLabel") }} *</label>
            <input
              v-model="leadForm.fullName"
              type="text"
              :placeholder="t('trial.fullNamePlaceholder')"
              required
              minlength="2"
              class="lead-input"
            />
          </div>

          <div class="lead-field">
            <label>{{ t("trial.phoneLabel") }} *</label>
            <input
              v-model="leadForm.phone"
              type="tel"
              @input="(e) => handlePhoneInput(e, leadForm, 'phone')"
              maxlength="18"
              placeholder="+7 (###) ### ## ##"
              required
              class="lead-input"
            />
          </div>

          <p v-if="leadError" class="lead-error-msg">{{ leadError }}</p>

          <div class="lead-actions">
            <button type="button" class="btn-lead-cancel" @click="closeLeadModal">
              {{ t("trial.leadCancelBtn") }}
            </button>
            <button type="submit" class="btn-lead-submit" :disabled="submittingLead">
              {{ submittingLead ? t("trial.leadSubmitting") : t("trial.leadSubmitBtn") }} &rarr;
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import api from "../api";
import MainHeader from "../components/MainHeader.vue";
import TestRunner from "../components/TestRunner.vue";
import { useLanguage } from "../composables/useLanguage";
import { usePhoneMask } from "../composables/usePhoneMask";
import { useToast } from "../composables/useToast";

const { t } = useLanguage();
const toast = useToast();
const { handlePhoneInput, isValidPhoneNumber } = usePhoneMask();

const trialTests = ref([]);
const loading = ref(false);
const selectedTrialId = ref(null);

// Guest lead gate state
const showLeadModal = ref(false);
const pendingTrialTest = ref(null);
const submittingLead = ref(false);
const leadError = ref("");
const leadForm = reactive({
  fullName: "",
  phone: "",
});

const isLoggedIn = () => {
  return !!(localStorage.getItem("token") && localStorage.getItem("user"));
};

const hasSubmittedLead = () => {
  return sessionStorage.getItem("nisbil_trial_lead_submitted") === "true";
};

const fetchTrialTests = async () => {
  loading.value = true;
  try {
    const res = await api.get("/tests/trials");
    trialTests.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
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

const handleSelectTrial = (test) => {
  if (isLoggedIn() || hasSubmittedLead()) {
    selectedTrialId.value = test.id;
    return;
  }
  pendingTrialTest.value = test;
  leadError.value = "";
  showLeadModal.value = true;
};

const closeLeadModal = () => {
  showLeadModal.value = false;
  pendingTrialTest.value = null;
  leadError.value = "";
};

const submitLeadAndStart = async () => {
  leadError.value = "";
  const cleanName = (leadForm.fullName || "").trim();
  if (cleanName.length < 2) {
    leadError.value = t("trial.fullNameError");
    return;
  }
  if (!isValidPhoneNumber(leadForm.phone)) {
    leadError.value = t("tariffs.invalidPhone");
    return;
  }

  submittingLead.value = true;
  try {
    await api.post("/leads/trial", {
      fullName: cleanName,
      phone: leadForm.phone,
      testId: pendingTrialTest.value?.id || null,
      testTitle: pendingTrialTest.value?.title || null,
    });
    sessionStorage.setItem("nisbil_trial_lead_submitted", "true");
    const targetId = pendingTrialTest.value?.id;
    showLeadModal.value = false;
    pendingTrialTest.value = null;
    if (targetId) {
      selectedTrialId.value = targetId;
    }
  } catch (err) {
    leadError.value = err.response?.data?.message || t("tariffs.error");
    toast.error(leadError.value);
  } finally {
    submittingLead.value = false;
  }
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

/* Guest Lead Gate Modal */
.lead-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(7, 10, 20, 0.78);
  backdrop-filter: blur(6px);
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.lead-modal-card {
  position: relative;
  width: 100%;
  max-width: 460px;
  background: #101626;
  border: 1.5px solid rgba(255, 46, 147, 0.45);
  border-radius: 24px;
  padding: 32px 28px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65), 0 0 30px rgba(255, 46, 147, 0.2);
  color: #f8fafc;
}
.lead-close-btn {
  position: absolute;
  top: 14px;
  right: 16px;
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1.6rem;
  line-height: 1;
  cursor: pointer;
  padding: 4px 8px;
}
.lead-close-btn:hover {
  color: #ffffff;
}
.lead-badge {
  display: inline-block;
  background: rgba(255, 46, 147, 0.18);
  color: #f472b6;
  border: 1px solid rgba(255, 46, 147, 0.35);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 0.78rem;
  font-weight: 800;
  margin-bottom: 12px;
}
.lead-title {
  margin: 0 0 8px;
  font-size: 1.45rem;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.3;
}
.lead-sub {
  margin: 0 0 22px;
  font-size: 0.92rem;
  color: #cbd5e1;
  line-height: 1.5;
}
.lead-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.lead-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lead-field label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #e2e8f0;
}
.lead-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1.5px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  font-size: 1rem;
  font-family: inherit;
  box-sizing: border-box;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.lead-input:focus {
  outline: none;
  border-color: #ff2e93;
  box-shadow: 0 0 0 3px rgba(255, 46, 147, 0.2);
}
.lead-error-msg {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 600;
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(239, 68, 68, 0.35);
  padding: 8px 12px;
  border-radius: 10px;
}
.lead-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}
.btn-lead-cancel {
  flex: 0.8;
  background: rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  padding: 12px 14px;
  font-weight: 700;
  cursor: pointer;
}
.btn-lead-submit {
  flex: 1.4;
  background: linear-gradient(135deg, #ff2e93 0%, #ff007a 55%, #9333ea 100%);
  color: #ffffff;
  border: none;
  border-radius: 12px;
  padding: 12px 18px;
  font-weight: 800;
  font-size: 0.98rem;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(255, 46, 147, 0.4);
}
.btn-lead-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
  animation: fadeInUp 0.5s ease forwards;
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
  .lead-modal-card {
    padding: 22px 16px;
    border-radius: 18px;
  }
}
</style>
