<template>
  <div class="student-dashboard" :class="{ 'sidebar-open': isSidebarOpen }">
    <div
      v-if="isSidebarOpen"
      class="sidebar-overlay"
      @click="isSidebarOpen = false"
    ></div>
    <aside class="sidebar">
      <div class="logo-area">nis-bil.online</div>
      <nav>
        <button @click="router.push('/')">
          {{ t("nav.main") }}
        </button>
        <button
          @click="selectView('courses')"
          :class="{ active: currentView === 'courses' }"
        >
          {{ t("dashboard.myCourses") }}
        </button>
        <button
          @click="selectView('tests')"
          :class="{ active: currentView === 'tests' }"
        >
          {{ t("dashboard.testing") }}
        </button>
        <button
          @click="selectView('test-results')"
          :class="{ active: currentView === 'test-results' }"
        >
          {{ t("dashboard.testResults") }}
        </button>
        <button
          @click="selectView('results')"
          :class="{ active: currentView === 'results' }"
        >
          {{ t("dashboard.results") }}
        </button>
        <button
          @click="selectView('trial-test')"
          :class="{ active: currentView === 'trial-test' }"
        >
          {{ t("dashboard.trial") }}
        </button>
        <button
          @click="selectView('calculator')"
          :class="{ active: currentView === 'calculator' }"
        >
          {{ t("nav.calculator") }}
        </button>
        <button
          @click="selectView('tariffs')"
          :class="{ active: currentView === 'tariffs' }"
        >
          {{ t("nav.tariffs") }}
        </button>
      </nav>
      <div
        class="coins-balance"
        v-if="user"
        :title="t('dashboard.coinsTooltip')"
      >
        <span class="coin-icon">🟡</span>
        <span class="coin-text">{{ user.coins || 0 }}</span>
      </div>
      <div style="margin-top: auto; padding: 14px 10px 10px; display: flex; flex-direction: column; gap: 12px">
        <LanguageSwitcher />
        <button @click="logout" class="btn-logout">
          {{ t("dashboard.logout") }}
        </button>
      </div>
    </aside>

    <main class="content">
      <header class="mobile-header">
        <button class="hamburger" @click="isSidebarOpen = !isSidebarOpen">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div class="mobile-logo">nis-bil.online</div>
        <LanguageSwitcher />
      </header>
      <!-- Course List -->
      <div
        v-if="currentView === 'courses' && !activeCourse && !activeTestId"
        class="fade-in"
      >
        <h2 class="title-lg">
          {{ t("dashboard.availableCourses") }}
        </h2>

        <div class="info-banner mb-4">
          💡 {{ t("dashboard.earnCoinsPrompt") }}
        </div>

        <div class="course-grid">
          <div
            v-for="course in courses"
            :key="course.id"
            class="card course-card animate-scale"
            @click="openCourse(course)"
          >
            <div class="card-content">
              <h3>{{ course.title }}</h3>
              <p>{{ course.description || "Курс подготовки" }}</p>

              <!-- Course Progress bar on card -->
              <div class="course-card-progress" v-if="course.Lessons && course.Lessons.length > 0">
                <div class="progress-info-row">
                  <span class="progress-label">{{ t("dashboard.courseProgress") }}</span>
                  <span class="progress-pct">{{ getCourseProgress(course) }}%</span>
                </div>
                <div class="progress-track-sm">
                  <div
                    class="progress-fill-sm"
                    :style="{ width: getCourseProgress(course) + '%' }"
                  ></div>
                </div>
                <span class="progress-count-text">
                  {{ getCompletedLessonsCount(course) }} / {{ course.Lessons.length }} {{ t("courseManagement.lessonsCount") || "уроков" }}
                </span>
              </div>
            </div>
            <button class="btn-start">
              {{ getCourseProgress(course) > 0 ? t("dashboard.continueBtn") : t("dashboard.startBtn") }} &rarr;
            </button>
          </div>
        </div>
      </div>

      <!-- Test List -->
      <div v-if="currentView === 'tests' && !activeTestId" class="fade-in">
        <h2 class="title-lg">{{ t("dashboard.availableTests") }}</h2>

        <div class="info-banner mb-4">
          💡 {{ t("dashboard.earnCoinsPrompt") }}
        </div>

        <!-- Student Test Filter Bar -->
        <div class="student-filter-bar card mb-4">
          <div class="filter-search-wrap">
            <span class="search-icon">🔍</span>
            <input
              v-model="testSearchQuery"
              type="text"
              class="filter-search-input"
              :placeholder="t('dashboard.searchTestsPlaceholder')"
            />
            <button
              v-if="testSearchQuery"
              type="button"
              class="btn-clear-search"
              @click="testSearchQuery = ''"
            >
              &times;
            </button>
          </div>

          <div class="filter-pills-row">
            <div class="filter-group-pills">
              <button
                type="button"
                class="filter-chip"
                :class="{ active: testCategoryFilter === 'all' }"
                @click="testCategoryFilter = 'all'"
              >
                {{ t("dashboard.filterAll") }} ({{ nonTrialStandaloneTests.length }})
              </button>
              <button
                type="button"
                class="filter-chip"
                :class="{ active: testCategoryFilter === 'nis' }"
                @click="testCategoryFilter = 'nis'"
              >
                🏛️ НИШ
              </button>
              <button
                type="button"
                class="filter-chip"
                :class="{ active: testCategoryFilter === 'bil' }"
                @click="testCategoryFilter = 'bil'"
              >
                🏫 БИЛ
              </button>
              <button
                type="button"
                class="filter-chip"
                :class="{ active: testCategoryFilter === 'standard' }"
                @click="testCategoryFilter = 'standard'"
              >
                📘 {{ t("resultsView.categoryStandard") }}
              </button>
            </div>

            <div class="filter-group-pills">
              <button
                type="button"
                class="filter-chip chip-secondary"
                :class="{ active: testAccessFilter === 'all' }"
                @click="testAccessFilter = 'all'"
              >
                {{ t("dashboard.filterAll") }}
              </button>
              <button
                type="button"
                class="filter-chip chip-secondary"
                :class="{ active: testAccessFilter === 'owned' }"
                @click="testAccessFilter = 'owned'"
              >
                ✅ {{ t("dashboard.filterOwned") }}
              </button>
              <button
                type="button"
                class="filter-chip chip-secondary"
                :class="{ active: testAccessFilter === 'locked' }"
                @click="testAccessFilter = 'locked'"
              >
                🟡 {{ t("dashboard.filterLocked") }}
              </button>
            </div>
          </div>
        </div>

        <div class="course-grid test-cards-grid">
          <div
            v-for="test in filteredStandaloneTests"
            :key="test.id"
            class="card course-card test-item-card animate-scale"
            @click="openStandaloneTest(test)"
          >
            <div class="card-content">
              <div class="test-badges-row">
                <span v-if="test.category === 'nis'" class="badge-nis">🏛️ НИШ</span>
                <span v-else-if="test.category === 'bil'" class="badge-bil">🏫 БИЛ</span>
                <span class="badge-blue" v-if="test.time_limit"
                  >⏱ {{ test.time_limit }} {{ t("trial.min") }}</span
                >
                <span class="badge-blue" v-else>⏱ {{ t("trial.noTimer") }}</span>
              </div>
              <h3 class="test-item-title">{{ test.title }}</h3>
              <p class="test-item-desc">{{ test.description || t("testManagement.noDescription") }}</p>
            </div>
            <div class="test-card-footer">
              <button v-if="test.isOwned" class="btn-start-card">
                {{ t("dashboard.startBtn") }} &rarr;
              </button>
              <button
                v-else-if="test.coin_price > 0"
                class="btn-buy-card"
                @click.stop="buyTest(test)"
                :disabled="user.coins < test.coin_price"
              >
                🟡 {{ t("dashboard.buyTest", { price: test.coin_price }) }}
              </button>
              <button v-else class="btn-start-card">
                {{ t("dashboard.startBtn") }} &rarr;
              </button>
            </div>
          </div>
          <div v-if="filteredStandaloneTests.length === 0" class="empty-filter-msg">
            <p>{{ nonTrialStandaloneTests.length === 0 ? t("dashboard.noTests") : t("dashboard.noTestsFound") }}</p>
            <button
              v-if="nonTrialStandaloneTests.length > 0"
              type="button"
              class="btn-reset-filter"
              @click="resetTestFilters"
            >
              {{ t("dashboard.filterReset") }}
            </button>
          </div>
        </div>
      </div>

      <!-- Standalone / Trial Test Runner -->
      <div v-if="activeTestId" class="fade-in" style="height: 100%">
        <button
          @click="closeActiveTest"
          class="btn-back"
        >
          &larr; {{ t("dashboard.backToTests") }}
        </button>
        <TestRunner
          :testId="activeTestId"
          :isStandalone="!isActiveTestTrial"
          :isTrial="isActiveTestTrial"
          @completed="onTestCompleted"
          @open-analytics="onOpenTestAnalytics"
          @coins-updated="onCoinsUpdated"
          @cancel="onTestCancel"
        />
      </div>

      <!-- Dedicated Test Results & Topic Analytics Page (Standalone Tests Only) -->
      <div v-if="currentView === 'test-results' && !activeTestId" class="fade-in">
        <TestResultsAnalytics
          :initialResultId="selectedAnalyticsResultId"
          @go-to-tests="selectView('tests')"
          @select-result="onSelectAnalyticsResult"
          @clear-initial="onClearAnalyticsResult"
        />
      </div>

      <!-- Course Player -->
      <div v-if="activeCourse" class="course-player fade-in">
        <button @click="activeCourse = null" class="btn-back">
          &larr; {{ t("dashboard.backToCourses") }}
        </button>

        <!-- Course Progress & Resume Banner -->
        <div class="course-progress-banner card mb-4">
          <div class="progress-banner-main">
            <div>
              <span class="resume-badge">
                📍 {{ t("dashboard.currentPosition") }}:
                <strong>{{ currentLesson?.title || "Урок" }}</strong>
              </span>
              <h2 class="course-player-title">{{ activeCourse.title }}</h2>
            </div>
            <div class="banner-pct-box">
              <span class="banner-pct-num">{{ getCourseProgress(activeCourse) }}%</span>
              <span class="banner-pct-sub">
                {{ getCompletedLessonsCount(activeCourse) }} / {{ activeCourse.Lessons ? activeCourse.Lessons.length : 0 }} {{ t("courseManagement.lessonsCount") || "уроков" }}
              </span>
            </div>
          </div>
          <div class="progress-track mt-3">
            <div
              class="progress-bar-fill"
              :style="{ width: getCourseProgress(activeCourse) + '%' }"
            ></div>
          </div>
        </div>

        <div class="player-layout">
          <!-- Sidebar Lessons -->
          <div
            v-if="showMobileLessons"
            class="lesson-overlay"
            @click="showMobileLessons = false"
          ></div>
          <div
            class="lesson-sidebar card"
            :class="{ 'mobile-open': showMobileLessons }"
          >
            <div class="sidebar-header-mobile" v-if="isMobile">
              <h3 class="sidebar-title">{{ activeCourse.title }}</h3>
              <button
                @click="showMobileLessons = false"
                class="btn-close-drawer"
              >
                ✕
              </button>
            </div>
            <h3 class="sidebar-title desktop-only">{{ activeCourse.title }}</h3>
            <ul class="lesson-nav">
              <li
                v-for="(lesson, lIdx) in activeCourse.Lessons"
                :key="lesson.id"
                :class="{
                  active: currentLesson?.id === lesson.id,
                  completed: isLessonCompleted(activeCourse, lesson)
                }"
                @click="selectLesson(lesson)"
              >
                <span
                  class="lesson-marker"
                  :class="{
                    'marker-done': isLessonCompleted(activeCourse, lesson),
                    'marker-current': currentLesson?.id === lesson.id
                  }"
                >
                  {{ isLessonCompleted(activeCourse, lesson) ? "✓" : (currentLesson?.id === lesson.id ? "▶" : (lIdx + 1)) }}
                </span>
                <span class="lesson-title-text">{{ lesson.title }}</span>
                <span v-if="isLessonCompleted(activeCourse, lesson)" class="badge-done-check">
                  ✓
                </span>
              </li>
            </ul>
          </div>

          <!-- Main Content -->
          <div class="video-area card" v-if="currentLesson">
            <div class="mobile-actions">
              <button @click="currentLesson = null" class="btn-back-lessons">
                &larr; {{ t("dashboard.backToLessons") }}
              </button>
              <button
                @click="showMobileLessons = !showMobileLessons"
                class="btn-toggle-lessons"
              >
                {{
                  showMobileLessons
                    ? t("dashboard.hideLessons")
                    : t("dashboard.showLessons")
                }}
              </button>
            </div>
            <!-- Video Video -->
            <div v-if="!showTest" class="fade-in">
              <h3 class="lesson-title mb-6">{{ currentLesson.title }}</h3>
              <div
                v-for="(url, index) in currentLesson.video_urls"
                :key="'vid-' + index"
                class="video-block mb-6"
              >
                <h4
                  v-if="currentLesson.video_urls.length > 1"
                  class="text-gray-500 text-sm mb-2"
                >
                  Видео {{ index + 1 }}
                </h4>
                <div class="video-container">
                  <iframe
                    :id="'yt-lesson-video-' + currentLesson.id + '-' + index"
                    width="100%"
                    height="100%"
                    :src="getEmbedUrl(url)"
                    frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  ></iframe>
                  <!-- Nis-Bil Brand Overlay Cover -->
                  <div class="video-brand-cover">
                    <div class="brand-bubble-icon-cover">
                      <svg viewBox="0 0 32 32" fill="none" class="bubble-svg">
                        <circle cx="16" cy="16" r="14" :fill="`url(#pinkBubbleGradCover-${index})`" />
                        <circle cx="11.5" cy="14" r="2" fill="#ffffff" />
                        <circle cx="20.5" cy="14" r="2" fill="#ffffff" />
                        <path d="M11 19c1.2 1.3 3 2 5 2s3.8-.7 5-2" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                        <defs>
                          <linearGradient :id="`pinkBubbleGradCover-${index}`" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                            <stop stop-color="#ff2e93" />
                            <stop offset="1" stop-color="#ff52a8" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <div class="brand-text-cover">
                      <div class="cover-brand-title">nis-bil<span class="cover-brand-accent">.online</span></div>
                      <div class="cover-brand-sub">БІЛІМ ПЛАТФОРМАСЫ</div>
                    </div>
                    <button
                      type="button"
                      class="btn-cover-fullscreen"
                      @click="toggleContainerFullscreen"
                      title="Толық экран / На весь экран"
                      aria-label="Toggle Fullscreen"
                    >
                      <svg class="icon-enter-fs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                      </svg>
                      <svg class="icon-exit-fs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Additional Materials -->
              <div
                v-if="
                  currentLesson.materials && currentLesson.materials.length > 0
                "
                class="materials-section mb-6"
              >
                <h4 class="font-bold text-lg mb-3">
                  {{ t("courseManagement.additionalMaterials") }}
                </h4>
                <div class="materials-grid">
                  <a
                    v-for="(m, mIdx) in currentLesson.materials"
                    :key="'mat-' + mIdx"
                    :href="m.url"
                    target="_blank"
                    class="material-item"
                  >
                    <span class="material-icon">📄</span>
                    <div class="material-info">
                      <span class="material-name">{{ m.name }}</span>
                      <span class="material-ext">PDF</span>
                    </div>
                  </a>
                </div>
              </div>

              <!-- Video Watch Requirement Banner (>= 80%) -->
              <div
                v-if="currentLesson.video_urls && currentLesson.video_urls.length > 0"
                class="video-watch-banner"
                :class="{ 'is-watched': isCurrentLessonVideoWatched }"
              >
                <div class="watch-banner-text">
                  <span>{{ isCurrentLessonVideoWatched ? "✅" : "🎬" }}</span>
                  <span>
                    {{
                      isCurrentLessonVideoWatched
                        ? format(t("dashboard.videoWatchedDone"), { pct: currentLessonWatchPct })
                        : format(t("dashboard.videoWatchRequired"), { pct: currentLessonWatchPct })
                    }}
                  </span>
                </div>
                <div class="watch-progress-bar">
                  <div
                    class="watch-progress-fill"
                    :style="{ width: Math.min(100, currentLessonWatchPct) + '%' }"
                  ></div>
                </div>
              </div>

              <div class="actions-bar">
                <button
                  v-if="currentLesson.Test"
                  @click="startTest"
                  class="btn-primary animate-pulse"
                >
                  {{
                    currentLesson.solution_video_urls &&
                    currentLesson.solution_video_urls.length > 0
                      ? t("dashboard.startTest") +
                        " (" +
                        (t("dashboard.submitted") || "Сдано") +
                        ")"
                      : t("dashboard.startTest")
                  }}
                </button>

                <!-- Unlocked Solution -->
                <button
                  v-if="
                    currentLesson.solution_video_urls &&
                    currentLesson.solution_video_urls.length > 0
                  "
                  @click="showSolution = !showSolution"
                  class="btn-secondary"
                >
                  {{
                    showSolution
                      ? t("dashboard.hideReview") || "Скрыть Разбор"
                      : t("dashboard.videoReview")
                  }}
                </button>

                <!-- Locked Solution -->
                <button
                  v-else-if="currentLesson.has_solution"
                  disabled
                  class="btn-disabled"
                  :title="t('dashboard.lockedHint') || 'Сначала пройдите тест'"
                >
                  {{ t("dashboard.lockedReview") }}
                </button>
              </div>

              <div
                v-if="showSolution"
                class="solution-container fade-in mt-4 border-t pt-4"
              >
                <h4 class="font-bold text-lg mb-4">
                  {{ t("dashboard.videoReview") }}
                </h4>
                <div
                  v-for="(solUrl, sIdx) in currentLesson.solution_video_urls"
                  :key="'sol-' + sIdx"
                  class="video-block mb-4"
                >
                  <h5
                    v-if="currentLesson.solution_video_urls.length > 1"
                    class="text-sm text-gray-500 mb-1"
                  >
                    Разбор {{ sIdx + 1 }}
                  </h5>
                  <div class="video-container secondary">
                    <iframe
                      width="100%"
                      height="100%"
                      :src="getEmbedUrl(solUrl)"
                      frameborder="0"
                      allowfullscreen
                    ></iframe>
                    <!-- Nis-Bil Brand Overlay Cover -->
                    <div class="video-brand-cover">
                      <div class="brand-bubble-icon-cover">
                        <svg viewBox="0 0 32 32" fill="none" class="bubble-svg">
                          <circle cx="16" cy="16" r="14" :fill="`url(#pinkBubbleGradCoverSol-${sIdx})`" />
                          <circle cx="11.5" cy="14" r="2" fill="#ffffff" />
                          <circle cx="20.5" cy="14" r="2" fill="#ffffff" />
                          <path d="M11 19c1.2 1.3 3 2 5 2s3.8-.7 5-2" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
                          <defs>
                            <linearGradient :id="`pinkBubbleGradCoverSol-${sIdx}`" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                              <stop stop-color="#ff2e93" />
                              <stop offset="1" stop-color="#ff52a8" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                      <div class="brand-text-cover">
                        <div class="cover-brand-title">nis-bil<span class="cover-brand-accent">.online</span></div>
                        <div class="cover-brand-sub">БІЛІМ ПЛАТФОРМАСЫ</div>
                      </div>
                      <button
                        type="button"
                        class="btn-cover-fullscreen"
                        @click="toggleContainerFullscreen"
                        title="Толық экран / На весь экран"
                        aria-label="Toggle Fullscreen"
                      >
                        <svg class="icon-enter-fs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                        </svg>
                        <svg class="icon-exit-fs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Lesson Navigation and Progress Action Footer -->
              <div class="lesson-nav-footer mt-6">
                <button
                  type="button"
                  @click="goToPrevLesson"
                  :disabled="!hasPrevLesson"
                  class="btn-secondary btn-nav-step"
                >
                  ← {{ t("dashboard.prevLesson") }}
                </button>

                <button
                  type="button"
                  v-if="!currentLesson.Test && !isLessonCompleted(activeCourse, currentLesson)"
                  @click="markCurrentLessonDone"
                  class="btn-mark-done"
                >
                  ✓ {{ t("dashboard.markDone") }}
                </button>

                <button
                  type="button"
                  @click="goToNextLesson"
                  :disabled="!hasNextLesson"
                  class="btn-primary btn-nav-step"
                >
                  {{ t("dashboard.nextLesson") }} →
                </button>
              </div>
            </div>

            <!-- Test Runner (Lesson Attached) -->
            <div v-if="showTest" class="fade-in">
              <TestRunner
                :testId="currentLesson.Test.id"
                :isStandalone="false"
                :videoWatched="isCurrentLessonVideoWatched"
                @completed="onTestCompleted"
                @coins-updated="onCoinsUpdated"
                @cancel="showTest = false"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- My Results -->
      <div v-if="currentView === 'results'" class="fade-in">
        <h2 class="title-lg">{{ t("dashboard.myProgress") }}</h2>
        <div class="card">
          <table class="styled-table">
            <thead>
              <tr>
                <th>{{ t("dashboard.test") || "Тест" }}</th>
                <th>{{ t("dashboard.results") }}</th>
                <th>{{ t("dashboard.date") }}</th>
                <th style="text-align: right">{{ t("dashboard.errorReviewCol") }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="res in myResults" :key="res.id">
                <td class="font-bold">
                  {{ res.Test ? res.Test.title : t("dashboard.test") }}
                  <span v-if="res.Test?.category === 'nis'" class="badge-nis ml-2" style="font-size: 0.72rem; padding: 2px 7px;">НИШ</span>
                  <span v-else-if="res.Test?.category === 'bil'" class="badge-bil ml-2" style="font-size: 0.72rem; padding: 2px 7px;">БИЛ</span>
                </td>
                <td>
                  <span class="score-badge"
                    >{{ res.score }} / {{ res.max_score }}</span
                  >
                </td>
                <td>{{ new Date(res.createdAt).toLocaleString() }}</td>
                <td style="text-align: right">
                  <button
                    @click="openReviewModal(res)"
                    class="btn-sm btn-secondary"
                    style="padding: 6px 14px; font-size: 0.85rem; border-radius: 8px;"
                  >
                    📝 {{ t("dashboard.viewErrorsBtn") }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Past Test Review Modal -->
      <div v-if="showReviewModal" class="modal-overlay" @click.self="showReviewModal = false">
        <div class="card modal-wide animate-zoom-in" style="max-height: 90vh; overflow-y: auto; padding: 25px; max-width: 800px; width: 95%;">
          <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding-bottom: 15px; margin-bottom: 20px;">
            <div>
              <h3 style="margin: 0; font-size: 1.3rem;">📝 {{ t("dashboard.reviewModalTitle") }}: {{ selectedReviewResult?.Test?.title }}</h3>
              <p class="text-muted text-sm mt-1" v-if="selectedReviewResult">
                {{ t("dashboard.results") }}: <strong>{{ selectedReviewResult.score }} / {{ selectedReviewResult.max_score }}</strong>
              </p>
            </div>
            <button @click="showReviewModal = false" class="btn-close" style="background: none; border: none; font-size: 1.5rem; cursor: pointer;">&times;</button>
          </div>

          <div v-if="loadingReview" class="loading-state" style="text-align: center; padding: 40px;">
            <div class="spinner"></div>
          </div>
          <div v-else-if="selectedReviewResult && selectedReviewResult.questionsReview">
            <!-- Filter Pills -->
            <div class="review-filters mb-4">
              <button
                type="button"
                class="filter-pill"
                :class="{ active: historyReviewFilter === 'all' }"
                @click="historyReviewFilter = 'all'"
              >
                {{ t("testRunner.allQuestions") }} ({{ selectedReviewResult.questionsReview.length }})
              </button>
              <button
                type="button"
                class="filter-pill filter-pill-error"
                :class="{ active: historyReviewFilter === 'errors' }"
                @click="historyReviewFilter = 'errors'"
              >
                ❌ {{ t("testRunner.onlyErrors") }} ({{ selectedReviewResult.questionsReview.filter(q => !q.isCorrect).length }})
              </button>
              <button
                type="button"
                class="filter-pill filter-pill-correct"
                :class="{ active: historyReviewFilter === 'correct' }"
                @click="historyReviewFilter = 'correct'"
              >
                ✅ {{ t("testRunner.onlyCorrect") }} ({{ selectedReviewResult.questionsReview.filter(q => q.isCorrect).length }})
              </button>
            </div>

            <!-- List of Questions -->
            <div class="review-list">
              <div
                v-for="(q, qIndex) in filteredHistoryQuestions"
                :key="q.id"
                class="review-card"
                :class="{
                  'status-correct': q.isCorrect,
                  'status-error': !q.isCorrect && q.userAnswer !== null,
                  'status-unanswered': q.userAnswer === null
                }"
              >
                <div class="review-card-header">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="review-q-num">{{ t("testRunner.question") }} #{{ q.order || qIndex + 1 }}</span>
                    <span
                      v-if="selectedReviewResult?.Test?.category === 'nis' || selectedReviewResult?.category === 'nis'"
                      class="nis-badge"
                      :class="q.question_type === 'sandyk_sippattama' ? 'badge-sandyk' : 'badge-standard'"
                    >
                      {{ q.question_type === 'sandyk_sippattama' ? '📗 ' + (t("testManagement.questionTypeSandyk") || 'Сандық сипаттама (+5)') : '📘 ' + (t("testManagement.questionTypeStandard") || 'Стандарт (+10)') }}
                    </span>
                  </div>
                  <div class="review-status-badge">
                    <span v-if="q.isCorrect" class="badge-status badge-success">
                      ✅ {{ t("testRunner.correctStatus") }} (+{{ getReviewQuestionScore(q) }})
                    </span>
                    <span v-else-if="q.userAnswer !== null" class="badge-status badge-danger">
                      ❌ {{ t("testRunner.errorStatus") }}
                    </span>
                    <span v-else class="badge-status badge-warning">
                      ⚠️ {{ t("testRunner.notAnsweredStatus") }}
                    </span>
                  </div>
                </div>

                <p class="review-q-text">{{ q.text }}</p>
                <div v-if="q.image_url" class="review-image-wrap">
                  <img :src="q.image_url" class="review-q-image" alt="Question Image" />
                </div>

                <div class="review-options-list">
                  <div
                    v-for="(opt, optIdx) in q.options"
                    :key="optIdx"
                    class="review-option"
                    :class="{
                      'is-correct-target': optIdx === q.correct_option_index,
                      'is-user-wrong': optIdx === q.userAnswer && !q.isCorrect,
                      'is-user-correct': optIdx === q.userAnswer && q.isCorrect
                    }"
                  >
                    <div class="option-marker">
                      <span v-if="optIdx === q.correct_option_index">✓</span>
                      <span v-else-if="optIdx === q.userAnswer && !q.isCorrect">✕</span>
                      <span v-else>{{ String.fromCharCode(65 + optIdx) }}</span>
                    </div>

                    <div class="review-opt-body">
                      <span v-if="opt.text" class="review-opt-text">{{ opt.text }}</span>
                      <img v-if="opt.image_url" :src="opt.image_url" class="review-opt-image" alt="Option Image" />
                    </div>

                    <div class="review-option-tag">
                      <span
                        v-if="optIdx === q.correct_option_index && optIdx === q.userAnswer"
                        class="tag-pill tag-correct"
                      >
                        ✓ {{ t("testRunner.yourCorrectAnswerBadge") }}
                      </span>
                      <span
                        v-else-if="optIdx === q.correct_option_index"
                        class="tag-pill tag-correct"
                      >
                        ✓ {{ t("testRunner.correctAnswerBadge") }}
                      </span>
                      <span
                        v-else-if="optIdx === q.userAnswer && !q.isCorrect"
                        class="tag-pill tag-wrong"
                      >
                        ✕ {{ t("testRunner.yourWrongAnswerBadge") }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style="text-align: right; margin-top: 25px;">
            <button @click="showReviewModal = false" class="btn-primary" style="padding: 10px 24px;">{{ t("dashboard.closeBtn") }}</button>
          </div>
        </div>
      </div>

      <!-- Trial Tests (All tests marked as is_trial) -->
      <div v-if="currentView === 'trial-test' && !activeTestId" class="fade-in">
        <h2 class="title-lg">{{ t("dashboard.trial") }}</h2>
        <p class="trial-section-sub">{{ t("trial.description") }}</p>

        <div v-if="trialTests.length > 0" class="course-grid test-cards-grid">
          <div
            v-for="test in trialTests"
            :key="'trial-' + test.id"
            class="card course-card test-item-card animate-scale"
            @click="openTrialTest(test)"
          >
            <div class="card-content">
              <div class="test-badges-row">
                <span class="badge-trial-pill">✨ {{ t("testManagement.trialTag") }}</span>
                <span v-if="test.category === 'nis'" class="badge-nis">🏛️ НИШ</span>
                <span v-else-if="test.category === 'bil'" class="badge-bil">🏫 БИЛ</span>
                <span class="badge-blue" v-if="test.time_limit"
                  >⏱ {{ test.time_limit }} {{ t("trial.min") }}</span
                >
                <span class="badge-blue" v-else>⏱ {{ t("trial.noTimer") }}</span>
                <span class="badge-gray-pill" v-if="test.questionsCount">
                  📝 {{ test.questionsCount }}
                </span>
              </div>
              <h3 class="test-item-title">{{ test.title }}</h3>
              <p class="test-item-desc">{{ test.description || t("testManagement.noDescription") }}</p>
            </div>
            <div class="test-card-footer">
              <button class="btn-start-card">
                {{ t("trial.startBtn") }} &rarr;
              </button>
            </div>
          </div>
        </div>

        <div v-else class="card" style="padding: 40px; text-align: center; color: #64748b">
          {{ t("trial.developing") }}
        </div>
      </div>

      <!-- Calculator -->
      <div v-if="currentView === 'calculator'" class="fade-in">
        <h2 class="title-lg">{{ t("calculator.title") }}</h2>
        <div class="card" style="padding: 30px; border-radius: 20px">
          <div
            class="tabs"
            style="
              display: flex;
              gap: 10px;
              margin-bottom: 20px;
              border-bottom: 1px solid #eee;
              padding-bottom: 10px;
            "
          >
            <button
              :class="{ active: calcTab === 'nzm' }"
              @click="calcTab = 'nzm'"
              class="tab-btn"
            >
              {{ t("calculator.nzm") }}
            </button>
            <button
              :class="{ active: calcTab === 'bil' }"
              @click="calcTab = 'bil'"
              class="tab-btn"
            >
              {{ t("calculator.bil") }}
            </button>
          </div>

          <div
            class="calc-container"
            style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px"
          >
            <!-- Inputs -->
            <div
              class="calc-inputs"
              style="
                background: #fdfdfd;
                padding: 20px;
                border-radius: 12px;
                border: 1px solid #f0f0f0;
              "
            >
              <div
                v-if="calcTab === 'nzm'"
                class="form-grid"
                style="display: grid; grid-template-columns: 1fr; gap: 15px"
              >
                <div
                  class="form-group"
                  v-for="field in nzmFields"
                  :key="field.id"
                >
                  <label
                    style="
                      display: block;
                      font-size: 0.85rem;
                      font-weight: 600;
                      margin-bottom: 5px;
                    "
                    >{{ t(`calculator.${field.id}`) }}</label
                  >
                  <input
                    type="number"
                    v-model.number="nzmValues[field.id]"
                    min="0"
                    :max="field.max"
                    :class="{ 'calc-input-error': nzmValidation.errors[field.id] }"
                    style="
                      width: 100%;
                      padding: 10px;
                      border-radius: 8px;
                      border: 1px solid #ddd;
                    "
                    :placeholder="'0 – ' + field.max"
                  />
                  <span v-if="nzmValidation.errors[field.id]" class="calc-field-error">
                    {{ format(t("calculator.rangeError"), { max: field.max }) }}
                  </span>
                </div>
                <p v-if="!nzmValidation.isValid" class="calc-hint-inline">
                  {{ t("calculator.fillAllNzm") }}
                </p>
                <button
                  @click="calculateNzm"
                  class="btn-primary"
                  :disabled="!nzmValidation.isValid"
                  style="margin-top: 10px"
                >
                  {{ t("calculator.check") }}
                </button>
              </div>
              <div v-if="calcTab === 'bil'" class="form-group">
                <label
                  style="
                    display: block;
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin-bottom: 5px;
                  "
                  >{{ t("calculator.bilScore") }} (0–{{ BIL_MAX_SCORE }})</label
                >
                <input
                  type="number"
                  v-model.number="bilScoreValue"
                  min="0"
                  :max="BIL_MAX_SCORE"
                  :class="{ 'calc-input-error': bilValidation.error }"
                  style="
                    width: 100%;
                    padding: 10px;
                    border-radius: 8px;
                    border: 1px solid #ddd;
                    margin-bottom: 6px;
                  "
                  :placeholder="t('calculator.enterBilScore')"
                />
                <span v-if="bilValidation.error" class="calc-field-error" style="display: block; margin-bottom: 10px">
                  {{ format(t("calculator.rangeError"), { max: BIL_MAX_SCORE }) }}
                </span>
                <button
                  @click="calculateBil"
                  class="btn-primary"
                  :disabled="!bilValidation.isValid"
                  style="width: 100%; margin-top: 8px"
                >
                  {{ t("calculator.check") }}
                </button>
              </div>
            </div>

            <!-- Results -->
            <div class="calc-results" v-if="calcShowResults">
              <h3 style="margin-bottom: 15px">
                {{ t("calculator.percentage") }}
              </h3>
              <div style="max-height: 400px; overflow-y: auto">
                <table style="width: 100%; border-collapse: collapse">
                  <tr
                    v-for="s in calcTab === 'nzm' ? nzmResults : bilResults"
                    :key="s.name"
                  >
                    <td
                      style="
                        padding: 8px 0;
                        border-bottom: 1px solid #eee;
                        font-size: 0.9rem;
                      "
                    >
                      {{ s.name }}
                    </td>
                    <td
                      style="
                        padding: 8px 0;
                        border-bottom: 1px solid #eee;
                        text-align: right;
                      "
                    >
                      <span
                        class="tag"
                        :class="getPercentageColor(s.percentage)"
                        >{{ s.percentage }}%</span
                      >
                    </td>
                  </tr>
                </table>
              </div>
            </div>
            <div
              v-else
              style="
                display: flex;
                align-items: center;
                justify-content: center;
                color: #999;
                text-align: center;
              "
            >
              {{ t("calculator.fillForm") }}
            </div>
          </div>
        </div>
      </div>

      <!-- Tariffs -->
      <div v-if="currentView === 'tariffs'" class="fade-in">
        <h2 class="title-lg">{{ t("nav.tariffs") }}</h2>
        <div
          class="pricing-grid"
          style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 15px;
            max-width: 1000px;
            margin: 0 auto;
          "
        >
          <div
            v-for="plan in localPricingPlans"
            :key="plan.id"
            class="card pricing-item"
            :class="{ active: selectedTariff === plan.id }"
            @click="selectTariff(plan.id)"
            style="
              padding: 15px;
              cursor: pointer;
              transition: 0.3s;
              border: 2px solid transparent;
            "
          >
            <h3 style="margin-bottom: 12px; font-size: 1.15rem; font-weight: 700; color: #111827">
              {{ plan.name }}
            </h3>
            <ul
              style="
                list-style: none;
                padding: 0;
                margin-bottom: 10px;
                text-align: left;
                font-size: 0.8rem;
                color: #666;
              "
            >
              <li
                v-for="(feat, idx) in plan.features"
                :key="idx"
                style="margin-bottom: 3px"
              >
                ✓ {{ feat }}
              </li>
            </ul>
          </div>
        </div>

        <div
          v-if="selectedTariff"
          class="card"
          style="
            margin-top: 25px;
            padding: 25px;
            max-width: 500px;
            margin-left: auto;
            margin-right: auto;
          "
        >
          <h3
            style="margin-bottom: 15px; text-align: center; font-size: 1.1rem"
          >
            {{ t("tariffs.submitTitle") }}: {{ selectedTariffName }}
          </h3>
          <div style="display: flex; flex-direction: column; gap: 12px">
            <input
              type="tel"
              v-model="appPhone"
              @input="(e) => formatPhoneInput(e, appPhone)"
              maxlength="18"
              placeholder="+7 (###) ### ## ##"
              style="padding: 10px; border: 1px solid #ddd; border-radius: 8px"
            />
            <textarea
              v-model="appComment"
              :placeholder="t('tariffs.comment')"
              style="padding: 10px; border: 1px solid #ddd; border-radius: 8px"
              rows="2"
            ></textarea>
            <button
              class="btn-primary"
              style="
                background: linear-gradient(135deg, #ff2e93, #ff007a);
                border: none;
                padding: 12px;
                font-weight: bold;
                box-shadow: 0 4px 15px rgba(255, 46, 147, 0.4);
              "
              @click="submitApp"
            >
              {{ t("tariffs.submitBtn") }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "../api";
import TestRunner from "../components/TestRunner.vue";
import TestResultsAnalytics from "../components/TestResultsAnalytics.vue";
import LanguageSwitcher from "../components/LanguageSwitcher.vue";
import { useToast } from "../composables/useToast";
import { useLanguage } from "../composables/useLanguage";
import { usePhoneMask } from "../composables/usePhoneMask";
import {
  BIL_MAX_SCORE,
  nzmFields,
  nzmSchools,
  bilSchools,
  getNzmPercentage,
  getBilPercentage,
  validateNzmValues,
  validateBilScore,
} from "../utils/calculatorData";

const router = useRouter();
const route = useRoute();
const toast = useToast();
const { t, tm, format } = useLanguage();
const { handlePhoneInput: formatPhoneInput, isValidPhoneNumber } = usePhoneMask();

const currentView = ref("courses");
const courses = ref([]);
const myResults = ref([]);
const standaloneTests = ref([]);
const trialTests = ref([]);
const testSearchQuery = ref("");
const testCategoryFilter = ref("all"); // 'all' | 'nis' | 'bil' | 'standard'
const testAccessFilter = ref("all"); // 'all' | 'owned' | 'locked'

const nonTrialStandaloneTests = computed(() => {
  return standaloneTests.value.filter((t) => !t.is_trial);
});

const filteredStandaloneTests = computed(() => {
  const q = testSearchQuery.value.trim().toLowerCase();
  return nonTrialStandaloneTests.value.filter((t) => {
    if (testCategoryFilter.value !== "all") {
      const cat = t.category || "standard";
      if (cat !== testCategoryFilter.value) return false;
    }
    if (testAccessFilter.value === "owned") {
      if (!(t.isOwned || !t.coin_price || t.coin_price <= 0)) return false;
    } else if (testAccessFilter.value === "locked") {
      if (t.isOwned || !t.coin_price || t.coin_price <= 0) return false;
    }
    if (q) {
      const hay = `${t.title || ""} ${t.description || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

const resetTestFilters = () => {
  testSearchQuery.value = "";
  testCategoryFilter.value = "all";
  testAccessFilter.value = "all";
};
const user = ref(JSON.parse(localStorage.getItem("user") || "{}"));
const activeCourse = ref(null);
const currentLesson = ref(null);
const activeTestId = ref(null);
const isActiveTestTrial = ref(false);
const selectedAnalyticsResultId = ref(null);
const showTest = ref(false);
const showSolution = ref(false);
const isSidebarOpen = ref(false);
const calcTab = ref("nzm");
const nzmValues = reactive({
  mathematics: null,
  numericalCharacteristics: null,
  naturalScience: null,
  kazakh: null,
  russian: null,
  english: null,
});
const bilScoreValue = ref(null);
const nzmResults = ref([]);
const bilResults = ref([]);
const calcShowResults = ref(false);
const showMobileLessons = ref(false);
const isMobile = ref(window.innerWidth <= 992);

// Past test review modal
const showReviewModal = ref(false);
const loadingReview = ref(false);
const selectedReviewResult = ref(null);
const historyReviewFilter = ref("all");

const getReviewQuestionScore = (q) => {
  if (q.points_awarded !== undefined) return q.points_awarded;
  if (q.question_type === 'sandyk_sippattama') return 5;
  const isNis = selectedReviewResult.value?.Test?.category === 'nis' || selectedReviewResult.value?.category === 'nis';
  if (isNis) return 10;
  const isBil = selectedReviewResult.value?.Test?.category === 'bil' || selectedReviewResult.value?.category === 'bil';
  if (isBil) return 4;
  return q.score_value || 1;
};

const openReviewModal = async (resItem) => {
  showReviewModal.value = true;
  loadingReview.value = true;
  historyReviewFilter.value = "all";
  selectedReviewResult.value = null;
  try {
    const res = await api.get(`/results/${resItem.id}/review`);
    selectedReviewResult.value = res.data;
  } catch (err) {
    toast.error("Не удалось загрузить разбор: " + (err.response?.data?.message || err.message));
    showReviewModal.value = false;
  } finally {
    loadingReview.value = false;
  }
};

const filteredHistoryQuestions = computed(() => {
  if (!selectedReviewResult.value || !selectedReviewResult.value.questionsReview)
    return [];
  const list = selectedReviewResult.value.questionsReview;
  if (historyReviewFilter.value === "errors") {
    return list.filter((q) => !q.isCorrect);
  }
  if (historyReviewFilter.value === "correct") {
    return list.filter((q) => q.isCorrect);
  }
  return list;
});

const localPricingPlans = computed(() => [
  {
    id: "bil_online",
    name: t("tariffs.p5.name"),
    price: 69000,
    originalPrice: 125000,
    features: tm("tariffs.p5.features") || [],
  },
  {
    id: "nzm_online",
    name: t("tariffs.p1.name"),
    price: 42000,
    originalPrice: 75000,
    features: tm("tariffs.p1.features") || [],
  },
  {
    id: "math_package",
    name: t("tariffs.p2.name"),
    price: 19000,
    originalPrice: 53000,
    features: tm("tariffs.p2.features") || [],
  },
  {
    id: "logic_package",
    name: t("tariffs.p3.name"),
    price: 14900,
    originalPrice: 20000,
    features: tm("tariffs.p3.features") || [],
  },
  {
    id: "bil_bundle",
    name: t("tariffs.p4.name"),
    price: 29900,
    originalPrice: 76000,
    features: tm("tariffs.p4.features") || [],
  },
]);

const selectedTariff = ref(null);
const appPhone = ref("");
const appComment = ref("");

const selectedTariffName = computed(() => {
  const plan = localPricingPlans.value.find(
    (p) => p.id === selectedTariff.value,
  );
  return plan ? plan.name : "";
});

const checkMobile = () => {
  isMobile.value = window.innerWidth <= 992;
};

const selectView = (view, skipPush = false) => {
  currentView.value = view;
  isSidebarOpen.value = false;
  activeCourse.value = null;
  currentLesson.value = null;
  activeTestId.value = null;
  isActiveTestTrial.value = false;
  showTest.value = false;
  cleanupVideoTrackers();
  if (view === "trial-test") {
    fetchTrialTests();
  }
  if (view !== "test-results") {
    selectedAnalyticsResultId.value = null;
  }
  if (!skipPush) {
    const targetPath = `/student-dashboard/${view}`;
    if (route.path !== targetPath) {
      router.push(targetPath);
    }
  }
};

const fetchCourses = async () => {
  const res = await api.get("/courses");
  if (Array.isArray(res.data)) {
    res.data.forEach((c) => {
      if (c && c.Lessons) {
        c.Lessons.sort((a, b) => {
          const numA = (a.order !== undefined && a.order !== null && a.order !== 0)
            ? a.order
            : parseInt((a.title || "").match(/^(\d+)/)?.[1] || "999999", 10);
          const numB = (b.order !== undefined && b.order !== null && b.order !== 0)
            ? b.order
            : parseInt((b.title || "").match(/^(\d+)/)?.[1] || "999999", 10);
          if (numA !== numB) return numA - numB;
          return (a.id || 0) - (b.id || 0);
        });
      }
    });
  }
  courses.value = res.data;
};

const fetchResults = async () => {
  const res = await api.get("/results/me");
  myResults.value = res.data;
};

const fetchUser = async () => {
  try {
    const res = await api.get("/auth/me");
    const { refreshToken, ...userData } = res.data;
    if (refreshToken && !localStorage.getItem("refreshToken")) {
      localStorage.setItem("refreshToken", refreshToken);
    }
    user.value = userData;
    localStorage.setItem("user", JSON.stringify(userData));
  } catch (err) {
    console.error("Failed to fetch user data", err);
  }
};

const fetchStandaloneTests = async () => {
  const res = await api.get("/tests?is_standalone=true");
  standaloneTests.value = res.data;
  // Sync fallback trial list if /tests/trials hasn't populated yet
  if (trialTests.value.length === 0 && Array.isArray(res.data)) {
    const fallbackTrials = res.data.filter((t) => t.is_trial);
    if (fallbackTrials.length > 0) {
      trialTests.value = fallbackTrials;
    }
  }
};

const fetchTrialTests = async () => {
  try {
    const res = await api.get("/tests/trials");
    trialTests.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    // Fallback if backend /tests/trials is not yet deployed
    const fallback = standaloneTests.value.filter((t) => t.is_trial);
    if (fallback.length > 0) {
      trialTests.value = fallback;
    } else {
      try {
        const single = await api.get("/tests/trial");
        trialTests.value = single.data ? [single.data] : [];
      } catch (e) {
        trialTests.value = [];
      }
    }
  }
};

const getProgressStorageKey = (courseId) => {
  const userId = user.value?.id || "guest";
  return `nisbil_student_course_${userId}_${courseId}`;
};

const getStoredProgress = (courseId) => {
  try {
    const raw = localStorage.getItem(getProgressStorageKey(courseId));
    return raw ? JSON.parse(raw) : { lastLessonId: null, completedLessonIds: [] };
  } catch (e) {
    return { lastLessonId: null, completedLessonIds: [] };
  }
};

const saveStoredProgress = (courseId, lastLessonId, completedLessonIds) => {
  try {
    const current = getStoredProgress(courseId);
    const updated = {
      lastLessonId:
        lastLessonId !== undefined && lastLessonId !== null
          ? lastLessonId
          : current.lastLessonId,
      completedLessonIds: completedLessonIds || current.completedLessonIds || [],
    };
    localStorage.setItem(getProgressStorageKey(courseId), JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save progress in localStorage", e);
  }
};

// Video watch tracking (>= 80% watched required for coins & lesson completion)
const VIDEO_WATCH_THRESHOLD = 80;
const lessonWatchPercentMap = reactive({});
let ytPlayers = [];
let ytPollInterval = null;
const lessonWatchedSeconds = {};

const getWatchStorageKey = (lessonId) => {
  const userId = user.value?.id || "guest";
  return `nisbil_video_watch_${userId}_${lessonId}`;
};

const getStoredWatchPct = (lessonId) => {
  if (!lessonId) return 0;
  if (lessonWatchPercentMap[lessonId] !== undefined) {
    return lessonWatchPercentMap[lessonId];
  }
  try {
    const val = parseInt(localStorage.getItem(getWatchStorageKey(lessonId)) || "0", 10);
    const pct = Number.isFinite(val) ? val : 0;
    lessonWatchPercentMap[lessonId] = pct;
    return pct;
  } catch {
    return 0;
  }
};

const saveWatchPct = (lessonId, pct) => {
  const clamped = Math.max(getStoredWatchPct(lessonId), Math.min(100, Math.round(pct)));
  lessonWatchPercentMap[lessonId] = clamped;
  try {
    localStorage.setItem(getWatchStorageKey(lessonId), String(clamped));
  } catch {
    // ignore storage quota errors
  }
};

const isLessonVideoWatched = (lesson) => {
  if (!lesson) return true;
  if (!Array.isArray(lesson.video_urls) || lesson.video_urls.length === 0) return true;
  return getStoredWatchPct(lesson.id) >= VIDEO_WATCH_THRESHOLD;
};

const currentLessonWatchPct = computed(() => {
  if (!currentLesson.value) return 0;
  return getStoredWatchPct(currentLesson.value.id);
});

const isCurrentLessonVideoWatched = computed(() => {
  return isLessonVideoWatched(currentLesson.value);
});

const cleanupVideoTrackers = () => {
  if (ytPollInterval) {
    clearInterval(ytPollInterval);
    ytPollInterval = null;
  }
  ytPlayers.forEach((p) => {
    try {
      if (p && typeof p.destroy === "function") p.destroy();
    } catch {
      // ignore
    }
  });
  ytPlayers = [];
};

const ensureYouTubeApiLoaded = () => {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === "function") prevCallback();
      resolve();
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });
};

const initLessonVideoTrackers = async () => {
  cleanupVideoTrackers();
  const lesson = currentLesson.value;
  if (!lesson || !Array.isArray(lesson.video_urls) || lesson.video_urls.length === 0) return;
  if (showTest.value) return;

  await nextTick();
  await ensureYouTubeApiLoaded();
  if (!currentLesson.value || currentLesson.value.id !== lesson.id || showTest.value) return;

  const lessonId = lesson.id;
  if (!lessonWatchedSeconds[lessonId]) {
    lessonWatchedSeconds[lessonId] = new Set();
  }

  lesson.video_urls.forEach((_, idx) => {
    const elId = `yt-lesson-video-${lessonId}-${idx}`;
    const iframeEl = document.getElementById(elId);
    if (!iframeEl || !window.YT?.Player) return;
    try {
      const player = new window.YT.Player(elId);
      ytPlayers.push(player);
    } catch {
      // ignore player init failure
    }
  });

  if (ytPlayers.length > 0) {
    ytPollInterval = setInterval(() => {
      let totalDuration = 0;
      ytPlayers.forEach((player, idx) => {
        try {
          if (typeof player.getDuration !== "function") return;
          const dur = player.getDuration() || 0;
          totalDuration += dur;
          if (typeof player.getPlayerState === "function" && player.getPlayerState() === 1) {
            const cur = Math.floor(player.getCurrentTime() || 0);
            lessonWatchedSeconds[lessonId].add(`${idx}:${cur}`);
          }
        } catch {
          // ignore cross-origin transient state
        }
      });
      if (totalDuration > 0) {
        const pct = Math.min(100, (lessonWatchedSeconds[lessonId].size / totalDuration) * 100);
        if (pct > getStoredWatchPct(lessonId)) {
          saveWatchPct(lessonId, pct);
        }
      }
    }, 1000);
  }
};

const isLessonCompleted = (course, lesson) => {
  if (!course || !lesson) return false;
  if (!isLessonVideoWatched(lesson)) return false;
  if (lesson.isTestCompleted) return true;
  if (
    lesson.Test &&
    myResults.value &&
    myResults.value.some((r) => r.TestId === lesson.Test.id)
  ) {
    return true;
  }
  const prog = getStoredProgress(course.id);
  return (prog.completedLessonIds || []).includes(lesson.id);
};

const getCompletedLessonsCount = (course) => {
  if (!course || !course.Lessons || course.Lessons.length === 0) return 0;
  return course.Lessons.filter((l) => isLessonCompleted(course, l)).length;
};

const getCourseProgress = (course) => {
  if (!course || !course.Lessons || course.Lessons.length === 0) return 0;
  const done = getCompletedLessonsCount(course);
  return Math.round((done / course.Lessons.length) * 100);
};

const openCourse = async (course, targetLessonId = null, skipPush = false) => {
  const res = await api.get(`/courses/${course.id}`);
  if (res.data && res.data.Lessons) {
    res.data.Lessons.sort((a, b) => {
      const numA = (a.order !== undefined && a.order !== null && a.order !== 0)
        ? a.order
        : parseInt((a.title || "").match(/^(\d+)/)?.[1] || "999999", 10);
      const numB = (b.order !== undefined && b.order !== null && b.order !== 0)
        ? b.order
        : parseInt((b.title || "").match(/^(\d+)/)?.[1] || "999999", 10);
      if (numA !== numB) return numA - numB;
      return (a.id || 0) - (b.id || 0);
    });
  }
  currentView.value = "courses";
  activeCourse.value = res.data;
  showTest.value = false;
  showSolution.value = false;

  const lessons = activeCourse.value.Lessons || [];
  if (lessons.length === 0) {
    currentLesson.value = null;
    if (!skipPush) {
      const path = `/student-dashboard/courses/${course.id}`;
      if (route.path !== path) router.push(path);
    }
    return;
  }

  let targetLesson = null;
  if (targetLessonId) {
    targetLesson = lessons.find((l) => String(l.id) === String(targetLessonId));
  }

  if (!targetLesson) {
    const prog = getStoredProgress(course.id);
    if (prog.lastLessonId) {
      const saved = lessons.find((l) => l.id === prog.lastLessonId);
      // If saved lesson is already completed, advance to first uncompleted lesson
      if (saved && !isLessonCompleted(activeCourse.value, saved)) {
        targetLesson = saved;
      }
    }
  }

  if (!targetLesson) {
    targetLesson = lessons.find((l) => !isLessonCompleted(activeCourse.value, l));
  }

  if (!targetLesson) {
    targetLesson = lessons[0];
  }

  selectLesson(targetLesson, skipPush);
};

const selectLesson = (lesson, skipPush = false) => {
  currentLesson.value = lesson;
  showTest.value = false;
  showSolution.value = false;
  showMobileLessons.value = false;

  if (activeCourse.value && lesson) {
    const prog = getStoredProgress(activeCourse.value.id);
    saveStoredProgress(activeCourse.value.id, lesson.id, prog.completedLessonIds);
    if (!skipPush) {
      const path = `/student-dashboard/courses/${activeCourse.value.id}/${lesson.id}`;
      if (route.path !== path) {
        router.push(path);
      }
    }
    initLessonVideoTrackers();
  }
};

const currentLessonIndex = computed(() => {
  if (!activeCourse.value || !currentLesson.value || !activeCourse.value.Lessons)
    return -1;
  return activeCourse.value.Lessons.findIndex(
    (l) => l.id === currentLesson.value.id,
  );
});

const hasPrevLesson = computed(() => {
  return currentLessonIndex.value > 0;
});

const hasNextLesson = computed(() => {
  if (!activeCourse.value || !activeCourse.value.Lessons) return false;
  return (
    currentLessonIndex.value >= 0 &&
    currentLessonIndex.value < activeCourse.value.Lessons.length - 1
  );
});

const goToPrevLesson = () => {
  if (hasPrevLesson.value) {
    selectLesson(activeCourse.value.Lessons[currentLessonIndex.value - 1]);
  }
};

const goToNextLesson = () => {
  if (hasNextLesson.value) {
    // If current lesson has no test, automatically mark it done as student advances
    if (!currentLesson.value.Test) {
      const prog = getStoredProgress(activeCourse.value.id);
      const completed = new Set(prog.completedLessonIds || []);
      completed.add(currentLesson.value.id);
      saveStoredProgress(
        activeCourse.value.id,
        currentLesson.value.id,
        Array.from(completed),
      );
    }
    selectLesson(activeCourse.value.Lessons[currentLessonIndex.value + 1]);
  }
};

const markCurrentLessonDone = () => {
  if (!activeCourse.value || !currentLesson.value) return;
  if (!isLessonVideoWatched(currentLesson.value)) {
    toast.error(format(t("dashboard.videoWatchRequired"), { pct: currentLessonWatchPct.value }));
    return;
  }
  const prog = getStoredProgress(activeCourse.value.id);
  const completed = new Set(prog.completedLessonIds || []);
  completed.add(currentLesson.value.id);
  const lessons = activeCourse.value.Lessons || [];
  const idx = lessons.findIndex((l) => l.id === currentLesson.value.id);
  const nextLessonId = idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1].id : currentLesson.value.id;
  saveStoredProgress(
    activeCourse.value.id,
    nextLessonId,
    Array.from(completed),
  );
  toast.success("Урок пройден! Прогресс обновлен");
};

const isContainerFullscreen = ref(false);
const activeFullscreenContainer = ref(null);

const toggleContainerFullscreen = (e) => {
  const container = e.currentTarget.closest(".video-container");
  if (!container) return;

  const isCurrentFullscreen =
    document.fullscreenElement === container ||
    document.webkitFullscreenElement === container ||
    container.classList.contains("is-fullscreen");

  if (!isCurrentFullscreen) {
    if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => {
        container.classList.add("is-fullscreen");
        isContainerFullscreen.value = true;
        activeFullscreenContainer.value = container;
      });
    } else if (container.webkitRequestFullscreen) {
      container.webkitRequestFullscreen();
    } else if (container.msRequestFullscreen) {
      container.msRequestFullscreen();
    } else {
      container.classList.add("is-fullscreen");
      isContainerFullscreen.value = true;
      activeFullscreenContainer.value = container;
    }
  } else {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
    container.classList.remove("is-fullscreen");
    isContainerFullscreen.value = false;
    activeFullscreenContainer.value = null;
  }
};

const handleFullscreenChange = () => {
  const fsElem = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsElem && fsElem.classList.contains("video-container")) {
    isContainerFullscreen.value = true;
    activeFullscreenContainer.value = fsElem;
    fsElem.classList.add("is-fullscreen");
  } else {
    isContainerFullscreen.value = false;
    if (activeFullscreenContainer.value) {
      activeFullscreenContainer.value.classList.remove("is-fullscreen");
      activeFullscreenContainer.value = null;
    }
    document.querySelectorAll(".video-container.is-fullscreen").forEach((el) => {
      el.classList.remove("is-fullscreen");
    });
  }
};

const handleFullscreenKeydown = (e) => {
  if (e.key === "Escape" && activeFullscreenContainer.value) {
    activeFullscreenContainer.value.classList.remove("is-fullscreen");
    isContainerFullscreen.value = false;
    activeFullscreenContainer.value = null;
  }
};

const getEmbedUrl = (url) => {
  if (!url) return "";
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const origin = typeof window !== "undefined" ? encodeURIComponent(window.location.origin) : "";
  return match && match[2].length === 11
    ? `https://www.youtube.com/embed/${match[2]}?enablejsapi=1&origin=${origin}&rel=0&modestbranding=1&iv_load_policy=3&controls=1&showinfo=0&fs=0`
    : url;
};

const startTest = () => {
  cleanupVideoTrackers();
  showTest.value = true;
};

const openStandaloneTest = (test, skipPush = false) => {
  if (test.coin_price > 0 && !test.isOwned) return;
  currentView.value = "tests";
  isActiveTestTrial.value = false;
  activeTestId.value = test.id;
  showTest.value = true;
  if (!skipPush) {
    const path = `/student-dashboard/tests/${test.id}`;
    if (route.path !== path) router.push(path);
  }
};

const openTrialTest = (test, skipPush = false) => {
  currentView.value = "trial-test";
  isActiveTestTrial.value = true;
  activeTestId.value = test.id;
  showTest.value = true;
  if (!skipPush) {
    const path = `/student-dashboard/trial-test/${test.id}`;
    if (route.path !== path) router.push(path);
  }
};

const closeActiveTest = () => {
  const targetSection = isActiveTestTrial.value ? "trial-test" : "tests";
  activeTestId.value = null;
  isActiveTestTrial.value = false;
  showTest.value = false;
  router.push(`/student-dashboard/${targetSection}`);
};

const onCoinsUpdated = (newTotalCoins) => {
  if (newTotalCoins !== undefined && newTotalCoins !== null) {
    user.value = { ...user.value, coins: newTotalCoins };
    localStorage.setItem("user", JSON.stringify(user.value));
  }
};

const buyTest = async (test) => {
  if (user.value.coins < test.coin_price) {
    toast.error(t("dashboard.notEnoughCoins"));
    return;
  }
  try {
    const res = await api.post("/tests/buy", { testId: test.id });
    toast.success(res.data.message);
    // Update local user and tests
    user.value.coins = res.data.coins;
    localStorage.setItem("user", JSON.stringify(user.value));
    fetchStandaloneTests();
  } catch (err) {
    toast.error(err.response?.data?.message || err.message);
  }
};

const onTestCompleted = async () => {
  const wasTrial = isActiveTestTrial.value;
  const wasStandaloneOrTrial = !!activeTestId.value;
  showTest.value = false;
  activeTestId.value = null;
  isActiveTestTrial.value = false;
  await fetchResults();
  await fetchStandaloneTests();
  await fetchUser();

  if (wasStandaloneOrTrial) {
    const targetSection = wasTrial ? "trial-test" : "tests";
    if (route.path !== `/student-dashboard/${targetSection}`) {
      router.push(`/student-dashboard/${targetSection}`);
    }
    return;
  }

  if (activeCourse.value) {
    const currentLessonId = currentLesson.value ? currentLesson.value.id : null;
    let nextLessonId = currentLessonId;
    if (currentLessonId) {
      const lessons = activeCourse.value.Lessons || [];
      const curIdx = lessons.findIndex((l) => l.id === currentLessonId);
      const hasNext = curIdx >= 0 && curIdx < lessons.length - 1;
      if (isLessonVideoWatched(currentLesson.value)) {
        const prog = getStoredProgress(activeCourse.value.id);
        const completed = new Set(prog.completedLessonIds || []);
        completed.add(currentLessonId);
        nextLessonId = hasNext ? lessons[curIdx + 1].id : currentLessonId;
        saveStoredProgress(
          activeCourse.value.id,
          nextLessonId,
          Array.from(completed),
        );
      }
    }
    await openCourse(activeCourse.value, nextLessonId, false);
  }
};

const onTestCancel = () => {
  const targetSection = isActiveTestTrial.value ? "trial-test" : "tests";
  showTest.value = false;
  activeTestId.value = null;
  isActiveTestTrial.value = false;
  if (!activeCourse.value) {
    router.push(`/student-dashboard/${targetSection}`);
  } else {
    initLessonVideoTrackers();
  }
};

const onOpenTestAnalytics = async (resultId) => {
  showTest.value = false;
  activeTestId.value = null;
  isActiveTestTrial.value = false;
  await fetchResults();
  await fetchStandaloneTests();
  await fetchUser();
  selectedAnalyticsResultId.value = resultId || null;
  currentView.value = "test-results";
  const path = resultId
    ? `/student-dashboard/test-results/${resultId}`
    : "/student-dashboard/test-results";
  if (route.path !== path) {
    router.push(path);
  }
};

const onSelectAnalyticsResult = (resultId) => {
  selectedAnalyticsResultId.value = resultId;
  const path = `/student-dashboard/test-results/${resultId}`;
  if (route.path !== path) {
    router.push(path);
  }
};

const onClearAnalyticsResult = () => {
  selectedAnalyticsResultId.value = null;
  if (route.path !== "/student-dashboard/test-results") {
    router.push("/student-dashboard/test-results");
  }
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  router.push("/");
};

const selectTariff = (id) => {
  selectedTariff.value = id;
};

const submitApp = async () => {
  if (!appPhone.value) {
    toast.error(t("tariffs.invalidPhone") || "Введите полный номер телефона в формате +7 (###) ### ## ##");
    return;
  }
  if (!isValidPhoneNumber(appPhone.value)) {
    toast.error(t("tariffs.invalidPhone") || "Введите полный номер телефона в формате +7 (###) ### ## ##");
    return;
  }
  await new Promise((r) => setTimeout(r, 1000));
  toast.success(t("tariffs.success") || "Заявка принята!");
  selectedTariff.value = null;
  appPhone.value = "";
  appComment.value = "";
};

const nzmValidation = computed(() => validateNzmValues(nzmValues));
const bilValidation = computed(() => validateBilScore(bilScoreValue.value));

const calculateNzm = () => {
  if (!nzmValidation.value.isValid) {
    toast.error(t("calculator.fillAllNzm"));
    return;
  }
  const total = Object.values(nzmValues).reduce(
    (a, b) => (Number(a) || 0) + (Number(b) || 0),
    0,
  );
  nzmResults.value = nzmSchools
    .map((school) => ({
      ...school,
      percentage: getNzmPercentage(total, school.totalMin),
    }))
    .sort((a, b) => b.percentage - a.percentage);
  calcShowResults.value = true;
};

const calculateBil = () => {
  if (!bilValidation.value.isValid) {
    toast.error(format(t("calculator.rangeError"), { max: BIL_MAX_SCORE }));
    return;
  }
  const score = Number(bilScoreValue.value);
  bilResults.value = bilSchools
    .map((school) => ({
      ...school,
      percentage: getBilPercentage(score, school.totalMin),
    }))
    .sort((a, b) => b.percentage - a.percentage);
  calcShowResults.value = true;
};

const getPercentageColor = (p) => {
  if (p >= 80) return "green";
  if (p >= 60) return "blue";
  if (p >= 40) return "orange";
  if (p >= 20) return "volcano";
  return "red";
};

const VALID_SECTIONS = [
  "courses",
  "tests",
  "test-results",
  "results",
  "trial-test",
  "calculator",
  "tariffs",
];

const syncStateFromRoute = async () => {
  const section = route.params.section || "courses";
  const itemId = route.params.itemId || null;
  const subId = route.params.subId || null;

  if (!VALID_SECTIONS.includes(section)) {
    selectView("courses", true);
    return;
  }

  if (section === "courses") {
    currentView.value = "courses";
    activeTestId.value = null;
    isActiveTestTrial.value = false;
    if (itemId) {
      if (!activeCourse.value || String(activeCourse.value.id) !== String(itemId)) {
        await openCourse({ id: itemId }, subId, true);
      } else if (subId && (!currentLesson.value || String(currentLesson.value.id) !== String(subId))) {
        const found = (activeCourse.value.Lessons || []).find((l) => String(l.id) === String(subId));
        if (found) selectLesson(found, true);
      }
    } else {
      activeCourse.value = null;
      currentLesson.value = null;
      cleanupVideoTrackers();
    }
  } else if (section === "tests") {
    currentView.value = "tests";
    activeCourse.value = null;
    if (itemId) {
      isActiveTestTrial.value = false;
      activeTestId.value = itemId;
      showTest.value = true;
    } else {
      activeTestId.value = null;
      isActiveTestTrial.value = false;
      showTest.value = false;
    }
  } else if (section === "trial-test") {
    currentView.value = "trial-test";
    activeCourse.value = null;
    if (itemId) {
      isActiveTestTrial.value = true;
      activeTestId.value = itemId;
      showTest.value = true;
    } else {
      activeTestId.value = null;
      isActiveTestTrial.value = false;
      showTest.value = false;
    }
  } else if (section === "test-results") {
    currentView.value = "test-results";
    activeCourse.value = null;
    activeTestId.value = null;
    isActiveTestTrial.value = false;
    selectedAnalyticsResultId.value = itemId || null;
  } else {
    selectView(section, true);
  }
};

watch(
  () => route.fullPath,
  () => {
    syncStateFromRoute();
  },
);

onMounted(async () => {
  await Promise.all([
    fetchUser(),
    fetchCourses(),
    fetchResults(),
    fetchStandaloneTests(),
    fetchTrialTests(),
  ]);
  await syncStateFromRoute();
  window.addEventListener("resize", checkMobile);
  document.addEventListener("fullscreenchange", handleFullscreenChange);
  document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
  window.addEventListener("keydown", handleFullscreenKeydown);
});

onBeforeUnmount(() => {
  cleanupVideoTrackers();
  window.removeEventListener("resize", checkMobile);
  document.removeEventListener("fullscreenchange", handleFullscreenChange);
  document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
  window.removeEventListener("keydown", handleFullscreenKeydown);
});
</script>

<style scoped>
.student-dashboard {
  display: flex;
  height: 100vh;
  background: var(--bg-color);
}
.sidebar {
  width: 260px;
  background: linear-gradient(180deg, var(--primary-color) 0%, #B51A71 100%);
  color: white;
  display: flex;
  flex-direction: column;
  padding: 20px;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.mobile-header {
  display: none;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: white;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 100;
}
.hamburger {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
}
.hamburger span {
  display: block;
  width: 25px;
  height: 3px;
  background-color: var(--primary-color);
  border-radius: 3px;
}
.mobile-logo {
  font-weight: 800;
  color: var(--primary-color);
}

@media (max-width: 992px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 1001;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  .sidebar-open .sidebar {
    transform: translateX(0);
  }
  .sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1000;
  }
  .mobile-header {
    display: flex;
  }
  .player-layout {
    display: flex;
    flex-direction: column;
    height: auto;
  }
  .video-area {
    order: 1;
    padding: 15px;
  }
  .lesson-sidebar {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 280px;
    background: white;
    z-index: 2000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
    margin-top: 0;
    max-height: none;
    display: flex;
    flex-direction: column;
    border-radius: 0;
  }
  .lesson-sidebar.mobile-open {
    transform: translateX(0);
  }

  .lesson-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1099;
  }

  .sidebar-header-mobile {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    border-bottom: 1px solid #eee;
  }
  .desktop-only {
    display: none;
  }

  .sidebar-title {
    border: none;
    padding: 0;
    margin: 0;
    font-size: 1rem;
  }
  .btn-close-drawer {
    background: none;
    border: none;
    font-size: 1.2rem;
    cursor: pointer;
    color: #666;
  }

  .lesson-nav li {
    font-size: 0.9rem;
    padding: 12px 15px;
    margin-bottom: 4px;
  }
  .lesson-title {
    font-size: 1rem;
    margin-bottom: 12px;
    font-weight: 800;
    line-height: 1.3;
  }
  .btn-back {
    font-size: 0.75rem;
    padding: 6px 10px;
    margin-bottom: 10px;
  }

  .mobile-actions {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
  }
  .btn-back-lessons,
  .btn-toggle-lessons {
    font-size: 0.8rem;
    padding: 8px 12px;
    border-radius: 8px;
    border: none;
    font-weight: 600;
  }
  .btn-back-lessons {
    background: #f0f9ff;
    color: var(--primary-color);
  }
  .btn-toggle-lessons {
    background: var(--primary-color);
    color: white;
  }
}

@media (max-width: 480px) {
  .content {
    padding: 15px;
  }
  .title-lg {
    font-size: 1.5rem;
  }
  .course-card {
    height: auto;
    min-height: 180px;
  }
  .video-area {
    padding: 15px;
  }
  .actions-bar {
    flex-direction: column;
  }
}

.logo-area {
  font-size: 1.4rem;
  font-weight: 800;
  text-align: center;
  margin-bottom: 40px;
  color: white;
}
.sidebar nav button {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  width: 100%;
  text-align: left;
  padding: 12px 15px;
  margin-bottom: 10px;
  border-radius: 8px;
  font-weight: 500;
  transition: 0.3s;
}
.sidebar nav button:hover,
.sidebar nav button.active {
  background: white;
  color: var(--primary-color);
  transform: translateX(5px);
}
.btn-logout {
  background: rgba(0, 0, 0, 0.2);
  color: white;
  width: 100%;
  padding: 10px;
  border-radius: 8px;
}
.btn-logout:hover {
  background: #ff4d4d;
}

.coins-balance {
  margin: 20px 15px;
  background: rgba(255, 255, 255, 0.2);
  padding: 10px 15px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid rgba(255, 255, 255, 0.3);
}
.coin-icon {
  font-size: 1.2rem;
}
.coin-text {
  font-weight: 800;
  font-size: 1.1rem;
}

.btn-buy {
  background: #fdf2f2;
  color: #c2410c;
  border: 1px solid #fed7aa;
  padding: 8px 12px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.85rem;
  margin-top: auto;
  transition: 0.2s;
}
.btn-buy:hover:not(:disabled) {
  background: #ffedd5;
  transform: translateY(-2px);
}
.btn-buy:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(1);
}

.info-banner {
  background: #fffbeb;
  color: #92400e;
  padding: 15px;
  border-radius: 12px;
  border: 1px solid #fcd34d;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 10px;
}

.content {
  flex: 1;
  padding: 30px;
  overflow-y: auto;
}
.title-lg {
  font-size: 2rem;
  margin-bottom: 25px;
  color: #333;
}
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 22px;
  align-items: stretch;
}
.course-card {
  background: white;
  border-radius: 16px;
  height: auto;
  min-height: 210px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s;
  padding: 22px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
  border: 1px solid #f1f5f9;
  overflow: hidden;
  margin-bottom: 0;
}
.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.09);
  border-color: #fbcfe8;
}
.test-item-card {
  border-top: 4px solid var(--primary-color);
}
.test-badges-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}
.badge-trial-pill {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
  padding: 3px 8px;
  border-radius: 8px;
  font-size: 0.74rem;
  font-weight: 800;
}
.badge-gray-pill {
  background: #f1f5f9;
  color: #475569;
  padding: 3px 8px;
  border-radius: 8px;
  font-size: 0.76rem;
  font-weight: 700;
}
.test-item-title {
  font-size: 1.08rem;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.38;
  margin: 0 0 8px;
}
.test-item-desc {
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.5;
  margin: 0;
}
.test-card-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: flex-end;
}
.btn-start-card {
  width: 100%;
  background: linear-gradient(135deg, #ff2e93, #ff007a);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.92rem;
  padding: 10px 16px;
  border-radius: 10px;
  text-align: center;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 46, 147, 0.25);
  transition: opacity 0.2s, transform 0.15s;
}
.btn-start-card:hover {
  opacity: 0.93;
  transform: translateY(-1px);
}
.btn-buy-card {
  width: 100%;
  background: #fff7ed;
  color: #c2410c;
  border: 1.5px solid #fdba74;
  padding: 10px 14px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-buy-card:hover:not(:disabled) {
  background: #ffedd5;
}
.btn-buy-card:disabled {
  background: #f8fafc;
  color: #94a3b8;
  border-color: #e2e8f0;
  cursor: not-allowed;
}
.trial-section-sub {
  color: #64748b;
  margin: -12px 0 20px;
  font-size: 0.98rem;
  line-height: 1.5;
}

/* Student Test Filter Bar */
.student-filter-bar {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-radius: 16px;
}
.filter-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 12px;
  font-size: 0.95rem;
  pointer-events: none;
}
.filter-search-input {
  width: 100%;
  padding: 10px 36px 10px 38px;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.92rem;
  font-family: inherit;
  background: #f8fafc;
  color: #0f172a;
  transition: border-color 0.2s, background 0.2s;
}
.filter-search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background: #ffffff;
}
.btn-clear-search {
  position: absolute;
  right: 8px;
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1.3rem;
  line-height: 1;
  padding: 4px 8px;
  cursor: pointer;
}
.filter-pills-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.filter-group-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.filter-chip {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  color: #475569;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s;
}
.filter-chip:hover {
  border-color: #fbcfe8;
  color: var(--primary-color);
}
.filter-chip.active {
  background: linear-gradient(135deg, #ff2e93, #ff007a);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 3px 10px rgba(255, 46, 147, 0.25);
}
.filter-chip.chip-secondary.active {
  background: #0f172a;
  color: #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.2);
}
.empty-filter-msg {
  grid-column: 1 / -1;
  text-align: center;
  padding: 36px 16px;
  color: #64748b;
  background: #ffffff;
  border-radius: 16px;
  border: 1px dashed #cbd5e1;
}
.btn-reset-filter {
  margin-top: 10px;
  background: #fdf2f8;
  color: var(--primary-color);
  border: 1px solid #fbcfe8;
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
}
.btn-start {
  background: transparent;
  color: var(--primary-color);
  font-weight: bold;
  text-align: right;
  margin-top: auto;
}

.player-layout {
  display: flex;
  gap: 30px;
  height: calc(100vh - 120px);
}
.lesson-sidebar {
  width: 320px;
  background: white;
  border-radius: 16px;
  padding: 24px;
  overflow-y: auto;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}
.sidebar-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: #1e293b;
  border-bottom: 2px solid #f1f5f9;
  padding-bottom: 15px;
  margin-bottom: 20px;
}
.lesson-nav {
  list-style: none;
  padding: 0;
}
.lesson-nav li {
  padding: 14px 18px;
  cursor: pointer;
  border-radius: 12px;
  margin-bottom: 8px;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #475569;
  transition: all 0.2s;
  font-weight: 500;
}
.lesson-nav li:hover {
  background: #f5f5f5;
}
.lesson-nav li.active {
  background: var(--secondary-color);
  color: var(--primary-color);
  font-weight: 600;
}
.icon-play {
  font-size: 0.8rem;
}

