import { AdminNav } from "@/components/admin/AdminNav";
import { logoutAction } from "../actions";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <div className="border-b-rule border-navy bg-chalk">
        <div className="container-page flex flex-wrap items-center justify-between gap-2">
          <AdminNav />
          <form action={logoutAction}>
            <button type="submit" className="inline-flex min-h-tap items-center text-sm font-semibold underline underline-offset-4">
              Sign out
            </button>
          </form>
        </div>
      </div>
      {children}
    </>
  );
}
