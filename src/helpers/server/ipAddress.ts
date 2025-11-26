// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
const os = require('os');
// import os from 'os';

export function getServerIP() {
  const interfaces = os.networkInterfaces();

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip over non-IPv4 and internal (localhost) addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return null; // No external IPv4 address found
}