.video-area {
  flex: 1;
  background: white;
  border-radius: 16px;
  padding: 30px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}
.mobile-actions {
  display: none;
}
@media (max-width: 992px) {
  .mobile-actions {
    display: flex;
  }
}

/* Base styles for desktop buttons if needed, but they are inside mobile-actions which is hidden on desktop */

.video-container {
  width: 100%;
  aspect-ratio: 16/9;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}
.video-container.secondary {
  aspect-ratio: 16/9;
  margin-top: 10px;
}
.actions-bar {
  display: flex;
  gap: 15px;
  margin-top: 10px;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
}
.btn-back {
  background: none;
  color: #666;
  margin-bottom: 15px;
  font-weight: 500;
}
.btn-back:hover {
  color: var(--primary-color);
}
.btn-primary.animate-pulse {
  animation: pulse 2s infinite;
}
.lesson-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: #1e293b;
}
.video-block {
  margin-bottom: 30px;
}

.styled-table {
  width: 100%;
  border-collapse: collapse;
}
.styled-table th {
  text-align: left;
  padding: 15px;
  color: #777;
  border-bottom: 1px solid #eee;
}
.styled-table td {
  padding: 15px;
  border-bottom: 1px solid #eee;
}
.score-badge {
  font-weight: bold;
  color: var(--primary-color);
}

