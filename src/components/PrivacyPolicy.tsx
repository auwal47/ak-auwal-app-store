import { CONTACT_EMAIL } from '../types';

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800">
      <header className="bg-[#0F172A] border-b border-amber-500/30 px-5 py-7">
        <div className="max-w-4xl mx-auto">
          <p className="text-amber-400 font-bold tracking-widest text-sm">
            AK AUWAL
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            Privacy Policy
          </h1>
          <p className="text-slate-400 mt-2">AK Intruder Alert</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-10">
        <p className="text-sm text-slate-500 mb-8">
          Effective date: December 21, 2026
        </p>

        <div className="space-y-8 leading-7">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">1. Introduction</h2>
            <p>
              This Privacy Policy explains how AK Intruder Alert, developed
              by Ak Auwal, handles information and permissions when you use
              the application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">2. Camera and recordings</h2>
            <p>
              The app uses camera access for its intruder-alert recording
              feature. Recordings are stored locally on your device in the
              app's private storage. The app does not provide a feature for
              uploading these recordings to the developer's server.
            </p>
            <p className="mt-3">
              You can manage or delete recordings using the app's available
              recording controls. Uninstalling the app may remove locally
              stored recordings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">3. App permissions</h2>
            <p>The app may request the following permissions for its features:</p>
            <ul className="list-disc pl-6 mt-3 space-y-2">
              <li><strong>Camera:</strong> to capture intruder-alert recordings.</li>
              <li><strong>Usage Access:</strong> to identify when protected apps are being opened.</li>
              <li><strong>Display over other apps:</strong> to show the app-lock screen.</li>
              <li><strong>Foreground service:</strong> to keep the app-locking feature running.</li>
              <li><strong>Boot completed:</strong> to restore protection after a device restart when enabled.</li>
              <li><strong>Internet:</strong> to support advertising services.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">4. Advertising</h2>
            <p>
              AK Intruder Alert uses Google AdMob to display advertisements.
              Google and its advertising partners may process information
              such as device identifiers, IP address, app information,
              diagnostics and advertising interactions, subject to Google's
              policies and the applicable settings and consent requirements.
            </p>
            <p className="mt-3">
              Learn more in the{' '}
              <a
                className="text-blue-700 underline"
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Privacy Policy
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">5. Storage and security</h2>
            <p>
              App-lock settings and recordings are designed to be stored
              locally on your device. Please keep your device secure and
              understand that no storage or security method can guarantee
              absolute protection.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">6. Sharing of information</h2>
            <p>
              The developer does not sell your personal information.
              Advertising providers may process information as described
              in their own privacy policies. The app does not include a
              developer-operated cloud feature for uploading your recordings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">7. Children's privacy</h2>
            <p>
              AK Intruder Alert is not designed specifically for children.
              If you believe a child has provided personal information
              through a service associated with this app, please contact
              the developer.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">8. Changes to this policy</h2>
            <p>
              This policy may be updated when app features, advertising
              services or legal requirements change. The effective date
              above will be revised when the policy is updated.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-3">9. Contact</h2>
            <p>
              For questions about this Privacy Policy, contact the developer:
            </p>
            <p className="mt-3">
              Developer: Ak Auwal
            </p>
            <p>
              Email:{' '}
              <a className="text-blue-700 underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>
            <p>
              Website:{' '}
              <a
                className="text-blue-700 underline"
                href="https://ak-auwal-app-store.onrender.com"
              >
                AK AUWAL APP STORE
              </a>
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200">
          <a
            href="/"
            className="inline-flex items-center rounded-xl bg-[#0F172A] px-5 py-3 text-white font-semibold hover:bg-slate-700"
          >
            Back to AK AUWAL APP STORE
          </a>
        </div>
      </main>

      <footer className="bg-[#0F172A] text-slate-400 text-center text-sm py-6">
        © {new Date().getFullYear()} AK AUWAL. All rights reserved.
      </footer>
    </div>
  );
}
