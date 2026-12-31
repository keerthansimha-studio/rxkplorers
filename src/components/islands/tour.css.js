// Side-effect module: importing driver.js's stylesheet inside the lazy tour
// chunk keeps it out of the critical path.
import 'driver.js/dist/driver.css';