.fade-in {
  animation: fadeIn 0.5s ease;
}
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(230, 45, 149, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(230, 45, 149, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(230, 45, 149, 0);
  }
}
.badge-blue {
  background: #fdf2f8;
  color: var(--primary-color);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}
.mb-4 {
  margin-bottom: 1rem;
}
.mb-2 {
  margin-bottom: 0.5rem;
}
.mt-4 {
  margin-top: 1rem;
}
.pt-4 {
  padding-top: 1rem;
}
.border-t {
  border-top: 1px solid #eee;
}
.text-sm {
  font-size: 0.875rem;
}
.text-gray-500 {
  color: #6b7280;
}
.font-bold {
  font-weight: 700;
}
.text-lg {
  font-size: 1.125rem;
}
.btn-disabled {
  background: #e0e0e0;
  color: #999;
  border: 1px solid #ccc;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  cursor: not-allowed;
}

.pricing-item {
  transition: transform 0.3s;
  border: 2px solid transparent !important;
}
.pricing-item:hover {
  transform: translateY(-5px);
}
.pricing-item.active {
  border-color: #ff2e93 !important;
  background: #fff5f9;
}
.pricing-item.popular.active {
  border-color: #ff2e93 !important;
}

.tab-btn {
  background: none;
  border: none;
  padding: 10px 20px;
  font-weight: 700;
  color: #94a3b8;
  cursor: pointer;
  border-radius: 10px;
  transition: 0.3s;
}
.tab-btn.active {
  background: var(--primary-color);
  color: white;
}

