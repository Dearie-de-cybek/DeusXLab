import { requireAdmin } from "@/lib/auth";
import { getEnquiries } from "@/lib/store";
import EnquiryList from "@/components/admin/EnquiryList";

export const metadata = { title: "Enquiries" };

export default async function Page() {
  await requireAdmin();
  return (
    <>
      <header className="ad-head">
        <p className="mono">Enquiries</p>
        <h1>
          Who wrote in, <em>and how to reach them.</em>
        </h1>
      </header>
      <EnquiryList items={await getEnquiries()} />
    </>
  );
}
