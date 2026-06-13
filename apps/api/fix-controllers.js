const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Fix Prisma -> Mongoose in controllers
      content = content.replace(/import \{ prisma, env \} from '\.\.\/\.\.\/config';/g, "import { env } from '../../config';\nimport { Appointment, Payment } from '../../models';");
      content = content.replace(/import \{ prisma \} from '\.\.\/\.\.\/config';/g, "import { User, Doctor, Consultation, Appointment, Payment } from '../../models';");

      // Replace prisma.model.find* with Mongoose
      // (This might be complex to do entirely via regex, but let's try a few common ones)
      
      // But mostly, let's just fix the string | string[] errors
      // req.query.* string | string[] issues usually occur like: `Number(page)` or `query.action = action`
      // We can just forcefully cast all req.query access if it's causing issues.
      // E.g., `req.query.role as string`, `req.query.status as string`
      
      content = content.replace(/req\.query\.(\w+)(?! as string)/g, '(req.query.$1 as string)');
      // Need to clean up `(req.query.page as string)` in Number() or something similar
      content = content.replace(/Number\(\(req\.query\.(\w+) as string\)\)/g, 'Number(req.query.$1)');

      if (content !== fs.readFileSync(fullPath, 'utf8')) {
        fs.writeFileSync(fullPath, content);
      }
    }
  }
}

processDir(path.join(__dirname, 'src/modules'));
