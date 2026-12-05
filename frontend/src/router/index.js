import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

const routes = [
  { path: "/", name: "home", component: () => import("../views/HomeView.vue") },
  { path: "/login", name: "login", component: () => import("../views/auth/LoginView.vue") },
  { path: "/register", name: "register", component: () => import("../views/auth/RegisterView.vue") },
  { path: "/forgot-password", name: "forgot-password", component: () => import("../views/auth/ForgotPasswordView.vue") },
  { path: "/reset-password/:token", name: "reset-password", component: () => import("../views/auth/ResetPasswordView.vue") },
  { path: "/opportunities", name: "opportunities", component: () => import("../views/student/OpportunitiesView.vue") },
  { path: "/opportunities/:id", name: "opportunity-details", component: () => import("../views/student/OpportunityDetailsView.vue") },
  { path: "/guidance", name: "guidance", component: () => import("../views/student/GuidanceView.vue"), meta: { requiresAuth: true, roles: ["student"] } },
  { path: "/student/dashboard", name: "student-dashboard", component: () => import("../views/student/DashboardView.vue"), meta: { requiresAuth: true, roles: ["student"] } },
  { path: "/student/profile", name: "student-profile", component: () => import("../views/student/ProfileView.vue"), meta: { requiresAuth: true, roles: ["student"] } },
  { path: "/company/dashboard", name: "company-dashboard", component: () => import("../views/company/DashboardView.vue"), meta: { requiresAuth: true, roles: ["company"] } },
  { path: "/company/post", name: "company-post", component: () => import("../views/company/PostOpportunityView.vue"), meta: { requiresAuth: true, roles: ["company"] } },
  { path: "/company/profile", name: "company-profile", component: () => import("../views/company/ProfileView.vue"), meta: { requiresAuth: true, roles: ["company"] } },
  { path: "/company/opportunities/:id/edit", name: "company-edit", component: () => import("../views/company/PostOpportunityView.vue"), meta: { requiresAuth: true, roles: ["company"] } },
  { path: "/company/opportunities/:id/applicants", name: "company-applicants", component: () => import("../views/company/ApplicantsView.vue"), meta: { requiresAuth: true, roles: ["company"] } },
  { path: "/admin/dashboard", name: "admin-dashboard", component: () => import("../views/admin/DashboardView.vue"), meta: { requiresAuth: true, roles: ["admin"] } },
  { path: "/admin/users", name: "admin-users", component: () => import("../views/admin/ManageUsersView.vue"), meta: { requiresAuth: true, roles: ["admin"] } },
  { path: "/admin/guidance", name: "admin-guidance", component: () => import("../views/admin/ManageGuidanceView.vue"), meta: { requiresAuth: true, roles: ["admin"] } },
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundView.vue") },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 }; },
});

router.beforeEach((to, from, next) => {
  const auth = useAuthStore();
  if (to.meta.requiresAuth && !auth.isAuthenticated) return next({ name: "login" });
  if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
    return next(auth.isAuthenticated ? { path: `/${auth.role}/dashboard` } : { name: "login" });
  }
  next();
});

export default router;
