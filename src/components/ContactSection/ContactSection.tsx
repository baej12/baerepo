import React from 'react';
import { Profile } from '../../types/content';
import { openResume, warmResumeCaptcha } from '../../utils/resumeEvents';

interface ContactSectionProps {
    profile: Profile;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ profile }) => (
    <section id="contact" aria-labelledby="contact-heading">
        <h2 className="section-heading" id="contact-heading">Contact</h2>
        <p>
            The best way to reach me is through{' '}
            <a className="text-link" href={profile.linkedInUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>.
            You can also see my code on{' '}
            <a className="text-link" href={profile.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>{' '}
            or{' '}
            <button type="button" className="text-link" onClick={openResume} onFocus={warmResumeCaptcha} onMouseEnter={warmResumeCaptcha}>
                view my resume
            </button>.
        </p>
    </section>
);
