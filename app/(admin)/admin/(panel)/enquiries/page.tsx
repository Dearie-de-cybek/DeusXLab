import { requireAdmin } from "@/lib/auth";
import { enquiriesStored, getEnquiries } from "@/lib/store";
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
      {enquiriesStored() ? <EnquiryList items={await getEnquiries()} /> : <p className="ad-empty mono">Enquiries arrive by email. Nothing is stored on the site.</p>}
    </>
  );
}
