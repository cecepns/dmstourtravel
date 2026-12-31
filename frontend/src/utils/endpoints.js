export const API_ENDPOINTS = {
  HEALTH: "/health",
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    PROFILE: "/auth/profile",
  },
  DASHBOARD: {
    STATS: "/dashboard/stats",
  },
  PACKAGES: {
    LIST: "/packages",
    DETAIL: (id) => `/packages/${id}`,
    CREATE: "/packages",
    UPDATE: (id) => `/packages/${id}`,
    DELETE: (id) => `/packages/${id}`,
  },
  TESTIMONIALS: {
    LIST: "/testimonials",
    CREATE: "/testimonials",
    UPDATE: (id) => `/testimonials/${id}`,
    DELETE: (id) => `/testimonials/${id}`,
  },
  INQUIRIES: {
    LIST: "/inquiries",
    CREATE: "/inquiries",
    UPDATE: (id) => `/inquiries/${id}`,
    DELETE: (id) => `/inquiries/${id}`,
  },
  SETTINGS: {
    GET: "/settings",
    UPDATE: "/settings",
  },
  GUIDES: {
    LIST: "/guides",
    CREATE: "/guides",
    UPDATE: (id) => `/guides/${id}`,
    DELETE: (id) => `/guides/${id}`,
  },
  SERVICES: {
    LIST: "/services",
    CREATE: "/services",
    UPDATE: (id) => `/services/${id}`,
    DELETE: (id) => `/services/${id}`,
  },
  REASONS: {
    LIST: "/reasons",
    CREATE: "/reasons",
    UPDATE: (id) => `/reasons/${id}`,
    DELETE: (id) => `/reasons/${id}`,
  },
};
