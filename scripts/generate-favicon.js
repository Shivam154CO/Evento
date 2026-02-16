const fs = require('fs');
const path = require('path');

// Small blank favicon.ico encoded as base64
const faviconBase64 =
  'AAABAAEAEBAAAAEAIABoBAAAFgAAACgAAAAQAAAAIAAAAAEAIACoBAAAQAAAAQAgAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const outputPath = path.join(process.cwd(), 'public', 'favicon.ico');

fs.writeFileSync(outputPath, Buffer.from(faviconBase64, 'base64'));
console.log(`Generated favicon at: ${outputPath}`);


