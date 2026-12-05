
import MoodboardWorkspace from "@/components/moodboards/editor/MoodboardWorkspace";

type MoodboardEditorPageProps = {
  searchParams: Promise<{
    template?: string;
    projectId?: string;
  }>;
};

export default async function MoodboardEditorPage({
  searchParams,
}: MoodboardEditorPageProps) {
  const params = await searchParams;

  return (
    <MoodboardWorkspace
      templateId={params.template ?? "blank"}
      projectId={params.projectId}
    />
  );
}

