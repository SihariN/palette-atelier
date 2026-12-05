
import { createClient } from "@/lib/supabase/client";

export type Project = {
  id: string;
  project_type: "canvas" | "moodboard";
  user_id: string;
  name: string;
  description: string | null;
  design_data: Record<string, unknown>;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
};

type SaveProjectInput = {
  id?: string;
  name: string;
  designData: Record<string, unknown>;
  projectType?: "canvas" | "moodboard";
};

/**
 * Save a new project or update an existing one.
 * The authenticated user's ID is obtained from Supabase Auth.
 */
export async function saveProject({
  id,
  name,
  designData,
  projectType = "canvas",
}: SaveProjectInput): Promise<Project> {
  const supabase = createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error("You must be signed in to save a project.");
  }

  const result = id
    ? await supabase
        .from("projects")
        .update({
          name,
          design_data: designData,
          project_type: projectType,
        })
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single()
    : await supabase
        .from("projects")
        .insert({
          user_id: user.id,
          name,
          design_data: designData,
          project_type: projectType,
        })
        .select()
        .single();

  if (result.error) throw result.error;

  return result.data as Project;
}

/**
 * Retrieve one project.
 */
export async function getProject(id: string): Promise<Project> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data as Project;
}

/**
 * Retrieve all projects belonging to the signed-in user.
 */
export async function getUserProjects(): Promise<Project[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as Project[];
}

/**
 * Delete a project belonging to the signed-in user.
 */
/**
 * Delete a project and its associated uploaded images.
 */
export async function deleteProject(id: string): Promise<void> {
  const supabase = createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error("You must be signed in to delete a project.");
  }

  // Verify that the project belongs to the signed-in user.
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (projectError) throw projectError;

  if (!project) {
    throw new Error("Project not found.");
  }

  // Find all uploaded images inside this project's Storage folder.
  const projectFolder = `${user.id}/${id}`;

  const { data: files, error: listError } = await supabase.storage
    .from("project-assets")
    .list(projectFolder, {
      limit: 1000,
      offset: 0,
    });

  if (listError) throw listError;

  // Remove files, not folder entries.
  const filePaths = (files ?? [])
    .filter((file) => file.id !== null)
    .map((file) => `${projectFolder}/${file.name}`);

  if (filePaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from("project-assets")
      .remove(filePaths);

    if (storageError) throw storageError;
  }

  // Finally, delete the project record.
  const { error: deleteError } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (deleteError) throw deleteError;
}


/**
 * Upload an image to the private project-assets bucket.
 * Images are stored inside the authenticated user's project folder.
 */
export async function uploadProjectImage(
  projectId: string,
  dataUrl: string
): Promise<string> {
  const supabase = createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error("You must be signed in to upload images.");
  }

  const response = await fetch(dataUrl);
  const blob = await response.blob();

  const extension =
    blob.type === "image/png"
      ? "png"
      : blob.type === "image/webp"
        ? "webp"
        : "jpg";

  const filePath = `${user.id}/${projectId}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("project-assets")
    .upload(filePath, blob, {
      contentType: blob.type,
      upsert: false,
    });

  if (error) throw error;

  return filePath;
}

/**
 * Download a private project image and convert it to a data URL.
 */
export async function downloadProjectImage(
  filePath: string
): Promise<string> {
  const supabase = createClient();

  const { data, error } = await supabase.storage
    .from("project-assets")
    .download(filePath);

  if (error) throw error;

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read the downloaded image."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Unable to process the downloaded image."));
    };

    reader.readAsDataURL(data);
  });
}
