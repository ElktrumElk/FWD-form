import "server-only";
import { redirect } from "next/navigation";
import { getAdminSession } from "./session";

export async function requireAdminSession(): Promise<{ username: string }> {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}
