import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import Topbar from '../components/Topbar';
import Award from '../components/Award';
import MediaFrame from '../components/MediaFrame';
import Gallery from '../components/Gallery';
import useIndexTheme from '../components/useIndexTheme';
import usePageTitle from '../components/usePageTitle';

import "../css/Index.css"
import "../css/HackathonProject.css"

import hackathons from '../assets/hackathons.json';
import { awardUrl, eventLogoUrl } from '../assetPaths';
import { galleryImages } from '../assets/galleries';

const OWNER = "Marek Kudła";

const pad = (n, width) => String(n).padStart(width, "0");

const SectionHeading = ({ title, note }) => (
    <div className="sec-h"><h3>{title}</h3>{note && <span className="mono dim">{note}</span>}</div>
);

// Short source shown next to a link: "PDF" for files, otherwise the site's domain
const linkSource = (href) => {
    if (/\.pdf$/i.test(href)) return "PDF";
    try {
        return new URL(href).hostname.replace(/^www\./, "");
    } catch (e) {
        return "";
    }
};

const ProjectPage = ({ hackathon }) => {
    const { event } = hackathon;
    const team = [...hackathon.team.split(",").map((name) => name.trim()).filter(Boolean), OWNER];
    const certificate = event.certificate ? awardUrl(event.certificate) : null;
    const links = Object.entries(hackathon.links || {}).filter(([, href]) => href);
    if (certificate) links.push(["Certificate", certificate]);
    const photos = galleryImages(hackathon.gallery).length;
    const hasMedia = Boolean(hackathon.solution) && ["image", "video", "youtube"].includes(hackathon.solution_display_type);
    const media = hasMedia && (
        <MediaFrame solution={hackathon.solution} solution_display_type={hackathon.solution_display_type} title={hackathon.name} />
    );

    return (
        <>
            <header className={`pj-hero${hasMedia ? "" : " pj-hero--solo"}`}>
                <div>
                    {event.logo && (
                        <div className="pj-kicker">
                            <span className="event-logo"><img src={eventLogoUrl(event.logo)} alt={event.name} /></span>
                        </div>
                    )}
                    <h1 className="pj-title">{hackathon.name}</h1>
                    <p className="pj-lede">{hackathon.description}</p>
                    <dl className="facts mono">
                        <div className="facts-wide"><dt>Event</dt><dd>{event.name}</dd></div>
                        <div><dt>Location</dt><dd>{event.location}</dd></div>
                        <div><dt>Date</dt><dd>{event.date.replaceAll("-", ".")}</dd></div>
                        <div><dt>Duration</dt><dd>{event.duration}h</dd></div>
                        {event.awards.length > 0 && (
                            <div>
                                <dt>{event.awards.length === 1 ? "Award" : "Awards"}</dt>
                                <dd className="awards">
                                    {event.awards.map((award) => (
                                        certificate
                                            ? <a key={award} href={certificate} target="_blank" rel="noopener noreferrer"><Award award={award} /></a>
                                            : <Award key={award} award={award} />
                                    ))}
                                </dd>
                            </div>
                        )}
                    </dl>
                    <dl className="people mono">
                        <div>
                            <dt className="dim">Team</dt>
                            <dd>{team.map((member) => <span key={member}>{member}</span>)}</dd>
                        </div>
                    </dl>
                </div>
                {media}
            </header>

            {links.length > 0 && (
                <section>
                    <SectionHeading title="Links" />
                    <ul className="links">
                        {links.map(([text, href]) => (
                            <li key={text}>
                                <a className="link-row" href={href} target="_blank" rel="noopener noreferrer">
                                    <span className="link-t fill">{text}</span>
                                    <span className="mono dim">{linkSource(href)} ↗</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {photos > 0 && (
                <section>
                    <SectionHeading title="Gallery" note={pad(photos, 2)} />
                    <Gallery gallery={hackathon.gallery} />
                </section>
            )}
        </>
    );
};

const HackathonProject = () => {
    const { id } = useParams();
    const [theme] = useIndexTheme();
    const hackathon = hackathons.find((h) => h.id && String(h.id) === id);

    usePageTitle(hackathon ? hackathon.name : "Hackathon projects");

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    return (
        <div className="idx sub hk" data-theme={theme}>
            <div className="wrap">
                <Topbar
                    back="/hackathons"
                    backLabel="Back to hackathon projects"
                    crumbs={[
                        { label: "Index", to: "/" },
                        { label: "Hackathon projects", to: "/hackathons" },
                        { label: hackathon ? pad(hackathon.id, 2) : id },
                    ]}
                />
                {hackathon ? (
                    <ProjectPage hackathon={hackathon} />
                ) : (
                    <p className="mono dim">Project {id} not found. <Link to="/hackathons">Back to the list</Link></p>
                )}
            </div>
        </div>
    );
};

export default HackathonProject;