.tag {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-block;
}
.tag.green {
  background: #dcfce7;
  color: #166534;
}
.tag.blue {
  background: #fdf2f8;
  color: var(--primary-color);
}
.tag.orange {
  background: #ffedd5;
  color: #9a3412;
}
.tag.volcano {
  background: #fee2e2;
  color: #991b1b;
}

/* Materials */
.materials-section {
  margin-top: 35px;
  margin-bottom: 35px;
  padding-top: 25px;
  border-top: 1px solid #f1f5f9;
}
.materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 15px;
}
.material-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.material-item:hover {
  border-color: #ff2e93;
  background: #fff5f9;
  transform: translateY(-3px);
  box-shadow: 0 10px 20px rgba(255, 46, 147, 0.15);
}
.material-icon {
  font-size: 1.8rem;
  background: white;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}
.material-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.material-name {
  font-weight: 700;
  color: #1e293b;
  font-size: 0.95rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}
.material-ext {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.mb-6 {
  margin-bottom: 2.5rem;
}
.tag.red {
  background: #fef2f2;
  color: #dc2626;
}

/* Course Progress on Cards */
.course-card-progress {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
}
.progress-info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.progress-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
}
.progress-pct {
  font-size: 0.85rem;
  font-weight: 800;
  color: #ff2e93;
}
.progress-track-sm {
  width: 100%;
  height: 6px;
  background: #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 6px;
}
.progress-fill-sm {
  height: 100%;
  background: linear-gradient(90deg, #ff2e93, #ff007a);
  border-radius: 10px;
  transition: width 0.4s ease;
}
.progress-count-text {
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 500;
}

/* Course Player Banner */
.course-progress-banner {
  background: white;
  padding: 18px 24px;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
  border: 1px solid #e2e8f0;
}
.progress-banner-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}
.resume-badge {
  display: inline-block;
  background: #fdf2f8;
  color: #be185d;
  border: 1px solid #fbcfe8;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  margin-bottom: 6px;
}
.course-player-title {
  font-size: 1.4rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}
