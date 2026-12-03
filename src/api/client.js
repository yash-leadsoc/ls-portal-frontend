const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

let token = localStorage.getItem("ls_token") || null;

export function setToken(t) {
  token = t;
  if (t) localStorage.setItem("ls_token", t);
  else localStorage.removeItem("ls_token");
}
export function getToken() {
  return token;
}

let activeUnit = localStorage.getItem("ls_unit") || null;

export function setActiveUnit(id) {
  activeUnit = id || null;
  if (activeUnit) localStorage.setItem("ls_unit", activeUnit);
  else localStorage.removeItem("ls_unit");
}
export function getActiveUnit() {
  return activeUnit;
}

let activeView = localStorage.getItem("ls_view") || null;

export function setActiveView(v) {
  activeView = v || null;
  if (activeView) localStorage.setItem("ls_view", activeView);
  else localStorage.removeItem("ls_view");
}
export function getActiveView() {
  return activeView;
}

function headers(json = true) {
  const h = {};
  if (json) h["Content-Type"] = "application/json";
  if (token) h["Authorization"] = `Bearer ${token}`;
  if (token && activeUnit) h["X-Unit"] = activeUnit;
  if (token && activeView) h["X-View"] = activeView;
  return h;
}

async function handle(res) {
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = {};
  }
  if (!res.ok) {
    const msg = body?.message || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return body;
}

const get = (p) => fetch(`${API_URL}${p}`, { headers: headers() }).then(handle);
const post = (p, b) =>
  fetch(`${API_URL}${p}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(b),
  }).then(handle);
const put = (p, b) =>
  fetch(`${API_URL}${p}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify(b),
  }).then(handle);
