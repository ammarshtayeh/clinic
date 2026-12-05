import { redirect } from "next/navigation";

/** /lab → dashboard entry (auth middleware will send guests to /lab/login). */
export default function LabIndexPage() {
  redirect("/lab/dashboard");
}