.banner-pct-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.banner-pct-num {
  font-size: 1.6rem;
  font-weight: 800;
  color: #ff2e93;
  line-height: 1;
}
.banner-pct-sub {
  font-size: 0.8rem;
  color: #64748b;
  font-weight: 600;
  margin-top: 4px;
}
.progress-track {
  width: 100%;
  height: 8px;
  background: #f1f5f9;
  border-radius: 10px;
  overflow: hidden;
}
.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff2e93, #ff007a);
  border-radius: 10px;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Lesson Nav List Items */
.lesson-nav li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  color: #334155;
  font-weight: 500;
  margin-bottom: 6px;
  position: relative;
}
.lesson-nav li:hover {
  background: #fff5f9;
  color: #ff2e93;
}
.lesson-nav li.active {
  background: #fff0f6;
  color: #ff2e93;
  font-weight: 700;
}
.lesson-nav li.completed:not(.active) {
  color: #475569;
}
.lesson-marker {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  flex-shrink: 0;
  transition: all 0.2s;
}
.marker-current {
  background: #ff2e93;
  color: white;
}
.marker-done {
  background: #10b981;
  color: white;
}
.lesson-title-text {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.badge-done-check {
  font-size: 0.85rem;
  color: #10b981;
  font-weight: 800;
}

/* Lesson Navigation Footer */
.lesson-nav-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
}
.btn-nav-step {
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
}
.btn-mark-done {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-mark-done:hover {
  background: #d1fae5;
  border-color: #6ee7b7;
}

/* Video Player Container */
.video-container {
  position: relative;
  width: 100%;
  max-width: 100%;
  aspect-ratio: 16/9;
  border-radius: 14px;
  overflow: hidden;
  background: #090c15;
  box-shadow: 0 6px 25px rgba(0, 0, 0, 0.12);
  container-type: inline-size;
}

.video-container:fullscreen,
.video-container.is-fullscreen {
  width: 100vw;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999999;
  border-radius: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  margin: 0;
}

.video-container:-webkit-full-screen {
  width: 100vw;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999999;
  border-radius: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  margin: 0;
}

.video-container iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

/* Video Brand Cover Overlay */
.video-brand-cover {
  position: absolute;
  top: 0;
  right: 0;
  margin: 0;
  width: 28%;
  height: 18%;
  min-width: 195px;
  min-height: 58px;
  max-width: 340px;
  max-height: 95px;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 14px;
  background: #ffffff;
  border-radius: 0 0 0 18px;
  border-left: 1px solid rgba(226, 232, 240, 0.95);
  border-bottom: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow: -4px 6px 20px rgba(15, 23, 42, 0.14);
  pointer-events: none;
  user-select: none;
  box-sizing: border-box;
}

.brand-bubble-icon-cover {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  width: clamp(24px, 3.6cqw, 36px);
  height: clamp(24px, 3.6cqw, 36px);
}

.brand-bubble-icon-cover .bubble-svg {
  width: 100%;
  height: 100%;
}

.brand-text-cover {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  flex: 1;
  line-height: 1.15;
}

.cover-brand-title {
  font-family: 'Onest', sans-serif;
  font-weight: 800;
  font-size: 14px;
  font-size: clamp(13px, 2.1cqw, 18px);
  color: #0f172a;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.cover-brand-accent {
  color: #ff2e93;
}

.cover-brand-sub {
  font-family: 'Onest', sans-serif;
  font-size: 9px;
  font-size: clamp(8px, 1.2cqw, 11px);
  font-weight: 700;
  color: #64748b;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

.btn-cover-fullscreen {
  pointer-events: auto;
  cursor: pointer;
  flex-shrink: 0;
  background: rgba(241, 245, 249, 0.95);
  border: 1px solid rgba(203, 213, 225, 0.85);
  border-radius: 8px;
  color: #475569;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-cover-fullscreen:hover {
  background: #ff2e93;
  border-color: #ff2e93;
  color: #ffffff;
  transform: scale(1.08);
  box-shadow: 0 4px 12px rgba(255, 46, 147, 0.35);
}

.btn-cover-fullscreen:active {
  transform: scale(0.96);
}

.btn-cover-fullscreen svg {
  width: 15px;
  height: 15px;
}

.btn-cover-fullscreen .icon-enter-fs {
  display: block;
}

.btn-cover-fullscreen .icon-exit-fs {
  display: none;
}

/* Bigger, prominent logo in Fullscreen Mode - completely covers YouTube top-right controls */
.video-container:fullscreen .video-brand-cover,
.video-container.is-fullscreen .video-brand-cover {
  top: 0;
  right: 0;
  margin: 0;
  width: 32%;
  min-width: 380px;
  max-width: 580px;
  height: 22%;
  min-height: 120px;
  max-height: 190px;
  padding: 0 32px;
  gap: 20px;
  border-radius: 0 0 0 32px;
  box-shadow: -12px 16px 50px rgba(0, 0, 0, 0.5);
}

.video-container:-webkit-full-screen .video-brand-cover {
  top: 0;
  right: 0;
  margin: 0;
  width: 32%;
  min-width: 380px;
  max-width: 580px;
  height: 22%;
  min-height: 120px;
  max-height: 190px;
  padding: 0 32px;
  gap: 20px;
  border-radius: 0 0 0 32px;
  box-shadow: -12px 16px 50px rgba(0, 0, 0, 0.5);
}

.video-container:fullscreen .brand-bubble-icon-cover,
.video-container.is-fullscreen .brand-bubble-icon-cover {
  width: 56px;
  height: 56px;
  width: clamp(46px, 5.2cqw, 68px);
  height: clamp(46px, 5.2cqw, 68px);
}

.video-container:-webkit-full-screen .brand-bubble-icon-cover {
  width: 56px;
  height: 56px;
  width: clamp(46px, 5.2cqw, 68px);
  height: clamp(46px, 5.2cqw, 68px);
}

.video-container:fullscreen .cover-brand-title,
.video-container.is-fullscreen .cover-brand-title {
  font-size: 28px;
  font-size: clamp(22px, 3.2cqw, 38px);
  letter-spacing: -0.03em;
}

.video-container:-webkit-full-screen .cover-brand-title {
  font-size: 28px;
  font-size: clamp(22px, 3.2cqw, 38px);
  letter-spacing: -0.03em;
}

.video-container:fullscreen .cover-brand-sub,
.video-container.is-fullscreen .cover-brand-sub {
  font-size: 14px;
  font-size: clamp(12px, 1.6cqw, 20px);
  letter-spacing: 0.08em;
}

.video-container:-webkit-full-screen .cover-brand-sub {
  font-size: 14px;
  font-size: clamp(12px, 1.6cqw, 20px);
  letter-spacing: 0.08em;
}

.video-container:fullscreen .btn-cover-fullscreen,
.video-container.is-fullscreen .btn-cover-fullscreen {
  padding: 10px;
  border-radius: 10px;
}

.video-container:-webkit-full-screen .btn-cover-fullscreen {
  padding: 10px;
  border-radius: 10px;
}

.video-container:fullscreen .btn-cover-fullscreen svg,
.video-container.is-fullscreen .btn-cover-fullscreen svg {
  width: 22px;
  height: 22px;
}

.video-container:-webkit-full-screen .btn-cover-fullscreen svg {
  width: 22px;
  height: 22px;
}

.video-container:fullscreen .btn-cover-fullscreen .icon-enter-fs,
.video-container.is-fullscreen .btn-cover-fullscreen .icon-enter-fs,
.video-container:-webkit-full-screen .btn-cover-fullscreen .icon-enter-fs {
  display: none !important;
}

.video-container:fullscreen .btn-cover-fullscreen .icon-exit-fs,
.video-container.is-fullscreen .btn-cover-fullscreen .icon-exit-fs,
.video-container:-webkit-full-screen .btn-cover-fullscreen .icon-exit-fs {
  display: block !important;
}

@media (max-width: 640px) {
  .video-brand-cover {
    top: 0;
    right: 0;
    margin: 0;
    padding: 0 10px;
    gap: 8px;
    width: auto;
    min-width: 170px;
    height: 44px;
    min-height: 44px;
    border-radius: 0 0 0 12px;
  }
  .cover-brand-title {
    font-size: 11px;
  }
  .cover-brand-sub {
    font-size: 7px;
  }
  .brand-bubble-icon-cover {
    width: 20px;
    height: 20px;
  }
  .btn-cover-fullscreen {
    display: flex;
    padding: 4px;
    border-radius: 6px;
  }
  .btn-cover-fullscreen svg {
    width: 13px;
    height: 13px;
  }

  /* Fullscreen on mobile */
  .video-container:fullscreen .video-brand-cover,
  .video-container.is-fullscreen .video-brand-cover {
    min-width: 260px;
    height: 64px;
    min-height: 64px;
    padding: 0 16px;
    gap: 12px;
    border-radius: 0 0 0 18px;
  }
  .video-container:fullscreen .cover-brand-title,
  .video-container.is-fullscreen .cover-brand-title {
    font-size: 16px;
  }
  .video-container:fullscreen .cover-brand-sub,
  .video-container.is-fullscreen .cover-brand-sub {
    font-size: 9px;
  }
  .video-container:fullscreen .brand-bubble-icon-cover,
  .video-container.is-fullscreen .brand-bubble-icon-cover {
    width: 28px;
    height: 28px;
  }
  .video-container:fullscreen .btn-cover-fullscreen,
  .video-container.is-fullscreen .btn-cover-fullscreen {
    padding: 6px;
  }
  .video-container:fullscreen .btn-cover-fullscreen svg,
  .video-container.is-fullscreen .btn-cover-fullscreen svg {
    width: 16px;
    height: 16px;
  }
}

/* Mobile Player Adaptations */
@media (max-width: 768px) {
  .player-layout {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  .lesson-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 290px;
    max-width: 85vw;
    z-index: 1050;
    transform: translateX(-100%);
    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    border-radius: 0;
    overflow-y: auto;
    background: white;
    padding: 24px 16px;
    box-shadow: 10px 0 30px rgba(0, 0, 0, 0.2);
  }
  .lesson-sidebar.mobile-open {
    transform: translateX(0);
  }
  .lesson-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    z-index: 1049;
    backdrop-filter: blur(4px);
  }
  .lesson-nav-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .btn-nav-step, .btn-mark-done {
    width: 100%;
    text-align: center;
    justify-content: center;
  }
  .content {
    padding: 8px 6px;
  }
  .mobile-header {
    padding: 10px 12px;
    margin: -8px -6px 10px -6px;
  }
  .video-area {
    padding: 10px 8px;
    border-radius: 12px;
  }
  .course-progress-banner {
    padding: 12px 10px;
    border-radius: 12px;
  }
  .course-card {
    padding: 14px 12px;
    height: auto;
    min-height: 150px;
  }
  .course-grid {
    gap: 12px;
  }
  .info-banner {
    padding: 10px 12px;
    font-size: 0.88rem;
  }
  .title-lg {
    font-size: 1.35rem;
    margin-bottom: 14px;
  }
  .styled-table th,
  .styled-table td {
    padding: 10px 8px;
    font-size: 0.85rem;
  }
}

.badge-nis {
  background: #ede9fe;
  color: #5b21b6;
  border: 1px solid #c4b5fd;
  font-weight: 700;
  font-size: 0.78rem;
  padding: 3px 8px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.badge-bil {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
  font-weight: 700;
  font-size: 0.78rem;
  padding: 3px 8px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.nis-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 0.76rem;
  font-weight: 700;
}

.nis-badge.badge-standard {
  background: #fdf2f8;
  color: #db2777;
  border: 1px solid #fbcfe8;
}

.nis-badge.badge-sandyk {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

/* Video Watch Requirement Banner (>= 80%) */
.video-watch-banner {
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 14px;
  color: #92400e;
  font-size: 0.9rem;
  font-weight: 600;
}
.video-watch-banner.is-watched {
  background: #ecfdf5;
  border-color: #a7f3d0;
  color: #065f46;
}
.watch-banner-text {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.watch-progress-bar {
  width: 100%;
  height: 7px;
  background: rgba(15, 23, 42, 0.08);
  border-radius: 999px;
  overflow: hidden;
}
.watch-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f59e0b, #10b981);
  border-radius: 999px;
  transition: width 0.35s ease;
}

/* Cabinet Calculator Validation */
.calc-input-error {
  border-color: #ef4444 !important;
  background: #fef2f2 !important;
}
.calc-field-error {
  font-size: 0.78rem;
  color: #dc2626;
  font-weight: 600;
  margin-top: 4px;
  display: block;
}
.calc-hint-inline {
  font-size: 0.82rem;
  color: #64748b;
  margin: 0;
}
.calc-inputs button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Past Test Review Modal (matching TestRunner.vue polished styles) */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 14px;
}
.spinner {
  width: 34px;
  height: 34px;
  border: 4px solid #f1f5f9;
  border-top-color: #ff2e93;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.review-filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.filter-pill {
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  padding: 7px 14px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  color: #374151;
}
.filter-pill:hover {
  background: #e5e7eb;
}
.filter-pill.active {
  background: #ff2e93;
  color: #ffffff;
  border-color: #ff2e93;
  box-shadow: 0 0 12px rgba(255, 46, 147, 0.35);
}
.filter-pill-error.active {
  background: #ef4444;
  color: #ffffff;
  border-color: #ef4444;
}
.filter-pill-correct.active {
  background: #10b981;
  color: #ffffff;
  border-color: #10b981;
}
.review-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.review-card {
  background: #ffffff;
  border-radius: 14px;
  padding: 18px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
  border: 1px solid #e5e7eb;
  border-left: 5px solid #9ca3af;
  text-align: left;
}
.review-card.status-correct {
  border-left-color: #10b981;
}
.review-card.status-error {
  border-left-color: #ef4444;
}
.review-card.status-unanswered {
  border-left-color: #f59e0b;
}
.review-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.review-q-num {
  font-size: 0.82rem;
  font-weight: 800;
  color: #6b7280;
  text-transform: uppercase;
}
.badge-status {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
}
.badge-success {
  background: #d1fae5;
  color: #065f46;
}
.badge-danger {
  background: #fee2e2;
  color: #991b1b;
}
.badge-warning {
  background: #fef3c7;
  color: #92400e;
}
.review-q-text {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 14px;
  line-height: 1.5;
}
.review-image-wrap {
  margin-bottom: 14px;
}
.review-q-image {
  max-width: 100%;
  max-height: 320px;
  border-radius: 8px;
  object-fit: contain;
}
.review-options-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.review-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fafafa;
}
.review-option.is-correct-target {
  border: 2px solid #10b981;
  background: #ecfdf5;
  color: #065f46;
  font-weight: 600;
}
.review-option.is-user-wrong {
  border: 2px solid #ef4444;
  background: #fef2f2;
  color: #991b1b;
  font-weight: 600;
}
.option-marker {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 800;
  background: #e5e7eb;
  color: #4b5563;
  flex-shrink: 0;
}
.is-correct-target .option-marker {
  background: #10b981;
  color: #ffffff;
}
.is-user-wrong .option-marker {
  background: #ef4444;
  color: #ffffff;
}
.review-opt-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.review-opt-image {
  max-height: 120px;
  object-fit: contain;
  border-radius: 6px;
}
.tag-pill {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.74rem;
  font-weight: 700;
  white-space: nowrap;
}
.tag-correct {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}
.tag-wrong {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}
</style>
