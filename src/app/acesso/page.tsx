import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default function LegacyOperationalLogin() {
  redirect(auth.operational.loginPage);
}
