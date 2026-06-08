import type { Project } from "../../api/projectsApi";

type ProjectListProps = {
  projects: Project[];
  selectedProject: Project | null;
  error: string;

  onSelectProject: (project: Project) => void;
  onCreateProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (projectId: number) => void;
};

export function ProjectList({
  projects,
  selectedProject,
  error,
  onSelectProject,
  onCreateProject,
  onEditProject,
  onDeleteProject,
}: ProjectListProps) {
  return (
    <div className="retro-section">
      <div className="retro-section-header">
        <h2>Projects</h2>
      </div>

      {error && <p className="retro-error">{error}</p>}

      <div className="retro-project-list">
        {projects.length === 0 ? (
          <p>No projects yet.</p>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className={
                selectedProject?.id === project.id
                  ? "retro-project active"
                  : "retro-project"
              }
              onClick={() => onSelectProject(project)}
            >
              <span>{project.name}</span>

              <div className="retro-project-actions">
                <button
                  type="button"
                  className="retro-icon-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEditProject(project);
                  }}
                >
                  ✎
                </button>

                <button
                  type="button"
                  className="retro-icon-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDeleteProject(project.id);
                  }}
                >
                  🗑
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="project-add-row">
        <button
          type="button"
          className="retro-add-button project-add-button"
          onClick={onCreateProject}
        >
          [+]
        </button>
      </div>
    </div>
  );
}