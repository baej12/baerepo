import './RepoList.css';
import { IRepoList } from '../Interfaces/IRepoList';
import generatedRepoStats from '../../data/repoStats.generated';

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

const SkillList = ({ skills }: { skills: string[] }) =>
    skills.length > 0 ? <p className="skill-list">{skills.join(', ')}</p> : null;

export const RepoList = ({ items }: IRepoList) => {
    const lastUpdated = generatedRepoStats.map((repo) => repo.updatedAt ?? '').sort().at(-1);

    return (
        <>
            <ul className="project-list">
                {items.map((item) => (
                    <li key={item.name} className="project">
                        <h3 className="project-name">
                            {item.link
                                ? <a href={item.link} target="_blank" rel="noopener noreferrer">{item.name}</a>
                                : item.name}
                        </h3>
                        <p>{item.description}</p>
                        <SkillList skills={item.skills} />
                    </li>
                ))}
            </ul>

            <h3 className="subsection-heading">On GitHub</h3>
            <ul className="project-list">
                {generatedRepoStats.map((repo) => (
                    <li key={repo.name} className="project">
                        <h4 className="project-name">
                            <a href={repo.htmlUrl} target="_blank" rel="noopener noreferrer">{repo.name}</a>
                        </h4>
                        {repo.description && <p>{repo.description}</p>}
                        <SkillList skills={repo.languages.length ? repo.languages : [repo.primaryLanguage ?? ''].filter(Boolean)} />
                        {repo.recentCommits.length > 0 && (
                            <details className="commits">
                                <summary>Recent commits</summary>
                                <ul>
                                    {repo.recentCommits.map((commit) => (
                                        <li key={commit.sha}>
                                            {commit.message}
                                            <span className="commit-meta">
                                                {formatDate(commit.date)}, {commit.additions} added, {commit.deletions} removed
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        )}
                    </li>
                ))}
            </ul>
            {lastUpdated && <p className="repo-stats-updated">Repository details last updated {formatDate(lastUpdated)}.</p>}
        </>
    );
};
