import { Link } from "react-router-dom";
import Container from "../components/common/Container";
import { profile } from "../data/profile";

const emailAddress = "mbimunyui87@yahoo.com";
const contactMethods = [
  { label: "Email", value: emailAddress, href: `mailto:${emailAddress}` },
  { label: "Phone", value: "405-551-1960", href: "tel:+14055511960" },
  { label: "GitHub", value: "@emmauopeople", href: profile.links.github },
];

function ContactPage() {
  return (
    <section className="py-14 sm:py-20">
      <Container className="max-w-4xl">
        <header className="max-w-2xl">
          <h1 className="text-4xl text-slate-950 sm:text-5xl">Contact</h1>
          <p className="mt-4 text-xl font-semibold text-slate-900">
            {profile.name}, {profile.credentials}
          </p>
          <p className="mt-1 text-sm text-slate-600">{profile.location}</p>
          <p className="mt-5 text-base leading-7 text-slate-700">
            For clinical informatics roles, internships, volunteer opportunities, or questions
            about my projects, the best way to reach me is by email.
          </p>
        </header>

        <dl className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {contactMethods.map(({ label, value, href }) => (
            <div key={label} className="grid gap-1 px-5 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:px-6">
              <dt className="font-semibold text-slate-900">{label}</dt>
              <dd className="min-w-0">
                <a href={href} className="break-words font-medium text-sky-700 underline underline-offset-4 hover:text-sky-900">
                  {value}
                </a>
              </dd>
            </div>
          ))}
        </dl>

        <Link to="/projects" className="mt-6 inline-block font-semibold text-sky-700 underline underline-offset-4 hover:text-sky-900">
          View projects
        </Link>
      </Container>
    </section>
  );
}

export default ContactPage;
