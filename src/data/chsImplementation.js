export const chsImplementation = {
  "slug": "chs-offline-desktop-web-fhir",
  "name": "Community Health Screening (CHS)",
  "shortName": "Community Health Screening (CHS)",
  "headline": "Clinical Informatics Platform for Community-Based Early Hypertension Identification",
  "category": "Clinical Informatics Case Study",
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
  "solution": "Community health workers can screen participants at churches, weekly meeting houses, local pharmacies, and market-day screening stations. They can register participants, record readings, and review available history offline. Once records sync, authorized clinicians can review screening history and the findings that prompted a referral.",
  "clinicalWorkflow": [
    "Each visit adds a screening encounter to the participant’s timeline. The encounter links the readings to their date and site. A referral links back to the encounter and records the reason, urgency, and follow-up status.",
    "The CHS screening protocol uses repeat measurements to distinguish routine and urgent referrals. Its design calls for routine referral after readings above 140/90 mmHg at three consecutive weekly screenings and urgent referral after two readings above 180/100 mmHg taken ten minutes apart."
  ],
  "participantIdentity": [
    "On the first accepted sync for a new participant, the central platform assigns a unique CHS Medical ID and returns it to the desktop. The desktop saves the ID with the sync acknowledgement. The same ID can be used to find the participant’s record in both applications.",
    "Authorized web users can also look up participants by name and recorded date of birth. Potential duplicate records go to identity review. Patient-sharing permissions still govern access to the matching record."
  ],
  "diagrams": {
    "clinicalWorkflow": [
      "Find or register participant",
      "Record blood pressure at a screening encounter",
      "Assess current and prior readings",
      "Record the next action and create a referral if indicated",
      "Track follow-up in the participant timeline"
    ],
    "participantIdentity": [
      "Save the new participant and pending sync on the desktop",
      "Send the record to the central API when connected",
      "Resolve identity and assign a CHS Medical ID for a new participant",
      "Return the ID in the sync acknowledgement",
      "Save the ID for desktop and web lookup"
    ],
    "implementation": [
      "Capture screening data offline in SQLite",
      "Validate and store accepted records in PostgreSQL",
      "Make the longitudinal record available to authorized portal users",
      "Publish mapped resources separately through a worker to private HAPI FHIR R4"
    ]
  },
  "implementation": [
    "SQLite stores encounters and queues pending work. The authenticated sync API validates incoming records and preserves per-record outcomes so retrying an upload can recover the prior acknowledgement without duplicating accepted work.",
    "PostgreSQL is the operational record for the web portal. A background worker publishes the exchange representation separately, so FHIR unavailability does not interrupt acceptance of screening data.",
    "The FHIR mapping represents participant identity as Patient, screening visits as Encounter, blood pressure as Observation, and referrals as ServiceRequest and Task. The private R4 server gives CHS a foundation for future exchange with other FHIR systems."
  ],
  "fhirInteroperability": [
    "CHS publishes an HL7 FHIR R4 representation of the participant record. Patient identifies the participant, Encounter identifies the screening visit, and Observation stores the blood pressure readings associated with that visit.",
    "ServiceRequest and Task represent referrals and associated follow-up work. Provenance records where the screening data came from. The private FHIR server provides a foundation for exchange with other FHIR-compatible systems."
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
