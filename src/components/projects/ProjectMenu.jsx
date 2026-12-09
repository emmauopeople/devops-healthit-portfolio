import { NavLink } from "react-router-dom";
import { projects } from "../../data/projects";

const localKubernetesProject = {
  slug: "local-kubernetes-church-microservices",
  shortName: "Local Kubernetes Church App",
  category: "Completed DevOps Platform",
  path: "/projects/local-kubernetes-church-microservices",
};

const featuredSlugs = [
  "chs-offline-desktop-web-fhir",
  "health-screening-application-planning",
  "one-community-docker-compose",
];
const menuProjects = [
  ...featuredSlugs.flatMap((slug) => projects.filter((project) => project.slug === slug)),
  ...projects.filter((project) => !featuredSlugs.includes(project.slug)),
  localKubernetesProject,
];

function projectMenuLabel(label) {
  return label?.replace(/\s+case study\b/gi, "").trim();
}

function ProjectMenu({ activeSlug }) {

  return (
    <aside className="border-b border-slate-200 bg-slate-100 lg:h-full lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="px-5 py-6 lg:px-6 lg:py-8">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.35em] text-sky-700">Projects</p>
        <nav className="mt-5 grid gap-3">
          {menuProjects.map((project) => {
            const isActive = project.slug === activeSlug;

            return (
              <NavLink
                key={project.slug}
                to={project.path || `/projects/${project.slug}`}
                className={`rounded-2xl border px-4 py-4 text-left transition ${
                  isActive
                    ? "border-sky-700 bg-sky-700 text-white shadow-lg shadow-sky-200"
                    : "border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:text-sky-700"
                }`}
              >
                <span className="block font-sans text-sm font-bold leading-5 tracking-tight">{projectMenuLabel(project.shortName)}</span>
                <span className={`mt-2 block text-xs font-semibold ${isActive ? "text-sky-100" : "text-slate-500"}`}>
                  {projectMenuLabel(project.category)}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

export default ProjectMenu;
