import React from 'react';
import { Job } from '../../types/content';
import { openResume, warmResumeCaptcha } from '../../utils/resumeEvents';

interface ExperienceSectionProps {
    jobs: Job[];
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ jobs }) => {
    return (
        <section id="experience" className="experience-section" aria-labelledby="experience-heading">
            <h2 className="section-heading" id="experience-heading">Experience</h2>
            <div className="experience-content">
                {jobs.map((job) => (
                    <article key={job.id} className="job-item">
                        <div className="job-when-where">
                            <p>{job.period}</p>
                            {job.location && <p>{job.location.city}, {job.location.state}</p>}
                        </div>
                        <div>
                            <h3 className="job-company">{job.company}</h3>
                            <h4 className="job-title">{job.title}</h4>
                            {job.descriptionText && (
                                <p className="job-description-text">{job.descriptionText}</p>
                            )}
                            {job.description.length > 0 && (
                                <ul className="job-description">
                                    {job.description.map((item, idx) => (
                                        <li key={idx}>{item}</li>
                                    ))}
                                </ul>
                            )}
                            {job.skills.length > 0 && (
                                <p className="skill-list">{job.skills.join(', ')}</p>
                            )}
                        </div>
                    </article>
                ))}
                <div className="resume-cta">
                    <button
                        className="resume-link"
                        onClick={openResume}
                        onFocus={warmResumeCaptcha}
                        onMouseEnter={warmResumeCaptcha}
                        onPointerDown={warmResumeCaptcha}
                        onTouchStart={warmResumeCaptcha}
                    >
                        View resume
                    </button>
                </div>
            </div>
        </section>
    );
};
