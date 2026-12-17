import { createRouter, createWebHistory } from "vue-router";
import IndexView from "../views/index.vue";

const routes = [
  { path: "/", name: "home", component: IndexView },
  // /familia-gomez: la misma invitación, con el invitado del enlace
  { path: "/:invitado(.*)", component: IndexView },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});
