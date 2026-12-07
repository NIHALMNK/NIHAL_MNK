import type { Project } from "@/sanity/types";
import { Media } from "./media";

/** Project card art: the Cloudinary image or video if there is one, else the gradient and initial. */
export function ProjectTile({ project, sizes, priority }: { project: Project; sizes: string; priority?: boolean }) {
  const style = { "--t1": project.gradientFrom, "--t2": project.gradientTo } as React.CSSProperties;
  return (
    <div className="tile" style={style}>
      {project.media ? (
        <div className="tile-img">
          <Media media={project.media} alt={project.media.alt || `${project.name} website`} sizes={sizes} priority={priority} />
        </div>
      ) : (
        <div className="tile-art" aria-hidden="true">
          {project.name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
