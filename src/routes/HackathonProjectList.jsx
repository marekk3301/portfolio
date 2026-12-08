import { Link } from "react-router-dom";

import Topbar from '../components/Topbar';
import useIndexTheme from '../components/useIndexTheme';
import usePageTitle from '../components/usePageTitle';

import "../css/Index.css"
import "../css/HackathonProjectList.css"

import hackathons from '../assets/hackathons.json';
import { hackathonIconUrl } from '../assetPaths';

const HackathonProjectList = () => {
    const [theme] = useIndexTheme();

    usePageTitle("Hackathon projects");

    const projectList = hackathons
      .filter((hackathon) => hackathon.id)
      .map((hackathon) => (
        <div className="project__icon" key={hackathon.id}>
          <Link to={"/project/" + hackathon.id} title={hackathon.name}>
            <img className="glitch" src={hackathonIconUrl(hackathon.icon || "generic.svg")} alt={hackathon.name} />
          </Link>
        </div>
      ));

    return (
      <div className="idx hk-list" data-theme={theme}>
        <div className="list__head">
          <div className="wrap">
            <Topbar
              back="/"
              backLabel="Back to index"
              crumbs={[{ label: "Index", to: "/" }, { label: "Hackathon projects" }]}
            />
          </div>
        </div>
        <div className="list__container">
          <div className="list__mask">
            <div className="project__list">
              {projectList}
            </div>
          </div>
        </div>
      </div>
    );
  }

  export default HackathonProjectList
