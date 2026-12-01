"use client";

import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { auth, type AuthScope } from "@/lib/auth";

type Credentials = { identifier: string; password: string };
type AuthContext = { demonstracao: boolean; acesso_operacional: boolean };

export const authContext = queryOptions({
  queryKey: ["auth-context"],
  queryFn: async () => (await api.get<AuthContext>("/auth/context")).data,
  retry: false,
});

export async function signIn(scope: AuthScope, credentials: Credentials) {
  const flow = auth[scope];
  await api.post(`${flow.apiPath}/login`, credentials);
  window.location.replace(flow.homePage);
}

export async function signOut(scope: AuthScope, csrfToken: string) {
  const flow = auth[scope];
  await api.post(
    `${flow.apiPath}/logout`,
    {},
    {
      headers: { "X-CSRF-Token": csrfToken },
    },
  );
  window.location.replace(flow.loginPage);
}
