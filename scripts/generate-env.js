const fs = require('fs');
const path = require('path');

const environmentDirectory = path.join(process.cwd(), 'libs/auth/src/environments');
const environmentFile = path.join(environmentDirectory, 'environment.ts');

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const useMockData = process.env.USE_MOCK_DATA !== 'false' || !supabaseUrl || !supabaseAnonKey;

const content = `export const environment = {
  production: true,
  useMockData: ${useMockData},
  mockAuth: {
    allowedUsername: 'admin@telecom.com',
    allowedPassword: 'Password123!',
  },

  supabase: {
    url: ${JSON.stringify(supabaseUrl)},
    anonKey: ${JSON.stringify(supabaseAnonKey)},
  },
};
`;

fs.mkdirSync(environmentDirectory, { recursive: true });
fs.writeFileSync(environmentFile, content);

console.log(`Generated auth environment configuration (useMockData: ${useMockData}).`);
