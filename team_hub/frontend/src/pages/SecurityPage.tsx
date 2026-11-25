import React from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { LegalPage } from '../components/layout/LegalPage';

export const SecurityPage: React.FC = () => {
  usePageTitle('Security');
  return (
    <LegalPage
      title="Security"
      updated="19 August 2026"
      intro={
        <>
          Protecting the BM TeamHub platform and the data it holds is a core
          priority for BirthdayMessaging. This page describes the technical and
          organisational security measures we have in place, how to report a
          vulnerability, and our obligations under the UK Network and Information
          Systems Regulations 2018 and related legislation.
        </>
      }
      sections={[
        {
          heading: '1. Our security approach',
          body: (
            <>
              <p>
                We design and operate BM TeamHub with security in depth. Our
                controls follow recognised industry standards and good practice
                guidance published by the National Cyber Security Centre (NCSC),
                including the NCSC's cyber essentials principles.
              </p>
            </>
          ),
        },
        {
          heading: '2. Protecting the database and application layer',
          body: (
            <>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  <strong>Input validation</strong> — every field accepted by the
                  API is validated and constrained server-side before it is
                  stored, and unexpected fields are rejected.
                </li>
                <li>
                  <strong>SQL injection protection</strong> — all database access
                  uses parameterised queries through an object-relational mapper;
                  raw user input is never concatenated into SQL.
                </li>
                <li>
                  <strong>Cross-site scripting (XSS) protection</strong> — all
                  user-provided content is escaped when rendered in the browser,
                  and security headers (such as Content-Type options, framing
                  protections, and referrer policies) are applied.
                </li>
                <li>
                  <strong>Authentication &amp; authorisation</strong> —
                  administrative access requires a verified identity and is
                  restricted to authorised administrators. API access is
                  protected by keys where applicable.
                </li>
                <li>
                  <strong>Rate limiting</strong> — request limits prevent abuse,
                  credential stuffing, and denial-of-service against the API.
                </li>
                <li>
                  <strong>File upload controls</strong> — uploads are restricted
                  to permitted image types and sizes, and stored under unique,
                  unpredictable names.
                </li>
                <li>
                  <strong>Webhook verification</strong> — inbound webhooks are
                  authenticated using signed payloads with constant-time
                  signature comparison.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: '3. Infrastructure and data security',
          body: (
            <>
              <p>
                Data is stored in a protected database environment, accessible
                only to authorised systems and administrators. Communication is
                encrypted in transit using TLS. Access to production systems is
                limited, logged, and reviewed. We apply security updates in line
                with our patching policy.
              </p>
            </>
          ),
        },
        {
          heading: '4. Security incidents and reporting',
          body: (
            <>
              <p>
                We maintain an incident response plan and will notify the ICO and
                affected individuals without undue delay where a personal data
                breach creates a risk to their rights and freedoms, in accordance
                with the UK GDPR (72-hour reporting requirement) and the NIS
                Regulations 2018.
              </p>
            </>
          ),
        },
        {
          heading: '5. Reporting a vulnerability',
          body: (
            <>
              <p>
                If you believe you have found a security vulnerability in the BM
                TeamHub platform, please report it confidentially to{' '}
                <a
                  href="mailto:support@birthdaymessaging.com"
                  className="text-[#ea580c] hover:underline"
                >
                  support@birthdaymessaging.com
                </a>
                .
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Provide a description of the issue and steps to reproduce it.</li>
                <li>Do not exploit the vulnerability beyond what is needed to demonstrate it.</li>
                <li>Do not access, modify, or delete data belonging to others.</li>
              </ul>
              <p>
                We aim to acknowledge reports promptly and to keep you informed of
                remediation. We will not take legal action against researchers
                acting in good faith and in accordance with this policy.
              </p>
            </>
          ),
        },
        {
          heading: '6. Your responsibilities',
          body: (
            <>
              <p>
                Users and administrators are responsible for keeping their
                credentials confidential, using strong and unique passwords, and
                reporting any suspected unauthorised access to us immediately.
              </p>
            </>
          ),
        },
      ]}
    />
  );
};