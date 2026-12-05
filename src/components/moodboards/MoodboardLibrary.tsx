
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getUserProjects,
  deleteProject,
  type Project,
} from "@/lib/projects";
import {
  ArrowRight,
  Clock,
  LayoutGrid,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import MoodboardTemplates from "./MoodboardTemplates";
import { moodboardTemplates } from "./templates/templateData";

export default function MoodboardLibrary() {
  const router = useRouter();

  const [selectedTemplate, setSelectedTemplate] = useState("editorial");

  const [moodboards, setMoodboards] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [boardToDelete, setBoardToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const loadMoodboards = async () => {
      try {
        const projects = await getUserProjects();

        setMoodboards(
          projects.filter((project) => project.project_type === "moodboard")
        );
      } catch (err) {
        console.error("Could not load moodboards:", err);
        setError("We couldn't load your moodboards. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadMoodboards();
  }, []);

  const handleCreateBlank = () => {
    router.push("/atelier/moodboards/editor?template=blank");
  };

  const handleCreateFromTemplate = () => {
    router.push(
      `/atelier/moodboards/editor?template=${selectedTemplate}`
    );
  };

  const handleDeleteMoodboard = async () => {
    if (!boardToDelete || isDeleting) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteProject(boardToDelete.id);

      setMoodboards((currentMoodboards) =>
        currentMoodboards.filter(
          (board) => board.id !== boardToDelete.id
        )
      );

      setBoardToDelete(null);
    } catch (err) {
      console.error("Could not delete moodboard:", err);
      setDeleteError("We couldn't delete this moodboard. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#89947A]">
              <LayoutGrid size={15} />
              <span>Creative Workspace</span>
            </div>

            <h1 className="font-serif text-4xl text-[#403B35] sm:text-5xl">
              Moodboard Creator
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#898176]">
              Bring your ideas together. Collect colors, images, textures,
              and inspiration in one beautiful space.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateBlank}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#89947A] px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#758167]"
          >
            <Plus size={17} />
            Create blank board
          </button>
        </div>

        {/* Template selection */}
        <section className="rounded-3xl border border-[#EAE5DC] bg-[#FFFEFA] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2">
            <Sparkles size={18} className="text-[#B58D8B]" />
            <h2 className="font-serif text-2xl text-[#403B35]">
              Start creating
            </h2>
          </div>

          <MoodboardTemplates
            selectedTemplate={selectedTemplate}
            onSelect={setSelectedTemplate}
          />

          <div className="mt-7 flex flex-col justify-between gap-4 border-t border-[#EEE9E1] pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-[#898176]">
              Selected:{" "}
              <span className="font-medium text-[#625B51]">
                {moodboardTemplates.find(
                  (template) => template.id === selectedTemplate
                )?.name}
              </span>
            </p>

            <button
              type="button"
              onClick={handleCreateFromTemplate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9C6BD] px-5 py-3 text-sm font-medium text-[#51443F] transition hover:bg-[#CEB8AE]"
            >
              Create with this template
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* Saved moodboards */}
        <section className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl text-[#403B35]">
              Your moodboards
            </h2>
            <p className="mt-1 text-sm text-[#898176]">
              Your saved creative projects, ready whenever inspiration strikes.
            </p>
          </div>

          {isLoading ? (
            <div className="rounded-3xl border border-[#EAE5DC] bg-[#FFFEFA] p-12 text-center">
              <p className="text-sm text-[#898176]">
                Loading your moodboards...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-[#EAE5DC] bg-[#FFFEFA] p-10 text-center">
              <p className="text-sm text-[#A15F58]">{error}</p>
            </div>
          ) : moodboards.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DCD5C9] bg-[#FFFEFA]/70 px-6 py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EEE6] text-[#89947A]">
                <LayoutGrid size={25} />
              </div>

              <h3 className="font-serif text-xl text-[#514B42]">
                Your creative space awaits
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#989084]">
                Once you create and save your first moodboard, it will be
                waiting for you here.
              </p>

              <button
                type="button"
                onClick={handleCreateBlank}
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#788568] transition hover:text-[#59664D]"
              >
                <Plus size={16} />
                Create your first moodboard
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {moodboards.map((board) => (
                <div
                  key={board.id}
                  className="group overflow-hidden rounded-2xl border border-[#E8E5DC] bg-[#FFFEFA] shadow-[0_4px_18px_rgba(65,59,47,0.04)] transition hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(65,59,47,0.09)]"
                >
                  <div className="flex aspect-[16/10] items-center justify-center bg-[#F0EEE7]">
                    <LayoutGrid
                      size={40}
                      strokeWidth={1.3}
                      className="text-[#B7939D] transition group-hover:scale-110"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 truncate text-base font-semibold text-[#45483F]">
                        {board.name}
                      </h3>

                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError("");
                          setBoardToDelete(board);
                        }}
                        aria-label={`Delete ${board.name}`}
                        title="Delete moodboard"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#A17C73] transition hover:bg-[#F7EDEA] hover:text-[#A15F58]"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs text-[#929083]">
                      <Clock size={13} />
                      Updated{" "}
                      {new Date(board.updated_at).toLocaleDateString()}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#EEECE5] pt-4">
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/atelier/moodboards/editor?projectId=${board.id}`
                          )
                        }
                        className="flex items-center gap-2 text-xs font-medium text-[#89947A] transition hover:text-[#657354]"
                      >
                        Open moodboard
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
        </section>
      </div>

      {/* Delete confirmation */}
      {boardToDelete && (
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
                    setBoardToDelete(null);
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
              Delete this moodboard?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#858579]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#45483F]">
                {boardToDelete.name}
              </span>
              ? This will permanently remove the moodboard and its uploaded
              images.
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
                  setBoardToDelete(null);
                  setDeleteError("");
                }}
                className="rounded-full border border-[#E8E5DC] px-5 py-2.5 text-sm font-medium text-[#77786D] transition hover:bg-[#F5F3ED] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteMoodboard}
                className="rounded-full bg-[#A15F58] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#89504A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete moodboard"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
