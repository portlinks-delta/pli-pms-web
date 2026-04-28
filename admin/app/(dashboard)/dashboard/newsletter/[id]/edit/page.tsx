import EditNewsLetterForm from "@/components/forms/EditNewsletterForm";

import { getNewsLetterById } from "@/service/newsletter";
const EditPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const foundDraft = await getNewsLetterById(id);
  const cleanedDraft = {
    _id: foundDraft?._id,
    subject: foundDraft?.subject,
    content: foundDraft?.content,
  };
  return <EditNewsLetterForm draft={cleanedDraft} />;
};

export default EditPage;
