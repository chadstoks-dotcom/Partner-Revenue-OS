/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AIAssistant from './pages/AIAssistant';
import Admin from './pages/Admin';
import ContentLibrary from './pages/ContentLibrary';
import Dashboard from './pages/Dashboard';
import Deals from './pages/Deals';
import Enablement from './pages/Enablement';
import Leads from './pages/Leads';
import PartnerTeam from './pages/PartnerTeam';
import Performance from './pages/Performance';
import Revenue from './pages/Revenue';
import Uploads from './pages/Uploads';
import VerticalKits from './pages/VerticalKits';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AIAssistant": AIAssistant,
    "Admin": Admin,
    "ContentLibrary": ContentLibrary,
    "Dashboard": Dashboard,
    "Deals": Deals,
    "Enablement": Enablement,
    "Leads": Leads,
    "PartnerTeam": PartnerTeam,
    "Performance": Performance,
    "Revenue": Revenue,
    "Uploads": Uploads,
    "VerticalKits": VerticalKits,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};