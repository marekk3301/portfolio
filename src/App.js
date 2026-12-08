import { Route, Routes } from 'react-router-dom';
import './App.css';

import HackathonProject from './routes/HackathonProject';
import HackathonProjectList from './routes/HackathonProjectList';
import Landing from './routes/Landing';
import CraftHackathon from './routes/CraftHackathon';
import WorkshopBoard from './routes/WorkshopBoard';
import OdysseyList from './routes/OdysseyList';
import OdysseyProject from './routes/OdysseyProject';

function App() {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const desktopLock = false;

  if (!isMobile && desktopLock) {
    return (
      <div className="App">
        <h2>Sorry! Desktop view is currently under construction.</h2>
      </div>
    );
  } else {
    return (
      <div className="App">
        <Routes>
           <Route path='/' element={<Landing />} />
           <Route path='/hackathons' element={<HackathonProjectList />} />
           <Route path='/project/:id' element={<HackathonProject />} />
           <Route path='/odyssey' element={<OdysseyList />} />
           <Route path='/odyssey/:id' element={<OdysseyProject />} />
           <Route path='/craft' element={<CraftHackathon />} />
           <Route path='/craft-hackathon' element={<CraftHackathon />} />
           <Route path='/craft/board' element={<WorkshopBoard />} />
           <Route path='/craft-hackathon/board' element={<WorkshopBoard />} />
           <Route path='/craft/inspirations' element={<WorkshopBoard />} />
           <Route path='/craft-hackathon/inspirations' element={<WorkshopBoard />} />
         </Routes>
      </div>
    );
  }
  
}

export default App;