const patch = (p, b) =>
  fetch(`${API_URL}${p}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(b),
  }).then(handle);
const del = (p) =>
  fetch(`${API_URL}${p}`, { method: "DELETE", headers: headers() }).then(
    handle,
  );

const qs = (params = {}) => {
  const s = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== "" && v != null),
  ).toString();
  return s ? `?${s}` : "";
};

export function trackUsage(path, ms, view) {
  if (!token) return;
  try {
    fetch(`${API_URL}/insights/track`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ path, ms: Math.round(ms || 0), view: !!view }),
      keepalive: true,
    }).catch(() => {});
  } catch (e) {}
}

export const api = {
  logout: (endpoint) => post("/auth/logout", { endpoint }),
  insightsOverview: (days) => get(`/insights/overview${qs({ days })}`),
  insightsActivity: (days) => get(`/insights/activity${qs({ days })}`),
  insightsPerformance: (hours) => get(`/insights/performance${qs({ hours })}`),
  insightsDatabase: () => get("/insights/database"),
  insightsAlerts: () => get("/insights/alerts"),
  runAlertCheck: () => post("/insights/alerts/run", {}),
  insightsLogs: (kind, params = {}) =>
    get(`/insights/logs/${kind}${qs(params)}`),
  insightsLogDetail: (kind, id) => get(`/insights/logs/${kind}/${id}`),
  downloadInsightsCsv: async (kind, params = {}) => {
    const res = await fetch(
      `${API_URL}/insights/logs/${kind}${qs({ ...params, format: "csv" })}`,
      { headers: headers(false) },
    );
    if (!res.ok) throw new Error("Export failed");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${kind}-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
  getMyStreak: () => get("/streak/me"),
  listExercises: (domainId) => get(`/exercises?domain=${domainId}`),
  createExercise: async ({
    domainId,
    title,
    instructions,
    refType,
    refLink,
    file,
  }) => {
    if (refType === "file") {
      const fd = new FormData();
      fd.append("domainId", domainId);
      fd.append("title", title);
      fd.append("instructions", instructions || "");
      fd.append("refType", "file");
      fd.append("file", file);
      const res = await fetch(`${API_URL}/exercises`, {
        method: "POST",
        headers: headers(false),
        body: fd,
      });
      return handle(res);
    }
    return post("/exercises", {
      domainId,
      title,
      instructions,
      refType: refType || "none",
      refLink,
    });
  },
  updateExercise: (id, payload) => patch(`/exercises/${id}`, payload),
  deleteExercise: (id) => del(`/exercises/${id}`),
  submitExercise: (id, completed, driveLink) =>
    put(`/exercises/${id}/my-submission`, { completed, driveLink }),
  exerciseSubmissions: (id) => get(`/exercises/${id}/submissions`),

  listCompanies: (categoryId) =>
    get(`/interviews/companies${categoryId ? `?category=${categoryId}` : ""}`),
  createCompany: (name, categoryId) =>
    post("/interviews/companies", { name, categoryId }),
  deleteCompany: (id) => del(`/interviews/companies/${id}`),

  listInterviewMaterials: (companyId, categoryId) => {
    const qs = new URLSearchParams(
      Object.entries({ company: companyId, category: categoryId }).filter(
        ([, v]) => v,
      ),
    ).toString();
    return get(`/interviews/materials${qs ? `?${qs}` : ""}`);
  },
  uploadInterviewMaterial: async ({
    companyId,
    title,
    kind,
    forRole,
    file,
  }) => {
    const fd = new FormData();
    fd.append("companyId", companyId);
    fd.append("title", title);
    fd.append("kind", kind || "question_bank");
    fd.append("forRole", forRole || "");
    fd.append("file", file);
    const res = await fetch(`${API_URL}/interviews/materials`, {
      method: "POST",
      headers: headers(false),
      body: fd,
    });
    return handle(res);
  },
  deleteInterviewMaterial: (id) => del(`/interviews/materials/${id}`),

  listMocks: (employeeId) =>
    get(`/interviews/mocks${employeeId ? `?employee=${employeeId}` : ""}`),
  scheduleMock: (payload) => post("/interviews/mocks", payload),
  scoreMock: (id, score, review, status) =>
    patch(`/interviews/mocks/${id}/score`, { score, review, status }),

  listClientInterviews: (employeeId) =>
    get(`/interviews/clients${employeeId ? `?employee=${employeeId}` : ""}`),
  createClientInterview: (payload) => post("/interviews/clients", payload),
  updateClientInterview: (id, payload) =>
    patch(`/interviews/clients/${id}`, payload),

  listAvailability: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v),
    ).toString();
    return get(`/interviews/availability${qs ? `?${qs}` : ""}`);
  },
  addAvailability: (payload) => post("/interviews/availability", payload),
  deleteAvailability: (id) => del(`/interviews/availability/${id}`),

  employeeInterviewHistory: (employeeId) =>
    get(`/interviews/history/${employeeId}`),
  login: (identifier, password) =>
    post("/auth/login", { identifier, password }),
  me: () => get("/auth/me"),
  changePassword: (currentPassword, newPassword) =>
    post("/auth/change-password", { currentPassword, newPassword }),

  createManager: (name, email, password, employeeCode, businessUnit) =>
    post("/users/managers", {
      name,
      email,
      password,
      employeeCode,
      businessUnit,
    }),
  createEmployee: (
    name,
    email,
    password,
    managerId,
    employeeCode,
    businessUnit,
  ) =>
    post("/users/employees", {
      name,
      email,
      password,
      managerId,
      employeeCode,
      businessUnit,
    }),
  listUsers: (role) => get(`/users${role ? `?role=${role}` : ""}`),
  listManagers: () => get("/users/managers"),
  updateMyProfile: (profile) => patch("/users/me/profile", profile),
  getHelpVideo: () => get("/settings/help-video"),
  saveHelpVideo: (data) => put("/settings/help-video", data),
  bulkRegisterEmployees: (rows, dryRun, businessUnit) =>
    post("/users/employees/bulk", { rows, dryRun, businessUnit }),
  getMyResume: () => get("/resume/me"),
  saveMyResume: (resume) => put("/resume/me", resume),
  uploadResumeFile: async (file) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`${API_URL}/resume/me/file`, {
      method: "POST",
      headers: headers(false),
      body: fd,
    });
    return handle(res);
  },
  deleteResumeFile: () => del("/resume/me/file"),
  getUserResume: (userId) => get(`/resume/user/${userId}`),
  setEmployeeStatus: (id, jobStatus, benchStart) =>
    patch(`/users/${id}/status`, { jobStatus, benchStart }),
  getUser: (id) => get(`/users/${id}`),
  setUserActive: (id, active) => patch(`/users/${id}/active`, { active }),
  updateTrainer: (id, data) => patch(`/users/${id}/trainer`, data),
  updateEngineer: (id, data) => patch(`/users/${id}/engineer`, data),
  deleteUser: (id) => del(`/users/${id}`),
  setTrainerAccess: (id, enabled) =>
    patch(`/users/${id}/trainer-access`, { enabled }),
  viewPassword: (id) => get(`/users/${id}/password`),
  getMgmtProfiles: () => get("/users/management/profiles"),
  saveMgmtProfiles: (profiles) =>
    put("/users/management/profiles", { profiles }),
  updateManagement: (id, data) => patch(`/users/${id}/management`, data),
  mailConfig: () => get("/mail/config"),
  mailSaveServer: (data) => put("/mail/server", data),
  mailSaveAccount: (data) => put("/mail/account", data),
  mailRemoveAccount: () => del("/mail/account"),
  mailUseForSystem: () => put("/mail/system-sender", {}),
  forgotPassword: (identifier) => post("/auth/forgot-password", { identifier }),
  resetPassword: (identifier, otp, newPassword) =>
    post("/auth/reset-password", { identifier, otp, newPassword }),
  mailRecipients: (group) => get(`/mail/recipients?group=${group}`),
  mailPreview: (data) => post("/mail/preview", data),
  mailSend: (data) => post("/mail/send", data),
  mailCampaigns: () => get("/mail/campaigns"),
  mailCampaign: (id) => get(`/mail/campaigns/${id}`),
  automationStatus: () => get("/automation"),
  automationSave: (data) => put("/automation", data),
  automationPreview: (kind) => post("/automation/weekly/preview", { kind }),
  automationTest: () => post("/automation/weekly/test", {}),
  automationRunWeekly: () => post("/automation/weekly/run", {}),
  automationRunInactivity: () => post("/automation/inactivity/run", {}),
  automationLogs: (query = "") =>
    get(`/automation/logs${query ? `?${query}` : ""}`),

  listDomains: () => get("/domains"),
  assignUserDomains: (id, domainIds) =>
    patch(`/users/${id}/domains`, { domainIds }),
  createDomain: (key, name, description, icon, businessUnit) =>
    post("/domains", {
      key,
      name,
      description,
      icon,
      businessUnit: businessUnit || undefined,
    }),
    updateDomain: (id, data) => patch(`/domains/${id}`, data),
  deleteDomain: (id) => del(`/domains/${id}`),

  listDocuments: (domainId) =>
    get(`/documents${domainId ? `?domainId=${domainId}` : ""}`),
  getDocument: (id) => get(`/documents/${id}`),
  deleteDocument: (id) => del(`/documents/${id}`),
  markReviewed: (id, reviewed = true) =>
    post(`/documents/${id}/review`, { reviewed }),
  uploadDocument: async ({ title, description, domainId, file }) => {
    const fd = new FormData();
    fd.append("title", title);
    fd.append("description", description || "");
    fd.append("domainId", domainId);
    fd.append("file", file);
    const res = await fetch(`${API_URL}/documents`, {
      method: "POST",
      headers: headers(false),
      body: fd,
    });
    return handle(res);
  },
  downloadDocument: async (doc) => {
    const res = await fetch(`${API_URL}/documents/${doc.id}/download`, {
      headers: headers(false),
    });
    if (!res.ok) throw new Error(`Download failed (${res.status})`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.originalName || "material";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  deleteAllDocuments: async () => {
    const res = await fetch(`${API_URL}/documents/remove-all`, {
      method: "DELETE",
      headers: headers(false),
    });

    const body = await res.json();

    if (!res.ok) {
      throw new Error(body?.message || "Failed to delete all documents");
    }

    return body;
  },

  previewDocument: async (doc) => {
    const res = await fetch(`${API_URL}/documents/${doc.id}/preview`, {
      headers: headers(false),
      redirect: "follow",
    });

    if (!res.ok) {
      let message = `Preview failed (${res.status})`;

      try {
        const body = await res.json();
        message = body?.message || message;
      } catch {}

      throw new Error(message);
    }

    return res.url;
  },

  submitPptSubmission: (domainId, exerciseName, googleDriveLink) =>
    post("/ppt-submissions", {
      domainId,
      exerciseName,
      googleDriveLink,
    }),

  getEmployeePptSubmissions: (employeeId) =>
    get(`/ppt-submissions/employee/${employeeId}`),

  createMaterialLink: ({ title, description, domainId, type, url, html }) =>
    post("/documents/link", { title, description, domainId, type, url, html }),

  previewUrl: (id) => `${API_URL}/documents/${id}/preview`,

  createChecklist: (title, documentId, items) =>
    post("/checklists", { title, documentId, items }),
  checklistsForDocument: (documentId) =>
    get(`/checklists/by-document/${documentId}`),
  deleteChecklist: (id) => del(`/checklists/${id}`),
  myChecklistResponse: (id) => get(`/checklists/${id}/my-response`),
  saveChecklistResponse: (id, responses) =>
    put(`/checklists/${id}/my-response`, { responses }),

  writeupsForDocument: (documentId) =>
    get(`/writeups/by-document/${documentId}`),
  deleteWriteup: (id) => del(`/writeups/${id}`),
  myWriteupAnswer: (id) => get(`/writeups/${id}/my-answer`),
  saveWriteupAnswer: (id, answers) =>
    put(`/writeups/${id}/my-answer`, { answers }),
  writeupForDomain: (domainId) => get(`/writeups/domain/${domainId}`),
  createWriteup: (title, domainId, questions) =>
    post("/writeups", { title, domainId, questions }),
  deleteWriteup: (id) => del(`/writeups/${id}`),

  myProgress: () => get("/tracking/me"),

  getNotificationPublicKey: () => get("/notifications/public-key"),

  subscribeNotifications: (subscription) =>
    post("/notifications/subscribe", { subscription }),

  unsubscribeNotifications: (endpoint) =>
    post("/notifications/unsubscribe", { endpoint }),

  listNotifications: () => get("/notifications"),

  markNotificationRead: (id) => patch(`/notifications/${id}/read`, {}),

  markAllNotificationsRead: () => patch("/notifications/read-all", {}),

  employeeProgress: (id) => get(`/tracking/employee/${id}`),
  cohort: () => get("/tracking/cohort"),

  assistantChat: (message, history = [], liveData = {}) =>
    post("/assistant/chat", {
      message,
      history,
      liveData,
    }),

  listQuestions: () => get("/qa/questions"),
  getQuestion: (id) => get(`/qa/questions/${id}`),
  createQuestion: (title, body) => post("/qa/questions", { title, body }),
  createAnswer: (id, body) => post(`/qa/questions/${id}/answers`, { body }),
  deleteQuestion: (id) => del(`/qa/que  stions/${id}`),
  deleteAnswer: (id) => del(`/qa/answers/${id}`),

  checklistForDomain: (domainId) => get(`/checklists/domain/${domainId}`),
  updateChecklist: (id, title, items) =>
    put(`/checklists/${id}`, { title, items }),
  deleteChecklist: (id) => del(`/checklists/${id}`),
  createChecklist: (title, domainId, items) =>
    post("/checklists", { title, domainId, items }),

  listAudit: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== "" && v != null),
    ).toString();
    return get(`/audit${qs ? `?${qs}` : ""}`);
  },
  logAuditEvent: (payload) => post("/audit/event", payload),
  auditInsights: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== "" && v != null),
    ).toString();
    return get(`/audit/insights${qs ? `?${qs}` : ""}`);
  },

  updateChecklist: (id, title, items) =>
    put(`/checklists/${id}`, { title, items }),
  updateWriteup: (id, title, questions) =>
    put(`/writeups/${id}`, { title, questions }),

  createBU: (name, email, password, employeeCode, categoryId, kind = "bu") =>
    post("/users/bus", {
      name,
      email,
      password,
      employeeCode,
      categoryId,
      kind,
    }),
  listBUHeads: () => get("/users/bus/heads"),
  addUnitHead: (unitId, headId, type) =>
    post(`/users/bus/${unitId}/heads`, { headId, type }),
  removeUnitHead: (unitId, headId) =>
    del(`/users/bus/${unitId}/heads/${headId}`),
  setUnitLogin: (unitId, loginDisabled) =>
    patch(`/users/bus/${unitId}/login`, { loginDisabled }),
  listBUs: () => get("/users/bus"),
  createCTO: (name, email, password, employeeCode, designation) =>
    post("/users/ctos", { name, email, password, employeeCode, designation }),
  listCTOs: () => get("/users/ctos"),
  createSubAdmin: (name, email, password, employeeCode) =>
    post("/users/subadmins", { name, email, password, employeeCode }),
  listSubAdmins: () => get("/users/subadmins"),
  benchList: (full) => get(`/bench${full ? "?full=1" : ""}`),
  benchGet: (id) => get(`/bench/${id}`),
  benchUpdate: (id, data) => patch(`/bench/${id}`, data),
  benchAddComment: (id, date, text) =>
    post(`/bench/${id}/comments`, { date, text }),
  benchDeleteComment: (id, commentId) =>
    del(`/bench/${id}/comments/${commentId}`),
  benchImport: (rows, buMap, dryRun, createAccounts) =>
    post("/bench/import", { rows, buMap, dryRun, createAccounts }),
  benchReport: (period, date) =>
    get(`/bench/report?period=${period}&date=${date}`),
  getOverview: (categoryId, view) =>
    get(
      `/overview${qs({ category: categoryId, view: view && view !== "all" ? view : undefined })}`,
    ),
  exportEngineers: () => get("/tracking/export/engineers"),
  updateMyMenu: (menuConfig) => patch("/users/me/menu", { menuConfig }),
  listCategories: () => get("/categories"),
  createCategory: (name, description, parent) =>
    post("/categories", { name, description, parent: parent || undefined }),
  myScope: () => get("/users/my-scope"),
  deleteCategory: (id) => del(`/categories/${id}`),

  listTrash: (entity) =>
    get(`/trash${entity ? `?entity=${encodeURIComponent(entity)}` : ""}`),
  restoreTrash: (id) => post(`/trash/${id}/restore`, {}),
  purgeTrash: (id) => del(`/trash/${id}`),

  // ================= EXAMINATION MODULE =================

  // Public exam APIs
  getPublicExams: () => get("/exam/public/exams"),

  getPublicExam: (id) => get(`/exam/public/exams/${id}`),

  registerExamCandidate: (payload) => post("/exam/public/register", payload),

  getExamInstructions: (attemptId) =>
    get(`/exam/attempts/${attemptId}/instructions`),

  startExamAttempt: (attemptId) =>
    post(`/exam/attempts/${attemptId}/start`, {}),

  getExamQuestionPaper: (attemptId) => get(`/exam/attempts/${attemptId}/paper`),

  saveExamAnswer: (attemptId, payload) =>
    put(`/exam/attempts/${attemptId}/answers`, payload),

  getExamAttemptStatus: (attemptId) =>
    get(`/exam/attempts/${attemptId}/status`),

  submitExamAttempt: (attemptId) =>
    post(`/exam/attempts/${attemptId}/submit`, {}),

  // Admin exam APIs
  adminExamDashboard: (params = {}) =>
    get(`/exam/admin/dashboard${qs(params)}`),

  adminGetExams: (params = {}) => get(`/exam/admin/exams${qs(params)}`),

  adminCreateExam: (payload) => post("/exam/admin/exams", payload),

  adminUpdateExam: (id, payload) => put(`/exam/admin/exams/${id}`, payload),

  adminDeleteExam: (id) => del(`/exam/admin/exams/${id}`),

  adminChangeExamStatus: (id, status) =>
    patch(`/exam/admin/exams/${id}/status`, { status }),

  // Sets
  adminGetExamSets: (examId) => get(`/exam/admin/exams/${examId}/sets`),

  adminCreateExamSet: (examId, payload) =>
    post(`/exam/admin/exams/${examId}/sets`, payload),

  adminUpdateExamSet: (id, payload) => put(`/exam/admin/sets/${id}`, payload),

  adminDeleteExamSet: (id) => del(`/exam/admin/sets/${id}`),

  // Questions
  adminGetQuestions: (setId) => get(`/exam/admin/sets/${setId}/questions`),

  adminCreateQuestion: (setId, payload) =>
    post(`/exam/admin/sets/${setId}/questions`, payload),

  adminUpdateQuestion: (id, payload) =>
    put(`/exam/admin/questions/${id}`, payload),

  adminDeleteQuestion: (id) => del(`/exam/admin/questions/${id}`),

  // Candidates and results
  adminGetCandidates: (params = {}) =>
    get(`/exam/admin/candidates${qs(params)}`),

  adminGetResults: (params = {}) => get(`/exam/results${qs(params)}`),

  adminGetCandidateReport: (attemptId) => get(`/exam/results/${attemptId}`),

  adminEvaluateAnswer: (attemptId, questionId, payload) =>
    patch(`/exam/results/${attemptId}/answers/${questionId}`, payload),

  adminRecalculateResult: (attemptId) =>
    post(`/exam/results/${attemptId}/recalculate`, {}),

  adminExportCandidates: (params = {}) =>
    downloadExamFile(`/exam/admin/candidates/export${qs(params)}`),

  adminExportResults: (params = {}) =>
    downloadExamFile(`/exam/results/export${qs(params)}`),
};

export function uid(o) {
  return o && (o.id || o._id) ? (o.id || o._id).toString() : "";
}

async function downloadExamFile(path) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: headers(false),
  });

  if (!res.ok) {
    throw new Error("Export failed");
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `exam-report-${Date.now()}`;
  a.click();

  URL.revokeObjectURL(url);
}
