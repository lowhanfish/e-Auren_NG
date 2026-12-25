import { redirect } from "next/navigation";

// Digabung ke dasbor SIPATUH; alamat lama tetap diarahkan
export default function DashboardPimpinanPage() {
  redirect("/sipatuh/dashboard");
}
