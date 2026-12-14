export const chsImplementation = {
  "slug": "chs-offline-desktop-web-fhir",
  "name": "Community Health Screening (CHS)",
  "shortName": "Community Health Screening (CHS)",
  "headline": "Clinical Informatics Platform for Community-Based Early Hypertension Identification",
  "category": "Clinical Informatics, system design",
  "stack": [
    "Electron",
    "React",
    "TypeScript",
    "SQLite",
    "Fastify",
    "PostgreSQL",
    "Docker Compose",
    "Keycloak",
    "Cloudflare Tunnel",
    "HAPI FHIR R4",
    "GitHub Actions"
  ],
  "focus": [
    "Offline capture",
    "Replay-safe synchronization",
    "Private infrastructure",
    "Scoped authorization",
    "FHIR publication",
    "Release verification"
  ],
  "summary": "I designed and developed an offline-first healthcare platform to help community health workers identify people with elevated blood pressure early. CHS connects community screening, automated referrals, patient identity management, longitudinal records, and HL7 FHIR R4 interoperability.",
  "problem": "High blood pressure can go undetected for years because people often feel well. In communities like Babungo, Cameroon, people who rarely visit a clinic may miss opportunities for early screening. Even when someone gets their blood pressure checked in the community, a reading from one visit may be hard to connect to readings from later visits. If the person is referred, the clinician may have little screening history to review. The challenge is to make screening accessible where people already gather and carry the record forward from the first reading through referral and clinical follow-up.",
  "solution": "To make early screening possible outside the clinic and preserve the history behind each referral, I designed Community Health Screening (CHS), an offline-first system that connects community screening to clinical follow-up. The desktop application captures participant records and blood pressure readings in the community, then synchronizes them with a central web platform when connectivity is available. The platform brings readings from multiple visits into one record that authorized clinicians can review during follow-up.",
  "clinicalWorkflow": [
    "Each visit adds a screening encounter to the participant’s timeline. The encounter links the readings to their date and site. A referral links back to the encounter and records the reason, urgency, and follow-up status.",
    "The CHS screening protocol uses repeat measurements to distinguish routine and urgent referrals. Its design calls for routine referral after readings above 140/90 mmHg at three consecutive weekly screenings and urgent referral after two readings above 180/100 mmHg taken ten minutes apart."
  ],
  "participantIdentity": [
    "On the first accepted sync for a new participant, the central platform assigns a unique CHS Medical ID and returns it to the desktop. The desktop saves the ID with the sync acknowledgement. The same ID can be used to find the participant’s record in both applications.",
    "Authorized web users can also look up participants by name and recorded date of birth. Potential duplicate records go to identity review. Patient-sharing permissions still govern access to the matching record."
  ],
  "diagrams": {
    "clinicalWorkflow": {
      "file": "assets/images/projects/chs-offline-desktop-web-fhir/clinical-workflow-design.svg",
      "description": "Screeners find or register a participant, record blood pressure, review current and prior readings, and record the next action. The encounter goes to the timeline. When indicated, a routine or urgent referral and its follow-up or closure also go to the timeline."
    },
    "participantIdentity": {
      "file": "assets/images/projects/chs-offline-desktop-web-fhir/medical-id-sequence.svg",
      "description": "The desktop saves a local record, then sends it to the central API. PostgreSQL resolves identity and returns an existing or newly assigned ID. The API returns the ID with the acknowledgement, and the desktop saves it."
    },
    "implementation": {
      "file": "assets/images/projects/chs-offline-desktop-web-fhir/implementation-fhir-exchange.svg",
      "description": "The desktop uploads to the central API, which stores accepted records in PostgreSQL and retrieves authorized history for the web portal. PostgreSQL queues accepted changes for a worker that publishes mapped resources to private HAPI FHIR R4."
    }
  },
  "implementation": [
    "SQLite stores encounters and queues pending work. The authenticated sync API validates incoming records and preserves per-record outcomes so retrying an upload can recover the prior acknowledgement without duplicating accepted work.",
    "PostgreSQL is the operational record for the web portal. A background worker publishes the exchange representation separately, so FHIR unavailability does not interrupt acceptance of screening data.",
    "The FHIR mapping represents participant identity as Patient, screening visits as Encounter, blood pressure as Observation, and referrals as ServiceRequest and Task. The private R4 server gives CHS a foundation for future exchange with other FHIR systems.",
    "CHS includes source and attribution as Provenance. External exchange with another organization’s system is a future integration use case."
  ],
  "security": [
    "Portal access is limited by role, organization, and patient-sharing permissions. The CHS Medical ID helps users locate a participant record within their authorized scope.",
    "Screening records retain their source and history so authorized users can trace a reading back to the encounter that produced it."
  ],
  "links": {
    "Desktop source": "https://github.com/emmauopeople/health-screening-desktop/tree/fe4e6c7cf8096c0b574673bc86b8a0f30b67c350",
    "Web source": "https://github.com/emmauopeople/CHS-web/tree/547374409d1cbd9e7fa745a55d1ae93668c39e6b",
    "CHS web portal (sign-in required)": "https://chsweb.servicecam.org"
  }
};
