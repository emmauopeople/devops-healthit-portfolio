import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Container from "../components/common/Container";
import ProjectMenu from "../components/projects/ProjectMenu";
import { getProjectBySlug, projects } from "../data/projects";

const sectionOrder = [
  { key: "problem", title: "Problem", type: "text" },
  { key: "solution", title: "Solution", type: "text" },
  { key: "objectives", title: "Objectives", type: "list" },
  { key: "clinicalWorkflow", title: "Clinical Workflow", type: "list", imageTitle: "Clinical Workflow" },
  { key: "participantIdentity", title: "Patient identity and longitudinal record", type: "list" },
  { key: "functionalScope", title: "Functional Scope", type: "list" },
  { key: "architecture", title: "Architecture", type: "list", imageTitle: "Architecture Diagram" },
  { key: "dataFlow", title: "End-to-End Data Flow", type: "list", imageTitle: "Data Flow Diagram" },
  { key: "dataArchitecture", title: "Data Architecture", type: "list" },
  { key: "fhirInteroperability", title: "FHIR Interoperability", type: "list", imageTitle: "FHIR Mapping" },
  { key: "doctorPortalAi", title: "Doctor Portal and AI-Assisted Review", type: "list", imageTitle: "Doctor Portal and AI Workflow" },
  { key: "security", title: "Security, Privacy, and Governance", type: "list" },
  { key: "nonFunctionalRequirements", title: "Non-Functional Requirements", type: "list" },
  { key: "agileDelivery", title: "Agile Delivery Plan", type: "list", imageTitle: "Agile Epic Sequence" },
  { key: "backlog", title: "Initial Product Backlog", type: "list" },
  { key: "acceptanceScenarios", title: "End-to-End Acceptance Scenarios", type: "list" },
  { key: "risks", title: "Key Risks and Mitigations", type: "list" },
  { key: "implementation", title: "Implementation", type: "list" },
  { key: "deployment", title: "Deployment", type: "list" },
  { key: "monitoring", title: "Monitoring and Reliability", type: "list", imageTitle: "Monitoring Evidence" },
  { key: "results", title: "Results", type: "list" },
  { key: "successMeasures", title: "Success Measures", type: "list" },
  { key: "deliverables", title: "Project Deliverables Checklist", type: "list" },
  { key: "immediateNextSteps", title: "Immediate Next Steps", type: "list" },
  { key: "troubleshooting", title: "Troubleshooting Story", type: "text" },
  { key: "lessons", title: "Lessons Learned", type: "list" },
];

const clinicalSectionKeys = [
  "clinicalWorkflow", "participantIdentity", "implementation",
  "security",
];
const clinicalSectionOrder = clinicalSectionKeys.map((key) => sectionOrder.find((section) => section.key === key));

const churchAppUrl = "https://www.gestionparoissiale.org";
const oneCommunityPublicUrl = "https://servicecam.org";
const oneCommunityAdminUrl = "https://admin.servicecam.org";
const linkClass = "font-black !text-blue-600 underline underline-offset-4 decoration-blue-600 hover:!text-blue-800 hover:decoration-blue-800";

