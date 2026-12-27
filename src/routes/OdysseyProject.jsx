import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import Topbar from '../components/Topbar';
import Figure from '../components/odyssey/Figure';
import Drawing from '../components/odyssey/Drawing';
import useIndexTheme from '../components/useIndexTheme';
import usePageTitle from '../components/usePageTitle';

import "../css/Index.css"
import "../css/Odyssey.css"

import projects from '../assets/odyssey.json';
import { withPlaceholders } from '../assets/odysseyPlaceholders';
import { editTripUrl, photoUrl, signInUrl, useTrip } from '../privateServer';

// three.js is only downloaded when a project page with the hologram is opened
const HoloViewer = lazy(() => import('../components/odyssey/HoloViewer'));

const pad = (n, width) => String(n).padStart(width, "0");

const Frame = () => (
    <div className="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
);

const SectionHeading = ({ title, note }) => (
    <div className="sec-h"><h3>{title}</h3>{note && <span className="mono dim">{note}</span>}</div>
);

const SpecList = ({ rows, note }) => (
    <dl className="spec mono">
        {rows.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
        {note && <p>{note}</p>}
    </dl>
);

const SCRIPT_CLASSES = { scene: "scene", action: "act", character: "who", paren: "par", line: "line" };

/* ---------------- Technical ---------------- */
// Switcher between a season's vehicles; hidden when there's only one
const VehicleTabs = ({ vehicles, active, onSelect }) => (
    <div className="vehicle-tabs" role="tablist" aria-label="Vehicles">
        {vehicles.map((vehicle, i) => {
            const selected = i === active;
            return (
                <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`vehicle-tab${selected ? " frame-on fill-on" : ""}`}
                    onClick={() => onSelect(i)}
                >
                    <Frame />
                    <span className="mono dim">V / {pad(i + 1, 2)}</span>
                    <span className="vehicle-tab-name fill">{vehicle.name}</span>
                </button>
            );
        })}
    </div>
);

