import React from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { LegalPage } from '../components/layout/LegalPage';

export const PrivacyPage: React.FC = () => {
  usePageTitle('Privacy Policy');
  return (
    <LegalPage
      title="Privacy Policy"
      updated="19 August 2026"
      intro={
        <>
          BirthdayMessaging ("we", "us", "our") is committed to protecting your
          personal data. This policy explains how we collect, use, and safeguard
          information through the BM TeamHub platform, in line with the UK
          General Data Protection Regulation (UK GDPR) and the Data Protection
          Act 2018.
        </>
      }
      sections={[
        {
          heading: '1. Who we are and how to contact us',
          body: (
            <>
              <p>
                BirthdayMessaging is the data controller responsible for the
                personal information described in this policy. If you have any
                questions about how your data is handled, contact our data
                protection point of contact at{' '}
                <a
                  href="mailto:support@birthdaymessaging.com"
                  className="text-[#ea580c] hover:underline"
                >
                  support@birthdaymessaging.com
                </a>
                .
              </p>
              <p>
                You also have the right to raise a concern with the Information
                Commissioner's Office (ICO) at ico.org.uk, the independent UK
                supervisory authority for data protection.
              </p>
            </>
          ),
        },
        {
          heading: '2. What information we collect',
          body: (
            <>
              <p>We collect and hold the following categories of personal data:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  <strong>Profile information</strong> — name, photograph,
                  team, group, role, biography, category, and public profile
                  links (for example a LinkedIn URL), which are published within
                  the BM TeamHub platform.
                </li>
                <li>
                  <strong>Administrative information</strong> — email address and
                  credentials for authorised administrators who manage the
                  platform.
                </li>
                <li>
                  <strong>Technical information</strong> — IP address and basic
                  usage logs collected automatically when the website is
                  accessed, used for security and abuse prevention.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: '3. How we use your information',
          body: (
            <>
              <p>We use personal information for the following lawful bases:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  To operate and display the BM TeamHub platform, in our
                  legitimate interest of running an accurate organisational
                  platform.
                </li>
                <li>
                  To secure and administer the platform, including access control
                  for administrators (legitimate interest and performance of a
                  contract).
                </li>
                <li>
                  To comply with legal obligations, such as responding to valid
                  law enforcement or ICO requests.
                </li>
              </ul>
              <p>
                We do not sell personal data and do not use profile information
                for advertising or marketing purposes.
              </p>
            </>
          ),
        },
        {
          heading: '4. Where we store data and international transfers',
          body: (
            <>
              <p>
                Data is stored on servers managed by BirthdayMessaging. Where
                data is transferred outside the UK, we rely on adequacy decisions
                or appropriate safeguards, such as the UK International Data
                Transfer Agreement, so that your data receives equivalent
                protection.
              </p>
            </>
          ),
        },
        {
          heading: '5. How long we keep data',
          body: (
            <>
              <p>
                Profile information is retained for as long as an individual
                remains a member, partner, associate, or founder of
                BirthdayMessaging, and thereafter for a reasonable period to
                support archival or alumni purposes. Administrative records are
                retained in line with internal retention schedules and deleted
                when no longer required.
              </p>
            </>
          ),
        },
        {
          heading: '6. Your rights under UK GDPR',
          body: (
            <>
              <p>You have the following rights in respect of your personal data:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>The right to access a copy of your data.</li>
                <li>The right to rectification of inaccurate data.</li>
                <li>The right to erasure ("the right to be forgotten").</li>
                <li>The right to restrict or object to processing.</li>
                <li>The right to data portability.</li>
              </ul>
              <p>
                To exercise any of these rights, contact us at{' '}
                <a
                  href="mailto:support@birthdaymessaging.com"
                  className="text-[#ea580c] hover:underline"
                >
                  support@birthdaymessaging.com
                </a>
                . We will respond within one month. If you are unhappy with our
                response, you may lodge a complaint with the ICO.
              </p>
            </>
          ),
        },
        {
          heading: '7. Cookies and similar technologies',
          body: (
            <>
              <p>
                The BM TeamHub website uses only strictly necessary cookies and
                local storage required for core functionality, such as
                maintaining your session as an administrator. We do not use
                advertising or third-party tracking cookies. Where required, we
                will seek your consent before setting non-essential cookies.
              </p>
            </>
          ),
        },
        {
          heading: '8. Changes to this policy',
          body: (
            <>
              <p>
                We may update this policy from time to time. Material changes
                will be reflected by the "Last updated" date at the top of this
                page. Continued use of the platform after changes take effect
                constitutes acceptance of the updated policy.
              </p>
            </>
          ),
        },
      ]}
    />
  );
};