function projectSearchText(project) {
  return [
    project.slug,
    project.name,
    project.shortName,
    project.category,
    project.summary,
    ...(Array.isArray(project.focus) ? project.focus : []),
    ...(Array.isArray(project.stack) ? project.stack : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function referencesChurch(project) {
  const text = projectSearchText(project);
  return text.includes("church") || text.includes("parish") || text.includes("paroissiale");
}

function isLocalKubernetesChurchAppProject(project) {
  const text = projectSearchText(project);
  const hasLocalKubernetes =
    text.includes("local kubernetes") ||
    text.includes("local-kubernetes") ||
    text.includes("local k8s") ||
    (text.includes("local") && (text.includes("kubernetes") || text.includes("k8s")));

  return hasLocalKubernetes;
}

function isChurchEksProject(project) {
  const text = projectSearchText(project);
  const hasEks = text.includes("eks") || text.includes("amazon eks") || text.includes("aws eks");

  return referencesChurch(project) && (project.slug === "church-management-kubernetes" || hasEks);
}

function isAnyChurchKubernetesProject(project) {
  const text = projectSearchText(project);
  return (
    isLocalKubernetesChurchAppProject(project) ||
    isChurchEksProject(project) ||
    (referencesChurch(project) && (text.includes("kubernetes") || text.includes("k8s") || text.includes("gitops")))
  );
}

function renderPlainTextWithUrls(text, keyPrefix) {
  return String(text)
    .split(/(https?:\/\/[^\s)]+)/g)
    .map((part, index) =>
      part.startsWith("http") ? (
        <a key={`${keyPrefix}-url-${index}`} href={part} target="_blank" rel="noreferrer" className={linkClass}>
          {part}
        </a>
      ) : (
        part
      )
    );
}

function LinkedText({ text }) {
  const source = String(text);
  const markdownLinkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const output = [];
  let lastIndex = 0;
  let match;

  while ((match = markdownLinkPattern.exec(source)) !== null) {
    const [fullMatch, label, url] = match;
    const matchIndex = match.index;

    if (matchIndex > lastIndex) {
      output.push(...renderPlainTextWithUrls(source.slice(lastIndex, matchIndex), `text-${lastIndex}`));
    }

    output.push(
      <a key={`${url}-${matchIndex}`} href={url} target="_blank" rel="noreferrer" className={linkClass}>
        {label}
      </a>
    );

    lastIndex = matchIndex + fullMatch.length;
  }

  if (lastIndex < source.length) {
    output.push(...renderPlainTextWithUrls(source.slice(lastIndex), `text-${lastIndex}`));
  }

  return output;
}

function normalizeTextForProject(project, text) {
  const source = String(text);

  if (project.slug !== "one-community-docker-compose") {
    return source;
  }

  return source
    .replaceAll("https://www.cameroonskills.org", oneCommunityPublicUrl)
    .replaceAll("https://admin.cameroonskills.org", oneCommunityAdminUrl);
}

function ProjectImage({ image, fallbackTitle, compact = false }) {
  const [isLoaded, setIsLoaded] = useState(false);

  if (!image?.src) return null;

  const isFull = image.layout === "full";
  const isPhone = image.layout === "phone";
  const figureClass = compact
    ? "mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50"
    : isFull
      ? "mx-auto mt-6 w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-50"
      : "mx-auto mt-6 max-w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 sm:max-w-[70%]";
  const imgClass = isPhone ? "mx-auto max-h-[560px] w-auto max-w-full object-contain" : "w-full object-contain";

  return (
    <figure className={figureClass}>
      <div className="bg-slate-100">
        <img
          src={`${import.meta.env.BASE_URL}${image.src.replace(/^\//, "")}`}
          alt={image.title || fallbackTitle}
          loading={image.priority ? "eager" : "lazy"}
          decoding={image.priority ? "sync" : "async"}
          fetchPriority={image.priority ? "high" : "auto"}
          onLoad={() => setIsLoaded(true)}
          className={`${imgClass} transition-opacity duration-300 ${isLoaded ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      <figcaption className="border-t border-slate-200 bg-white px-5 py-4">
        <p className="text-sm font-black text-slate-900">{image.title || fallbackTitle}</p>
        {image.description && <p className="mt-1 text-sm leading-6 text-slate-600">{image.description}</p>}
      </figcaption>
    </figure>
  );
}

function SectionImages({ images, fallbackTitle }) {
  const imageList = (Array.isArray(images) ? images : images ? [images] : []).filter(
    (image) => image.src && /diagram|architecture|infrastructure|clinical-workflow|end-to-end-data-flow|fhir-mapping|doctor-ai-workflow|agile-epic-sequence/.test(image.src.split("/").at(-1))
  );

  if (!imageList.length) return null;

  const fullWidthImages = imageList.filter((image) => image.layout === "full");
  const groupedImages = imageList.filter((image) => image.layout !== "full");

  return (
    <>
      {fullWidthImages.map((image) => (
        <ProjectImage key={image.src} image={image} fallbackTitle={fallbackTitle} />
      ))}

      {groupedImages.length > 1 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {groupedImages.map((image) => (
            <ProjectImage key={image.src} image={image} fallbackTitle={fallbackTitle} compact />
          ))}
        </div>
      )}

      {groupedImages.length === 1 && <ProjectImage image={groupedImages[0]} fallbackTitle={fallbackTitle} />}
    </>
  );
}

function SectionDetailList({ title, items }) {
  if (!title || !items?.length) return null;

  return (
    <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5">
      <h3 className="text-lg font-black text-slate-950">{title}</h3>
      <ul className="mt-4 grid gap-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-6 text-slate-700">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sky-700" />
            <span><LinkedText text={item} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ArchitectureStack({ project, sectionKey }) {
  if (sectionKey !== "architecture" || isAnyChurchKubernetesProject(project) || !project.stack?.length) {
    return null;
  }

  return (
    <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/70 p-5">
      <p className="text-xs font-black uppercase tracking-[0.25em] text-sky-700">Technology Stack</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {project.stack.map((item) => (
          <span key={item} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function ProblemAndSolution({ project }) {
  return (
    <section aria-label="Clinical problem and proposed solution" className="grid divide-y divide-slate-200 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/70 md:grid-cols-2 md:divide-x md:divide-y-0">
      <div id="problem" className="scroll-mt-28 p-7 sm:p-9">
        <h2 className="font-sans text-xl font-bold tracking-tight text-slate-950">Clinical problem</h2>
        <p className="mt-4 text-base leading-8 text-slate-700"><LinkedText text={project.problem} /></p>
      </div>
      <div id="solution" className="scroll-mt-28 p-7 sm:p-9">
        <h2 className="font-sans text-xl font-bold tracking-tight text-slate-950">Proposed solution</h2>
        <p className="mt-4 text-base leading-8 text-slate-700"><LinkedText text={project.solution} /></p>
      </div>
    </section>
  );
}

function CaseStudySection({ project, section }) {
  const content = project[section.key];
  const images = project.sectionImages?.[section.key];
  const detailTitle = project[`${section.key}DetailsTitle`];
  const detailItems = project[`${section.key}Details`];
  const diagram = project.diagrams?.[section.key];
  const showWorkflowCards = Boolean(diagram && section.key === "clinicalWorkflow");
  const diagramHeadings = { clinicalWorkflow: "Clinical workflow design", implementation: "Implementation and FHIR exchange" };
  const sectionTitle = (diagram && diagramHeadings[section.key]) || (section.key === "architecture" && isAnyChurchKubernetesProject(project) ? "Application Architecture" : section.title);

  if (!content && !images && !detailItems?.length) return null;

  return (
    <section id={section.key} className="scroll-mt-28 rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/70 sm:p-9">
      <div className="flex items-center gap-4">
        <h2 className={project.headline ? "font-sans text-xl font-bold tracking-tight text-slate-950" : "text-2xl font-black text-slate-950"}>{sectionTitle}</h2>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {diagram && (
        <figure className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50" tabIndex={0} aria-label={sectionTitle + " diagram"}>
          <img src={import.meta.env.BASE_URL + diagram.file} alt={diagram.description} className="w-full min-w-[620px]" />
        </figure>
      )}

      {section.type === "text" && content && <p className="mt-5 text-base leading-8 text-slate-700"><LinkedText text={normalizeTextForProject(project, content)} /></p>}
      <SectionDetailList title={detailTitle} items={detailItems} />

      {section.type === "list" && Array.isArray(content) && (
        <ul className={`mt-5 grid gap-3 ${showWorkflowCards ? "md:grid-cols-2" : ""}`}>
          {content.map((item) => {
            const rawItemText = typeof item === "string" ? item : item.text;
            const itemText = normalizeTextForProject(project, rawItemText);
            const itemImages = typeof item === "string" ? null : item.images;

            return (
              <li key={itemText} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700">
                <div className="flex gap-3">
                  {!showWorkflowCards && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sky-700" />}
                  <span><LinkedText text={itemText} /></span>
                </div>
                <SectionImages images={itemImages} fallbackTitle={section.imageTitle || section.title} />
              </li>
            );
          })}
        </ul>
      )}

      {showWorkflowCards && (
        <Link to="/projects/health-screening-application-planning" className={`mt-5 inline-block ${linkClass}`}>
          See detailed design plan
        </Link>
      )}

      <ArchitectureStack project={project} sectionKey={section.key} />
      <SectionImages images={images} fallbackTitle={section.imageTitle || section.title} />
    </section>
  );
}

function ProjectLinksSection({ showChurchAppDemo, showOneCommunityCredentials, projectLinks, clinicalTypography = false }) {
  if (!projectLinks.length) return null;

  return (
    <section className="mt-8 rounded-[2rem] border border-slate-200 bg-slate-50 p-7 shadow-xl shadow-slate-200/70 sm:p-9">
      <h2 className={clinicalTypography ? "font-sans text-xl font-bold tracking-tight text-slate-950" : "text-2xl font-black text-slate-950"}>Project Links</h2>
      {showChurchAppDemo && (
        <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-600">
          Live software demo for this Local Kubernetes church app project: the Church Management application currently runs on Docker Swarm on OVHcloud and is included here to demonstrate software development skills.
        </p>
      )}
      {showOneCommunityCredentials && (
        <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-600">
          One Community production platform links have moved to servicecam.org and admin.servicecam.org.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {projectLinks.map(({ label, href }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-sky-300 hover:text-sky-700">
            {label}
          </a>
        ))}
      </div>
      {showChurchAppDemo && (
        <div className="mt-5 rounded-2xl border border-sky-200 bg-white p-4 text-sm leading-6 text-slate-700">
          <p className="font-black text-slate-950">Recruiter demo credentials</p>
          <p className="mt-2"><span className="font-bold">Username:</span> recruiter@gmail.com</p>
          <p><span className="font-bold">Password:</span> recruiter2026</p>
        </div>
      )}
      {showOneCommunityCredentials && (
        <div className="mt-5 rounded-2xl border border-sky-200 bg-white p-4 text-sm leading-6 text-slate-700">
          <p className="font-black text-slate-950">Admin portal demo credentials</p>
          <p className="mt-2"><span className="font-bold">Username:</span> recruter@example.test</p>
          <p><span className="font-bold">Password:</span> test123*</p>
        </div>
      )}
    </section>
  );
}

const desktopScreenshots = [
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/desktop-dashboard.png",
    "title": "Dashboard",
    "description": "After sign-in, staff see screening activity for their location, including completed and draft encounters and open referrals. Quick actions lead to participant search, screening, referrals, encounter management, and reports."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/desktop-registration.png",
    "title": "Participant registration before sync",
    "description": "Staff register participants and manage demographic information here. A newly registered participant has a local patient code while the CHS Medical ID is pending. Participant search is available wherever a workflow needs a participant record."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/desktop-medical-id.png",
    "title": "Participant record after sync",
    "description": "The same participant record now shows its centrally assigned CHS Medical ID alongside the original local patient code."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/desktop-guided-screening.png",
    "title": "Step-by-step screening",
    "description": "The guided layout takes staff through vitals, lifestyle, food, over-the-counter medication, and review. Recent blood pressure readings and referral status remain visible during the encounter."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/desktop-flowsheet.png",
    "title": "Screening flowsheet",
    "description": "The flowsheet displays the same encounter in a table. Staff can switch between the flowsheet and the guided layout while recording a screening."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/desktop-sync-center.png",
    "title": "Administration and Sync Center",
    "description": "Administration covers users, screening locations, protocols, backup and restore, and audit. The Sync Center helps enroll a desktop installation with CHS-web and shows pending changes and the last completed batch."
  }
];

const webScreenshots = [
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/web-patient-viewer.png",
    "title": "Clinical Operations Patient Viewer",
    "description": "Staff can search accepted, deduplicated participant records and review screening history. The viewer records the reason for access in the audit log."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/web-provider-lookup.png",
    "title": "Provider participant lookup",
    "description": "During a visit, authorized clinicians can find a participant by CHS Medical ID or by full name and date of birth. The portal audits each lookup and record access."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/web-clinical-history.png",
    "title": "Clinical history and vital trends",
    "description": "Clinicians can choose a date range and review completed screenings, average blood pressure, referrals, and reported medications, alongside vital trends and individual readings."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/web-fhir-patient.png",
    "title": "FHIR R4 Patient preview",
    "description": "The viewer reads published JSON from the private FHIR server. The Patient resource shows how CHS maps participant identity, including the CHS Medical ID."
  },
  {
    "file": "assets/images/projects/chs-offline-desktop-web-fhir/web-fhir-observation.png",
    "title": "FHIR R4 blood pressure Observation",
    "description": "The blood pressure panel shows its LOINC code and references to the Patient and Encounter, so staff can inspect how the screening result was published."
  }
];

function ChsWalkthrough({ id, title, introduction, screenshots, video }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/70 sm:p-9">
      <h2 id={`${id}-heading`} className="text-xl text-slate-950">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{introduction}</p>
      {video && (
        <video controls playsInline preload="metadata" className="mt-6 w-full rounded-2xl bg-slate-950" aria-label="CHS desktop application video walkthrough">
          <source src={import.meta.env.BASE_URL + video} type="video/mp4" />
          <a href={import.meta.env.BASE_URL + video}>Download the CHS desktop walkthrough</a>
        </video>
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {screenshots.map(({ file, title, description }) => {
          const src = import.meta.env.BASE_URL + file;
          return (
            <figure key={file} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <a href={src} target="_blank" rel="noreferrer" aria-label={`Open full-size screenshot: ${title}`} className="block">
                <img src={src} alt={title} loading="lazy" decoding="async" className="aspect-video w-full border-b border-slate-200 bg-slate-100 object-contain" />
              </a>
              <figcaption className="p-4">
                <h3 className="text-base text-slate-950">{title}</h3>
                <p className="mt-2 leading-6 text-slate-700">{description}</p>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

function ProjectDetailPage() {
  const { slug } = useParams();
  const activeSlug = slug || projects[0]?.slug;
  const project = getProjectBySlug(activeSlug);

  if (!slug && projects[0]) {
    return <Navigate to={`/projects/${projects[0].slug}`} replace />;
  }

  if (!project) {
    return (
      <section className="py-20">
        <Container>
          <h1 className="text-4xl font-black text-slate-950">Project not found</h1>
        </Container>
      </section>
    );
  }

  const isOneCommunity = project.slug === "one-community-docker-compose";
  const showChurchAppDemo = isLocalKubernetesChurchAppProject(project);
  const showInProgressNotice = isChurchEksProject(project);
  const heroTitle = isOneCommunity ? "One Community" : (project.headline || project.name);
  const heroSubtitle = isOneCommunity ? "Skill visibility and data platform." : String(project.summary || "").replace(/^In Progress -\s*/, "");
  const heroSubtitleClass = showChurchAppDemo
    ? "mt-4 max-w-4xl text-base font-semibold leading-7 text-sky-800 sm:text-lg"
    : project.headline
      ? "mt-4 max-w-4xl text-[12pt] leading-7 text-slate-700"
      : "mt-4 max-w-4xl text-lg font-bold leading-8 text-sky-800 sm:text-xl";
  const heroTitleClass = showChurchAppDemo
    ? "text-xl font-black tracking-tight text-slate-950 sm:text-2xl lg:text-3xl"
    : project.headline
      ? "font-sans text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
      : "text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl";
  const heroDeployment = isOneCommunity ? "Deployed with Docker Compose." : project.status;
  const liveLink = isOneCommunity ? oneCommunityPublicUrl : null;
  const baseProjectLinks = Object.entries(project.links || {}).map(([label, href]) => {
    if (isOneCommunity && label === "publicSite") {
      return { label, href: oneCommunityPublicUrl };
    }

    if (isOneCommunity && label === "adminPortal") {
      return { label, href: oneCommunityAdminUrl };
    }

    return { label, href };
  });
  const hasChurchAppLink = baseProjectLinks.some(({ href }) => href === churchAppUrl);
  const projectLinks = [
    ...baseProjectLinks,
    ...(showChurchAppDemo && !hasChurchAppLink ? [{ label: "Church App Live Link", href: churchAppUrl }] : []),
  ];

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-slate-50 lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      <div className="grid h-full w-full lg:grid-cols-[320px_minmax(0,1fr)]">
        <ProjectMenu activeSlug={project.slug} />

        <main className="min-w-0 overflow-y-auto py-10 lg:py-12">
          <Container>
            <article className={project.headline ? "[&_p]:text-[12pt] [&_li]:text-[12pt] [&_a]:text-[12pt]" : undefined}>
              <header className={`relative rounded-[2rem] border border-sky-100 bg-gradient-to-r from-sky-50 via-white to-slate-50 p-8 shadow-xl shadow-slate-200/70 sm:p-10 ${liveLink ? "pb-24 sm:pb-24" : ""}`}>
                {project.headline && <p className="mb-3 text-sm font-bold uppercase tracking-wider text-sky-700">{project.name}</p>}
                <h1 className={heroTitleClass}>{heroTitle}</h1>
                {showInProgressNotice && (
                  <p className="mt-4 inline-flex rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-black text-sky-800 shadow-sm">
                    this project is in progress
                  </p>
                )}
                <p className={heroSubtitleClass}>{heroSubtitle}</p>
                {heroDeployment && <p className="mt-3 max-w-4xl text-base font-semibold leading-7 text-slate-700 sm:text-lg">{heroDeployment}</p>}

                {liveLink && (
                  <a
                    href={liveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-8 right-8 rounded-xl bg-sky-700 px-5 py-3 text-sm font-black text-white shadow-lg shadow-sky-200 transition hover:bg-sky-800"
                  >
                    Click: One Community Live!
                  </a>
                )}
              </header>

              {!project.headline && (<ProjectLinksSection showChurchAppDemo={showChurchAppDemo} showOneCommunityCredentials={isOneCommunity} projectLinks={projectLinks} />)}

              <div className="mt-8 grid gap-6">
                {project.headline && <ProblemAndSolution project={project} />}
                {(project.headline ? clinicalSectionOrder : sectionOrder).map((section) => (
                  <CaseStudySection key={section.key} project={project} section={section} />
                ))}
                {project.slug === "chs-offline-desktop-web-fhir" && (
                  <>
                    <ChsWalkthrough
                      id="desktop-walkthrough"
                      title="CHS Desktop Walkthrough"
                      introduction="Screenshots from the desktop application using synthetic data."
                      screenshots={desktopScreenshots}
                      video="assets/images/projects/chs-offline-desktop-web-fhir/chs-desktop-walkthrough.mp4"
                    />
                    <ChsWalkthrough
                      id="web-walkthrough"
                      title="CHS Web Walkthrough"
                      introduction="CHS-web receives screening records from enrolled desktops, assigns a CHS Medical ID to each newly accepted participant record, and returns the ID to the desktop. Clinical Operations manages desktop enrollments, clinician and facility registration, and provider access. The screenshots below use synthetic data."
                      screenshots={webScreenshots}
                    />
                  </>
                )}
              </div>
              {project.headline && (<ProjectLinksSection clinicalTypography showChurchAppDemo={showChurchAppDemo} showOneCommunityCredentials={isOneCommunity} projectLinks={projectLinks} />)}
            </article>
          </Container>
        </main>
      </div>
    </section>
  );
}

export default ProjectDetailPage;
