import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { getPublicData, readDb } from "@/lib/db";
import { ContactForm } from "@/components/forms/ContactForm";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const db = await readDb();
  const { settings } = getPublicData(db);

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
          Contact &amp; Location
        </span>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-navy-900">
          Reach Our Desk &amp; Find Directions.
        </h1>
        <p className="text-base text-slate-600">
          All hospital contact details are configurable inside the Admin Dashboard.
        </p>
      </div>

      {/* Emergency notice */}
      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-rose-900">
        <p className="flex items-center gap-2 font-medium">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
          For medical emergencies, call <strong>{settings.emergencyPhone} / 112</strong>{" "}
          directly rather than submitting an online message.
        </p>
        <a
          href={`tel:${settings.emergencyPhone}`}
          className="rounded-full bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold"
        >
          Call {settings.emergencyPhone}
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display font-bold text-navy-900 text-sm">Address</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {settings.address}, {settings.cityState}
                </p>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 mt-1 hover:underline"
                >
                  Google Maps Directions <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-cyan-600 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display font-bold text-navy-900 text-sm">Phone</h2>
                <a
                  href={`tel:${settings.primaryPhone.replace(/\s/g, "")}`}
                  className="text-sm text-slate-700 hover:text-teal-700 font-medium"
                >
                  {settings.primaryPhone}
                </a>
              </div>
            </div>
            {settings.email && (
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-electric-500 mt-0.5 shrink-0" />
                <div>
                  <h2 className="font-display font-bold text-navy-900 text-sm">Email</h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm text-slate-700 hover:text-teal-700 break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-violet-500 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-display font-bold text-navy-900 text-sm">Opening Hours</h2>
                <p className="text-sm text-slate-600">{settings.openingHours}</p>
              </div>
            </div>
            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                "Hello Xalveriq, I have an enquiry regarding the Clinic & Hospital website."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Map Embed */}
          <div className="rounded-3xl overflow-hidden border border-slate-200 bg-medical-grey shadow-sm h-64">
            <iframe
              title="Maharashtra hospital campus map"
              src={settings.mapsEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
