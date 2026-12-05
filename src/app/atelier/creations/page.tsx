
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUserProjects, type Project } from "@/lib/projects";
import { FolderOpen, Palette, Clock, ArrowRight } from "lucide-react";

export default function CreationsPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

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
            Once you save a design in Canvas Editor, it will appear here.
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
            <button
              key={project.id}
              type="button"
              onClick={() =>
                router.push(`/atelier/canvas?projectId=${project.id}`)
              }
              className="group overflow-hidden rounded-2xl border border-[#E8E5DC] bg-[#FFFEFA] text-left shadow-[0_4px_18px_rgba(65,59,47,0.04)] transition hover:-translate-y-1 hover:shadow-[0_10px_28px_rgba(65,59,47,0.09)]"
            >
              <div className="flex aspect-[16/10] items-center justify-center bg-[#F0EEE7]">
                <Palette
                  size={38}
                  strokeWidth={1.3}
                  className="text-[#A3A28F] transition group-hover:scale-110"
                />
              </div>

              <div className="p-5">
                <h2 className="truncate text-base font-semibold text-[#45483F]">
                  {project.name}
                </h2>

                <div className="mt-3 flex items-center gap-2 text-xs text-[#929083]">
                  <Clock size={13} />
                  Updated{" "}
                  {new Date(project.updated_at).toLocaleDateString()}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EEECE5] pt-4">
                  <span className="text-xs font-medium text-[#89947A]">
                    Open design
                  </span>

                  <ArrowRight
                    size={16}
                    className="text-[#89947A] transition group-hover:translate-x-1"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