const TechnicalPanel = ({ project }) => {
    const [active, setActive] = useState(0);
    const vehicles = project.vehicles;
    const vehicle = vehicles[Math.min(active, vehicles.length - 1)];
    const several = vehicles.length > 1;
    // null in odyssey.json hides that part ("model": null, "drawing": null)
    const hasModel = vehicle.model !== null;
    const hasDrawing = Boolean(vehicle.drawing && vehicle.drawing.src);
    const hasPhoto = Boolean(vehicle.photo && vehicle.photo.src);

    return (
        <section className="panel" id="pn-tech" role="tabpanel" aria-labelledby="tab-tech">
            <SectionHeading title={several ? "Vehicles" : "Vehicle"} note="3D model" />
            {several && <VehicleTabs vehicles={vehicles} active={active} onSelect={setActive} />}
            <div className="holo-row">
                {hasModel ? (
                    <Suspense fallback={<div className="viewer"><div className="v-msg mono">Loading 3D view…</div></div>}>
                        <HoloViewer accent={project.accent} model={vehicle.model} modelUp={vehicle.modelUp} />
                    </Suspense>
                ) : hasPhoto && (
                    <Figure figure={vehicle.photo} />
                )}
                <div className="vehicle-info">
                    <div className="vehicle-name">
                        {several && <span className="mono dim">V / {pad(active + 1, 2)}</span>}
                        <h4>{vehicle.name}</h4>
                    </div>
                    <SpecList rows={vehicle.spec} note={vehicle.specNote} />
                </div>
            </div>

            {hasDrawing && (
                <>
                    <SectionHeading title="Drawings" note={several ? vehicle.name : "Technical Drawing"} />
                    <Drawing drawing={vehicle.drawing} />
                </>
            )}

            {/* with a 3D model, the photo goes here instead of next to the specs */}
            {hasModel && hasPhoto && (
                <>
                    <SectionHeading title="Photo" note={several ? vehicle.name : "The real vehicle"} />
                    <Figure figure={vehicle.photo} />
                </>
            )}

            <SectionHeading title="Build log" note="From brief to competition" />
            <div className="log">
                {project.buildLog.map((entry, i) => (
                    <article className="entry" key={i}>
                        <div className="entry-meta mono dim"><strong>{entry.month}</strong><span>{entry.week}</span></div>
                        <div className="entry-body">
                            <h4>{entry.title}</h4>
                            <p>{entry.text}</p>
                            {entry.figures && entry.figures.length > 0 && (
                                <div className="figs">
                                    {entry.figures.map((fig, j) => (
                                        <Figure key={j} figure={fig} ar={entry.figures.length === 2 ? "4/3" : "1/1"} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
};

/* ---------------- Artistic ---------------- */
const ArtisticPanel = ({ project }) => (
    <section className="panel" id="pn-art" role="tabpanel" aria-labelledby="tab-art">
        <SectionHeading title="Performance" note="Full run" />
        <div className="video-row">
            {project.video ? (
                <div className="video video--embed">
                    <iframe
                        src={project.video}
                        title={`${project.title} performance`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    />
                </div>
            ) : (
                <div className="video">
                    <div className="v-ui t mono"><span><b>●</b> Recording</span><span>00:00 / 08:00</span></div>
                    <div className="play" aria-hidden="true"></div>
                    <div className="timebar"><i></i></div>
                    <div className="v-ui b mono"><span>Video coming soon</span><span>16:9</span></div>
                </div>
            )}
            <SpecList rows={project.performanceSpec} />
        </div>

        <SectionHeading title="Script" note="Excerpt" />
        <div className="script-row">
            <div className="script-page" tabIndex={0} aria-label="Script excerpt">
                {project.script.map((line, i) => (
                    <p key={i} className={SCRIPT_CLASSES[line.type] || "line"}>
                        {line.text}
                        {line.num && <span className="num">{line.num}</span>}
                    </p>
                ))}
            </div>
            <div className="notes">
                {project.scriptNotes.map((note, i) => <p key={i}>{note}</p>)}
                <Figure figure={project.rehearsalPhoto} ar="16/9" />
            </div>
        </div>

        <SectionHeading title="Costumes & set" note="Sketches and builds" />
        <div className="costumes">
            {project.costumes.map((fig, i) => <Figure key={i} figure={fig} ar="3/4" />)}
        </div>
    </section>
);

/* ---------------- World Finals ---------------- */
// The trip log is private: it comes from the Workshop server after Google sign-in
const TRIP_MESSAGES = {
    loading: "Loading…",
    signin: "The trip log is private. Sign in with a Google account that has access.",
    denied: "This account has no access to the World Finals trip logs.",
    empty: "World Finals trip log coming soon.",
    offline: "The trip log is unavailable right now. Please try again later.",
};

const TripLog = ({ project }) => {
    const { status, trip } = useTrip(project.id);

    if (status !== "ready") {
        return (
            <section className="panel" id="pn-wf" role="tabpanel" aria-labelledby="tab-wf">
                <div className="wf-none mono dim" role="status">
                    <p>{TRIP_MESSAGES[status]}</p>
                    {(status === "signin" || status === "denied") && (
                        <a className="wf-signin" href={signInUrl(project.id)}>
                            {status === "signin" ? "Sign in with Google" : "Use another account"}
                        </a>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section className="panel" id="pn-wf" role="tabpanel" aria-labelledby="tab-wf">
            <div className="wf-strip mono dim">
                <div>Location<strong>{trip.location || "—"}</strong></div>
                <div>Dates<strong>{trip.dates || "—"}</strong></div>
                <div>Distance<strong>{trip.distance || "—"}</strong></div>
            </div>
            <div className="days">
                {/* free sections, not necessarily days */}
                {trip.days.map((day, i) => (
                    <article className={`day${day.highlight ? " hl" : ""}`} key={i}>
                        {day.label && <span className="mono dim">{day.label}</span>}
                        {day.title && <h4>{day.title}</h4>}
                        {day.text && <p className="wf-text">{day.text}</p>}
                        {day.photos.length > 0 && (
                            <div className="figs">
                                {day.photos.map((photo) => (
                                    <Figure key={photo.id} figure={{ url: photoUrl(photo.id), caption: photo.caption }} />
                                ))}
                            </div>
                        )}
                    </article>
                ))}
            </div>
            {trip.canEdit && <p className="wf-edit mono dim"><a href={editTripUrl(project.id)}>Edit in Workshop</a></p>}
        </section>
    );
};

const WorldFinalsPanel = ({ project }) => {
    if (!project.worldFinals) {
        return (
            <section className="panel" id="pn-wf" role="tabpanel" aria-labelledby="tab-wf">
                <p className="wf-none mono dim">The team did not qualify for World Finals this season.</p>
            </section>
        );
    }

    return <TripLog project={project} />;
};

const CHAPTERS = [
    { key: "tech", number: "T / 01", title: "Technical", note: () => "Model · drawings · build log", Panel: TechnicalPanel },
    { key: "art", number: "T / 02", title: "Artistic", note: () => "Performance · script · costumes", Panel: ArtisticPanel },
    { key: "wf", number: "T / 03", title: "World Finals", note: (p) => (p.worldFinals ? "Trip log" : "Not qualified this season"), Panel: WorldFinalsPanel },
];

const ProjectPage = ({ project }) => {
    const [params] = useSearchParams(); // ?tab=wf after signing in
    const [tab, setTab] = useState(() => (CHAPTERS.some((c) => c.key === params.get("tab")) ? params.get("tab") : "tech"));
    const ActivePanel = CHAPTERS.find((c) => c.key === tab).Panel;

    return (
        <>
            <header className="pj-hero">
                <div>
                    <div className="pj-kicker mono dim">
                        <span className="sw" style={{ margin: 0 }} />
                        <span>{project.season}</span>
                        <span>{project.role === "coach" ? "Coach" : "Team member"}</span>
                    </div>
                    <h1 className="pj-title">{project.title}</h1>
                    <p className="pj-lede">{project.lede}</p>
                    <dl className="facts mono">
                        <div><dt>Problem</dt><dd>{project.problem}</dd></div>
                        <div><dt>Category</dt><dd>{project.category || "—"}</dd></div>
                        <div><dt>Division</dt><dd>{project.division}</dd></div>
                        <div><dt>Cost Limit</dt><dd>{project.cost_limit}</dd></div>
                        <div><dt>Score</dt><dd>{project.score}</dd></div>
                        <div><dt>Placement</dt><dd>{project.placement}</dd></div>
                    </dl>
                    <dl className="people mono">
                        <div>
                            <dt className="dim">Team</dt>
                            <dd>{project.team.map((member) => <span key={member}>{member}</span>)}</dd>
                        </div>
                        {project.coaches && project.coaches.length > 0 && (
                            <div>
                                <dt className="dim">{project.coaches.length === 1 ? "Coach" : "Coaches"}</dt>
                                <dd>{project.coaches.map((coach) => <span key={coach}>{coach}</span>)}</dd>
                            </div>
                        )}
                    </dl>
                </div>
                <Figure figure={project.keyPhoto} ar="4/3" />
            </header>

            <div className="chapters" role="tablist" aria-label="Chapters">
                {CHAPTERS.map((chapter) => {
                    const selected = chapter.key === tab;
                    return (
                        <button
                            key={chapter.key}
                            type="button"
                            className={`chap${selected ? " frame-on fill-on" : ""}`}
                            role="tab"
                            id={`tab-${chapter.key}`}
                            aria-controls={`pn-${chapter.key}`}
                            aria-selected={selected}
                            onClick={() => setTab(chapter.key)}
                        >
                            <Frame />
                            <span className="mono dim">{chapter.number}</span>
                            <span>
                                <span className="chap-t fill">{chapter.title}</span>
                                <span className="chap-note mono dim">{chapter.note(project)}</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <ActivePanel project={project} />
        </>
    );
};

const OdysseyProject = () => {
    const { id } = useParams();
    const [theme] = useIndexTheme();
    const entry = projects.find((p) => String(p.id) === id);
    const project = entry ? withPlaceholders(entry) : null;

    usePageTitle(project ? `${project.title} · Odyssey of the Mind` : "Odyssey of the Mind");

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    return (
        <div className="idx sub ootm pj" data-theme={theme} style={project ? { "--accent": project.accent, "--c": project.accent } : undefined}>
            <div className="wrap">
                <Topbar
                    back="/odyssey"
                    backLabel="Back to Odyssey list"
                    crumbs={[
                        { label: "Index", to: "/" },
                        { label: "Odyssey of the Mind", to: "/odyssey" },
                        { label: project ? pad(project.id, 2) : id },
                    ]}
                />
                {project ? (
                    // key resets the open chapter when moving between projects
                    <ProjectPage key={project.id} project={project} />
                ) : (
                    <p className="mono dim">Project {id} not found. <Link to="/odyssey">Back to the list</Link></p>
                )}
            </div>
        </div>
    );
};

export default OdysseyProject;
