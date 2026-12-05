"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getUserProjects,
  deleteProject,
  type Project,
} from "@/lib/projects";
import {
  FolderOpen,
  Palette,
  Clock,
  ArrowRight,
  Trash2,
  X,
  LayoutGrid,
} from "lucide-react";

export default function CreationsPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await getUserProjects();
        setProjects(data);
      } catch (err) {
        console.error("Could not load projects:", err);
        setError("We couldn't load your creations. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProjects();
  }, []);

const handleDeleteProject = async () => {
  if (!projectToDelete || isDeleting) return;

  setIsDeleting(true);
  setDeleteError("");

  try {
    await deleteProject(projectToDelete.id);

    setProjects((currentProjects) =>
      currentProjects.filter(
        (project) => project.id !== projectToDelete.id
      )
    );

    setProjectToDelete(null);
  } catch (err) {
    console.error("Could not delete project:", err);
    setDeleteError("We couldn't delete this design. Please try again.");
  } finally {
    setIsDeleting(false);
  }
};

  return (
    <div className="mx-auto max-w-[1500px] space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#929083]">
          Your creative collection
        </p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#3F5147]">
          My Creations
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#858579]">
          All your saved designs, gathered in one place. Pick up where
          you left off and keep creating.
        </p>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-[#E8E5DC] bg-[#FFFEFA] p-12 text-center">
          <p className="text-sm text-[#858579]">
            Loading your creations...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#E8E5DC] bg-[#FFFEFA] p-8 text-center">
          <p className="text-sm text-[#A15F58]">{error}</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCD9CE] bg-[#FFFEFA] px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF0E9]">
            <FolderOpen size={25} className="text-[#89947A]" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-[#45483F]">
            Your collection is waiting
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#858579]">
            Once you save a design in Canvas Editor or create a moodboard, it will appear here.
          </p>

          <button
            type="button"
            onClick={() => router.push("/atelier/canvas")}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#89947A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#758267]"
          >
            Open Canvas Editor
            <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group overflow-hidden rounded-2xl border border-[#E8E5DC] bg-[#FFFEFA] shadow-[0_4px_18px_rgba(65,59,47,0.04)] transition hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(65,59,47,0.09)]"
            >
              <div className="flex aspect-[16/10] items-center justify-center bg-[#F0EEE7]">
                {project.project_type === "moodboard" ? (
                  <LayoutGrid
                    size={38}
                    strokeWidth={1.3}
                    className="text-[#B7939D] transition group-hover:scale-110"
                  />
                ) : (
                  <Palette
                    size={38}
                    strokeWidth={1.3}
                    className="text-[#A3A28F] transition group-hover:scale-110"
                  />
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 truncate text-base font-semibold text-[#45483F]">
                    {project.name}
                  </h2>

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setProjectToDelete(project);
                    }}
                    aria-label={`Delete ${project.name}`}
                    title="Delete design"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#A17C73] transition hover:bg-[#F7EDEA] hover:text-[#A15F58]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs text-[#929083]">
                  <Clock size={13} />
                  Updated{" "}
                  {new Date(project.updated_at).toLocaleDateString()}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EEECE5] pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        project.project_type === "moodboard"
                          ? `/atelier/moodboards/editor?projectId=${project.id}`
                          : `/atelier/canvas?projectId=${project.id}`
                      )
                    }
                    className="flex items-center gap-2 text-xs font-medium text-[#89947A] transition hover:text-[#657354]"
                  >
                    {project.project_type === "moodboard"
                      ? "Open moodboard"
                      : "Open design"}
                    <ArrowRight
                      size={15}
                      className="transition group-hover:translate-x-1"
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {projectToDelete && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-3xl border border-[#E8E5DC] bg-[#FFFEFA] p-7 shadow-2xl">
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EDEA]">
              <Trash2 size={22} className="text-[#A15F58]" />
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isDeleting) {
                  setProjectToDelete(null);
                  setDeleteError("");
                }
              }}
              disabled={isDeleting}
              aria-label="Close confirmation"
              className="rounded-full p-2 text-[#929083] transition hover:bg-[#F0EEE7]"
            >
              <X size={18} />
            </button>
          </div>

          <h2 className="mt-5 text-xl font-semibold text-[#3F5147]">
            Delete this creation?
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#858579]">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#45483F]">
              {projectToDelete.name}
            </span>
            ? This will permanently remove the design and its uploaded images.
          </p>

          {deleteError && (
            <p className="mt-4 rounded-xl bg-[#F7EDEA] p-3 text-sm text-[#A15F58]">
              {deleteError}
            </p>
          )}

          <div className="mt-7 flex justify-end gap-3">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                setProjectToDelete(null);
                setDeleteError("");
              }}
              className="rounded-full border border-[#E8E5DC] px-5 py-2.5 text-sm font-medium text-[#77786D] transition hover:bg-[#F5F3ED] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDeleteProject}
              className="rounded-full bg-[#A15F58] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#89504A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete creation"}
            </button>
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
