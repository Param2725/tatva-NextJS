import { buttons } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";

export default function AdminNotFound() {
  return (
    <div className="max-w-xl">
      <h1 className="mb-2 text-2xl font-bold text-navy">This page does not exist</h1>
      <p className="mb-5 text-gray-700">What you are looking for may have been deleted.</p>
      <AdminLink href="/admin/services" className={buttons.primary}>
        See All Services
      </AdminLink>
    </div>
  );
}
