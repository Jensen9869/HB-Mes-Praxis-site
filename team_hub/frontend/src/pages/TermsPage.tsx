import React from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { LegalPage } from '../components/layout/LegalPage';

export const TermsPage: React.FC = () => {
  usePageTitle('Terms');
  return (
    <LegalPage
      title="Terms &amp; Conditions"
      updated="19 August 2026"
      intro={
        <>
          These terms govern your use of the BM TeamHub website operated by
          BirthdayMessaging ("we", "us", "our"). By accessing or using the
          platform, you agree to these terms. They are governed by the law of
          England and Wales.
        </>
      }
      sections={[
        {
          heading: '1. About this website',
          body: (
            <>
              <p>
                BM TeamHub is an internal organisational platform provided to
                members, partners, associates, alumni, and founders of
                BirthdayMessaging. It displays profiles, teams, groups, and
                organisational information to support collaboration.
              </p>
            </>
          ),
        },
        {
          heading: '2. Using the website',
          body: (
            <>
              <p>You agree to use the website lawfully and not to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Misuse, disrupt, or attempt to gain unauthorised access to any part of the platform, its systems, or data.</li>
                <li>Upload or transmit malicious code, viruses, or any content that is unlawful, defamatory, or infringes the rights of others.</li>
                <li>Use automated tools to scrape, harvest, or copy platform content beyond reasonable use.</li>
                <li>Attempt to impersonate another person or to bypass security or access controls.</li>
              </ul>
            </>
          ),
        },
        {
          heading: '3. Accounts and administrator access',
          body: (
            <>
              <p>
                Administrator accounts are issued by us and remain our property.
                You are responsible for all activity performed under your
                account and must keep your login details confidential. We may
                suspend or terminate access where these terms are breached or
                where we reasonably suspect a security risk.
              </p>
            </>
          ),
        },
        {
          heading: '4. Content, accuracy, and intellectual property',
          body: (
            <>
              <p>
                Platform content is provided for internal organisational use and
                is believed accurate at the time of publication, but we do not
                warrant its completeness or ongoing accuracy. Individuals should
                notify us of any inaccuracies.
              </p>
              <p>
                All trademarks, branding, and platform materials are the property
                of BirthdayMessaging. Nothing in these terms grants you any
                rights in our intellectual property, and you may not reproduce
                or reuse platform content for external purposes without our
                prior written consent.
              </p>
            </>
          ),
        },
        {
          heading: '5. Availability and liability',
          body: (
            <>
              <p>
                We aim to keep the platform available and secure but do not
                guarantee uninterrupted availability. To the maximum extent
                permitted by law, we exclude liability for indirect or
                consequential loss and for loss arising from events outside our
                reasonable control. Nothing in these terms limits our liability
                for death or personal injury caused by negligence, fraud, or any
                other liability that cannot be limited under English law.
              </p>
            </>
          ),
        },
        {
          heading: '6. Third-party links',
          body: (
            <>
              <p>
                The platform may contain links to external websites (for example
                LinkedIn). We are not responsible for the content, privacy
                practices, or availability of such sites, and linking does not
                imply endorsement.
              </p>
            </>
          ),
        },
        {
          heading: '7. Your legal rights',
          body: (
            <>
              <p>
                Nothing in these terms affects your statutory rights as a
                consumer under the Consumer Rights Act 2015 or any other
                applicable consumer protection legislation. If any provision of
                these terms is found to be invalid, the remaining provisions
                remain in full force and effect.
              </p>
            </>
          ),
        },
        {
          heading: '8. Governing law and changes',
          body: (
            <>
              <p>
                These terms are governed by and construed in accordance with the
                laws of England and Wales, and the courts of England and Wales
                have exclusive jurisdiction over any disputes. We may update
                these terms from time to time; the "Last updated" date at the
                top of this page reflects the current version.
              </p>
            </>
          ),
        },
      ]}
    />
  );
};