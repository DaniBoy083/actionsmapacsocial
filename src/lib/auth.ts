export const auth = {
  operational: {
    loginPage: "/login",
    homePage: "/operacao",
    apiPath: "/operacao/auth",
  },
  institutional: {
    loginPage: "/login/restricted",
    homePage: "/dashboard",
    apiPath: "/auth",
  },
} as const;

export type AuthScope = keyof typeof auth;
