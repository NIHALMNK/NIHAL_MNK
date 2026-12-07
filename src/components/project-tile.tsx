import { hasImage } from "@/sanity/image";
import type { Project } from "@/sanity/types";
import { SanityImage } from "./sanity-image";

export function ProjectTile({ project, sizes }: { project: Project; sizes: string }) {
  const style = { "--t1": project.gradientFrom, "--t2": project.gradientTo } as React.CSSProperties;
  return (
    <div className="tile" style={style}>
      {hasImage(project.screenshot) ? (
        <div className="tile-img">
          <SanityImage image={project.screenshot} alt={project.screenshot.alt || `${project.name} website`} sizes={sizes} />
        </div>
      ) : (
        <div className="tile-art" aria-hidden="true">
          {project.name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
